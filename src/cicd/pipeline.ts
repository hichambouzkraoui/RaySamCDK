import { Construct } from 'constructs';
import { BaseResource } from '../core/base-resource';
import { CloudProvider, BaseResourceConfig } from '../core/types';
import {
  PipelineConfig,
  PipelineOutput,
  PipelineServiceType,
  DEFAULT_PIPELINE_CONFIG,
} from './pipeline-config';
import { AwsPipeline } from './providers/aws-pipeline';
import { AzurePipeline } from './providers/azure-pipeline';
import { GcpPipeline } from './providers/gcp-pipeline';

/**
 * Multi-cloud CI/CD pipeline service
 *
 * Provides unified CI/CD pipeline capabilities across AWS, Azure, and GCP:
 * - Build automation (CodeBuild, Azure Pipelines, Cloud Build)
 * - Deployment automation (CodeDeploy, Azure DevOps, Cloud Deploy)
 * - Pipeline orchestration (CodePipeline, Azure Pipelines, Cloud Build)
 * - Testing and quality gates
 * - Security scanning and compliance
 * - Monitoring and notifications
 */
export class Pipeline extends BaseResource {
  protected readonly config: PipelineConfig;
  private readonly providerPipeline: AwsPipeline | AzurePipeline | GcpPipeline;

  constructor(scope: Construct, id: string, config: PipelineConfig) {
    // Create base resource config from pipeline config
    const baseConfig: BaseResourceConfig = {
      provider: config.provider,
      region: config.region,
      name: config.name,
      tags: config.tags,
    };

    super(scope, id, baseConfig);

    // Merge with default configuration
    this.config = {
      ...DEFAULT_PIPELINE_CONFIG,
      ...config,
    };

    // Validate configuration
    this.validatePipelineConfig(this.config);

    // Create provider-specific pipeline service
    switch (this.config.provider) {
      case CloudProvider.AWS:
        this.providerPipeline = new AwsPipeline(scope, `${id}-aws`, this.config);
        break;
      case CloudProvider.AZURE:
        this.providerPipeline = new AzurePipeline(scope, `${id}-azure`, this.config);
        break;
      case CloudProvider.GCP:
        this.providerPipeline = new GcpPipeline(scope, `${id}-gcp`, this.config);
        break;
      default:
        throw new Error(`Unsupported cloud provider: ${this.config.provider}`);
    }
  }

  /**
   * Create pipeline resources
   */
  protected createResource(): void {
    // Resources are created by provider-specific implementations
    console.log(`Pipeline ${this.config.pipelineName} created successfully`);
  }

  /**
   * Get pipeline resource ID
   */
  public getResourceId(): string {
    const output = this.getPipelineOutput();
    return output.pipelineId;
  }

  /**
   * Get pipeline resource ARN
   */
  public getResourceArn(): string {
    const output = this.getPipelineOutput();
    return output.arn;
  }

  /**
   * Validate base resource configuration
   */
  protected validateConfig(): void {
    // Base validation is handled by validatePipelineConfig
  }

  /**
   * Validate pipeline configuration
   */
  private validatePipelineConfig(config: PipelineConfig): void {
    // Validate required fields
    if (!config.pipelineName || config.pipelineName.trim().length === 0) {
      throw new Error('Pipeline name is required');
    }

    if (!config.region || config.region.trim().length === 0) {
      throw new Error('Region is required');
    }

    if (!config.pipelineType) {
      throw new Error('Pipeline type is required');
    }

    if (!config.source) {
      throw new Error('Source configuration is required');
    }

    // Validate pipeline name format
    const namePattern = /^[a-zA-Z][a-zA-Z0-9-_]*$/;
    if (!namePattern.test(config.pipelineName)) {
      throw new Error(
        'Pipeline name must start with a letter and contain only letters, numbers, hyphens, and underscores'
      );
    }

    // Validate pipeline name length
    if (config.pipelineName.length < 3 || config.pipelineName.length > 100) {
      throw new Error('Pipeline name must be between 3 and 100 characters');
    }

    // Validate source configuration
    this.validateSourceConfig(config.source);

    // Provider-specific validations
    if (config.provider === CloudProvider.AWS) {
      this.validateAwsConfig(config);
    } else if (config.provider === CloudProvider.AZURE) {
      this.validateAzureConfig(config);
    } else if (config.provider === CloudProvider.GCP) {
      this.validateGcpConfig(config);
    }

    // Validate build configuration
    if (config.build) {
      this.validateBuildConfig(config.build);
    }

    // Validate deploy configuration
    if (config.deploy) {
      this.validateDeployConfig(config.deploy);
    }

    // Validate test configuration
    if (config.test) {
      this.validateTestConfig(config.test);
    }

    // Validate environments
    if (config.environments) {
      config.environments.forEach((env, index) => {
        this.validateEnvironmentConfig(env, index);
      });
    }

    // Validate security configuration
    if (config.security) {
      this.validateSecurityConfig(config.security);
    }
  }

  /**
   * Validate source configuration
   */
  private validateSourceConfig(source: any): void {
    if (!source.type) {
      throw new Error('Source type is required');
    }

    if (!source.repositoryUrl || source.repositoryUrl.trim().length === 0) {
      throw new Error('Repository URL is required');
    }

    // Validate repository URL format
    const urlPattern = /^https?:\/\/.+/;
    if (!urlPattern.test(source.repositoryUrl)) {
      throw new Error('Repository URL must be a valid HTTP/HTTPS URL');
    }

    // Validate branch name if provided
    if (source.branch) {
      const branchPattern = /^[a-zA-Z0-9/_.-]+$/;
      if (!branchPattern.test(source.branch)) {
        throw new Error('Branch name contains invalid characters');
      }
    }

    // Validate webhook configuration
    if (source.webhook) {
      if (
        source.webhook.enabled &&
        (!source.webhook.events || source.webhook.events.length === 0)
      ) {
        throw new Error('Webhook events are required when webhook is enabled');
      }
    }

    // Validate polling configuration
    if (source.polling) {
      if (source.polling.enabled) {
        if (!source.polling.intervalMinutes || source.polling.intervalMinutes < 1) {
          throw new Error('Polling interval must be at least 1 minute');
        }
        if (source.polling.intervalMinutes > 1440) {
          throw new Error('Polling interval cannot exceed 24 hours (1440 minutes)');
        }
      }
    }
  }

  /**
   * Validate AWS-specific configuration
   */
  private validateAwsConfig(config: PipelineConfig): void {
    // Validate AWS service types
    const awsServiceTypes = [
      PipelineServiceType.CODEBUILD,
      PipelineServiceType.CODEDEPLOY,
      PipelineServiceType.CODEPIPELINE,
    ];

    if (config.pipelineType && !awsServiceTypes.includes(config.pipelineType)) {
      throw new Error(`Pipeline type ${config.pipelineType} is not supported for AWS provider`);
    }

    // Validate CodeBuild-specific configuration
    if (config.pipelineType === PipelineServiceType.CODEBUILD && config.build) {
      if (!config.build.environment) {
        throw new Error('Build environment is required for CodeBuild');
      }

      if (
        config.build.timeoutMinutes &&
        (config.build.timeoutMinutes < 5 || config.build.timeoutMinutes > 480)
      ) {
        throw new Error('CodeBuild timeout must be between 5 and 480 minutes');
      }
    }

    // Validate CodeDeploy-specific configuration
    if (config.pipelineType === PipelineServiceType.CODEDEPLOY && config.deploy) {
      if (!config.deploy.targets || config.deploy.targets.length === 0) {
        throw new Error('Deploy targets are required for CodeDeploy');
      }

      config.deploy.targets.forEach((target, index) => {
        if (!target.name || target.name.trim().length === 0) {
          throw new Error(`Deploy target name is required for target at index ${index}`);
        }
        if (!target.type) {
          throw new Error(`Deploy target type is required for target at index ${index}`);
        }
      });
    }

    // Validate IAM roles
    if (config.security?.iam) {
      if (config.security.iam.serviceRole) {
        const roleArnPattern = /^arn:aws:iam::\d{12}:role\/.+$/;
        if (!roleArnPattern.test(config.security.iam.serviceRole)) {
          throw new Error('Service role must be a valid IAM role ARN');
        }
      }
    }
  }

  /**
   * Validate Azure-specific configuration
   */
  private validateAzureConfig(config: PipelineConfig): void {
    // Validate Azure service types
    const azureServiceTypes = [
      PipelineServiceType.AZURE_DEVOPS,
      PipelineServiceType.AZURE_PIPELINES,
      PipelineServiceType.AZURE_BUILD,
    ];

    if (config.pipelineType && !azureServiceTypes.includes(config.pipelineType)) {
      throw new Error(`Pipeline type ${config.pipelineType} is not supported for Azure provider`);
    }

    // Validate Azure DevOps-specific configuration
    if (config.pipelineType === PipelineServiceType.AZURE_DEVOPS) {
      if (
        !config.source.repositoryUrl.includes('dev.azure.com') &&
        !config.source.repositoryUrl.includes('visualstudio.com')
      ) {
        console.warn('Repository URL should be an Azure DevOps repository for optimal integration');
      }
    }

    // Validate Azure Pipelines-specific configuration
    if (config.pipelineType === PipelineServiceType.AZURE_PIPELINES && config.build) {
      if (config.build.timeoutMinutes && config.build.timeoutMinutes > 360) {
        throw new Error('Azure Pipelines timeout cannot exceed 360 minutes (6 hours)');
      }
    }

    // Validate pipeline name for Azure
    if (config.pipelineName.length > 255) {
      throw new Error('Azure pipeline name cannot exceed 255 characters');
    }
  }

  /**
   * Validate GCP-specific configuration
   */
  private validateGcpConfig(config: PipelineConfig): void {
    // Validate GCP service types
    const gcpServiceTypes = [PipelineServiceType.CLOUD_BUILD, PipelineServiceType.CLOUD_DEPLOY];

    if (config.pipelineType && !gcpServiceTypes.includes(config.pipelineType)) {
      throw new Error(`Pipeline type ${config.pipelineType} is not supported for GCP provider`);
    }

    // Validate Cloud Build-specific configuration
    if (config.pipelineType === PipelineServiceType.CLOUD_BUILD && config.build) {
      if (config.build.timeoutMinutes && config.build.timeoutMinutes > 1440) {
        throw new Error('Cloud Build timeout cannot exceed 1440 minutes (24 hours)');
      }

      // Validate build spec for Cloud Build
      if (config.build.buildSpec && !config.build.buildSpecFile) {
        if (!config.build.buildSpec.version) {
          throw new Error('Build spec version is required for Cloud Build');
        }
      }
    }

    // Validate project ID format (if provided in metadata)
    if (config.metadata?.projectId) {
      const projectIdPattern = /^[a-z][a-z0-9-]{4,28}[a-z0-9]$/;
      if (!projectIdPattern.test(config.metadata.projectId)) {
        throw new Error(
          'GCP project ID must be 6-30 characters, start with lowercase letter, and contain only lowercase letters, numbers, and hyphens'
        );
      }
    }
  }

  /**
   * Validate build configuration
   */
  private validateBuildConfig(build: any): void {
    if (build.timeoutMinutes !== undefined && build.timeoutMinutes < 1) {
      throw new Error('Build timeout must be at least 1 minute');
    }

    if (build.environment) {
      if (!build.environment.type) {
        throw new Error('Build environment type is required');
      }
      if (!build.environment.os) {
        throw new Error('Build environment OS is required');
      }
    }

    // Validate environment variables
    if (build.environmentVariables) {
      Object.entries(build.environmentVariables).forEach(([key, value]: [string, any]) => {
        if (!key || key.trim().length === 0) {
          throw new Error('Environment variable name cannot be empty');
        }
        if (!/^[A-Z_][A-Z0-9_]*$/i.test(key)) {
          throw new Error(`Environment variable name '${key}' contains invalid characters`);
        }
        if (!value || typeof value.value !== 'string') {
          throw new Error(`Environment variable '${key}' must have a string value`);
        }
      });
    }

    // Validate cache configuration
    if (build.cache) {
      if (build.cache.type === 'S3' && !build.cache.location) {
        throw new Error('Cache location is required for S3 cache type');
      }
    }
  }

  /**
   * Validate deploy configuration
   */
  private validateDeployConfig(deploy: any): void {
    if (!deploy.type) {
      throw new Error('Deploy type is required');
    }

    if (!deploy.targets || deploy.targets.length === 0) {
      throw new Error('At least one deploy target is required');
    }

    deploy.targets.forEach((target: any, index: number) => {
      if (!target.name || target.name.trim().length === 0) {
        throw new Error(`Deploy target name is required for target at index ${index}`);
      }
      if (!target.type) {
        throw new Error(`Deploy target type is required for target at index ${index}`);
      }
      if (!target.configuration) {
        throw new Error(`Deploy target configuration is required for target at index ${index}`);
      }
    });

    if (deploy.timeoutMinutes !== undefined && deploy.timeoutMinutes < 1) {
      throw new Error('Deploy timeout must be at least 1 minute');
    }

    // Validate health checks
    if (deploy.healthChecks) {
      deploy.healthChecks.forEach((check: any, index: number) => {
        if (!check.name || check.name.trim().length === 0) {
          throw new Error(`Health check name is required for check at index ${index}`);
        }
        if (!check.type) {
          throw new Error(`Health check type is required for check at index ${index}`);
        }
        if ((check.type === 'http' || check.type === 'https') && !check.url) {
          throw new Error(`Health check URL is required for HTTP/HTTPS checks at index ${index}`);
        }
        if (check.type === 'command' && !check.command) {
          throw new Error(`Health check command is required for command checks at index ${index}`);
        }
      });
    }
  }

  /**
   * Validate test configuration
   */
  private validateTestConfig(test: any): void {
    if (test.stages) {
      test.stages.forEach((stage: any, index: number) => {
        if (!stage.name || stage.name.trim().length === 0) {
          throw new Error(`Test stage name is required for stage at index ${index}`);
        }
        if (!stage.type) {
          throw new Error(`Test stage type is required for stage at index ${index}`);
        }
        if (!stage.commands || stage.commands.length === 0) {
          throw new Error(`Test stage commands are required for stage at index ${index}`);
        }
      });
    }

    if (test.coverage) {
      if (test.coverage.threshold !== undefined) {
        if (test.coverage.threshold < 0 || test.coverage.threshold > 100) {
          throw new Error('Test coverage threshold must be between 0 and 100');
        }
      }
    }

    if (test.parallelization) {
      if (test.parallelization.maxJobs !== undefined && test.parallelization.maxJobs < 1) {
        throw new Error('Max parallel test jobs must be at least 1');
      }
    }
  }

  /**
   * Validate environment configuration
   */
  private validateEnvironmentConfig(env: any, index: number): void {
    if (!env.name || env.name.trim().length === 0) {
      throw new Error(`Environment name is required for environment at index ${index}`);
    }

    if (!env.type) {
      throw new Error(`Environment type is required for environment at index ${index}`);
    }

    // Validate environment name format
    const envNamePattern = /^[a-zA-Z][a-zA-Z0-9-_]*$/;
    if (!envNamePattern.test(env.name)) {
      throw new Error(`Environment name '${env.name}' contains invalid characters`);
    }

    // Validate variables
    if (env.variables) {
      Object.entries(env.variables).forEach(([key, value]: [string, any]) => {
        if (!key || key.trim().length === 0) {
          throw new Error(`Environment variable name cannot be empty in environment '${env.name}'`);
        }
        if (!value || typeof value.value !== 'string') {
          throw new Error(
            `Environment variable '${key}' must have a string value in environment '${env.name}'`
          );
        }
      });
    }

    // Validate protection rules
    if (env.protectionRules) {
      env.protectionRules.forEach((rule: any, ruleIndex: number) => {
        if (!rule.type) {
          throw new Error(
            `Protection rule type is required for rule at index ${ruleIndex} in environment '${env.name}'`
          );
        }
        if (!rule.configuration) {
          throw new Error(
            `Protection rule configuration is required for rule at index ${ruleIndex} in environment '${env.name}'`
          );
        }
      });
    }
  }

  /**
   * Validate security configuration
   */
  private validateSecurityConfig(security: any): void {
    // Validate IAM configuration
    if (security.iam) {
      if (security.iam.crossAccountRoles) {
        security.iam.crossAccountRoles.forEach((role: string, index: number) => {
          const roleArnPattern = /^arn:aws:iam::\d{12}:role\/.+$/;
          if (!roleArnPattern.test(role)) {
            throw new Error(`Cross-account role at index ${index} must be a valid IAM role ARN`);
          }
        });
      }
    }

    // Validate secrets configuration
    if (security.secrets) {
      if (!security.secrets.provider) {
        throw new Error('Secrets provider is required');
      }
    }

    // Validate network security
    if (security.network) {
      if (security.network.vpc) {
        if (!security.network.vpc.vpcId) {
          throw new Error('VPC ID is required for VPC configuration');
        }
        if (!security.network.vpc.subnetIds || security.network.vpc.subnetIds.length === 0) {
          throw new Error('At least one subnet ID is required for VPC configuration');
        }
        if (
          !security.network.vpc.securityGroupIds ||
          security.network.vpc.securityGroupIds.length === 0
        ) {
          throw new Error('At least one security group ID is required for VPC configuration');
        }
      }
    }

    // Validate code scanning configuration
    if (security.codeScanning) {
      if (security.codeScanning.sastTools) {
        security.codeScanning.sastTools.forEach((tool: any, index: number) => {
          if (!tool.name || tool.name.trim().length === 0) {
            throw new Error(`SAST tool name is required for tool at index ${index}`);
          }
        });
      }

      if (security.codeScanning.dastTools) {
        security.codeScanning.dastTools.forEach((tool: any, index: number) => {
          if (!tool.name || tool.name.trim().length === 0) {
            throw new Error(`DAST tool name is required for tool at index ${index}`);
          }
          if (!tool.targetUrl || tool.targetUrl.trim().length === 0) {
            throw new Error(`DAST tool target URL is required for tool at index ${index}`);
          }
        });
      }
    }
  }

  /**
   * Get pipeline output information
   */
  public getPipelineOutput(): PipelineOutput {
    return this.providerPipeline.getPipelineOutput();
  }

  /**
   * Start pipeline execution
   */
  public async startExecution(parameters?: Record<string, any>): Promise<string> {
    return this.providerPipeline.startExecution(parameters);
  }

  /**
   * Stop pipeline execution
   */
  public async stopExecution(executionId: string): Promise<void> {
    return this.providerPipeline.stopExecution(executionId);
  }

  /**
   * Get pipeline execution status
   */
  public async getExecutionStatus(executionId: string): Promise<any> {
    return this.providerPipeline.getExecutionStatus(executionId);
  }

  /**
   * Get pipeline execution history
   */
  public async getExecutionHistory(limit?: number): Promise<any[]> {
    return this.providerPipeline.getExecutionHistory(limit);
  }

  /**
   * Get pipeline metrics
   */
  public async getPipelineMetrics(): Promise<any> {
    return this.providerPipeline.getPipelineMetrics();
  }

  /**
   * Update pipeline configuration
   */
  public async updatePipeline(updates: Partial<PipelineConfig>): Promise<void> {
    return this.providerPipeline.updatePipeline(updates);
  }

  /**
   * Delete pipeline
   */
  public async deletePipeline(): Promise<void> {
    return this.providerPipeline.deletePipeline();
  }

  /**
   * Get build logs
   */
  public async getBuildLogs(buildId: string): Promise<string> {
    return this.providerPipeline.getBuildLogs(buildId);
  }

  /**
   * Get deployment status
   */
  public async getDeploymentStatus(deploymentId: string): Promise<any> {
    return this.providerPipeline.getDeploymentStatus(deploymentId);
  }

  /**
   * Retry failed stage
   */
  public async retryFailedStage(executionId: string, stageName: string): Promise<string> {
    return this.providerPipeline.retryFailedStage(executionId, stageName);
  }

  /**
   * Approve manual approval
   */
  public async approveManualApproval(
    approvalToken: string,
    result: 'Approved' | 'Rejected',
    summary?: string
  ): Promise<void> {
    return this.providerPipeline.approveManualApproval(approvalToken, result, summary);
  }

  /**
   * Test pipeline connectivity
   */
  public async testConnectivity(): Promise<boolean> {
    return this.providerPipeline.testConnectivity();
  }
}
