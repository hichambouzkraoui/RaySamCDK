import { Construct } from 'constructs';
import { BaseResource } from '../core/base-resource';
import { CloudProvider, BaseResourceConfig } from '../core/types';
import { MLConfig, MLOutput, MLServiceType, DEFAULT_ML_CONFIG } from './ml-config';
import { AwsMLService } from './providers/aws-ml-service';
import { AzureMLService } from './providers/azure-ml-service';
import { GcpMLService } from './providers/gcp-ml-service';

/**
 * Multi-cloud Machine Learning service
 *
 * Provides unified access to:
 * - AWS SageMaker (Notebooks, Training, Endpoints, Pipelines, Studio)
 * - Azure Machine Learning (Workspaces, Compute, Experiments, Pipelines, Endpoints)
 * - Google Cloud Vertex AI (Workbench, Training, Endpoints, Pipelines, Feature Store)
 */
export class MLService extends BaseResource {
  private readonly mlProvider: AwsMLService | AzureMLService | GcpMLService;
  private readonly mlConfig: MLConfig;

  constructor(scope: Construct, id: string, config: MLConfig) {
    // Ensure the config has the required base properties
    const baseConfig = config as BaseResourceConfig;
    super(scope, id, baseConfig);

    this.mlConfig = { ...DEFAULT_ML_CONFIG, ...config } as MLConfig;
    this.validateMLConfig(this.mlConfig);

    // Create provider-specific implementation
    switch (this.config.provider) {
      case CloudProvider.AWS:
        this.mlProvider = new AwsMLService(scope, `${id}-aws`, this.mlConfig);
        break;
      case CloudProvider.AZURE:
        this.mlProvider = new AzureMLService(scope, `${id}-azure`, this.mlConfig);
        break;
      case CloudProvider.GCP:
        this.mlProvider = new GcpMLService(scope, `${id}-gcp`, this.mlConfig);
        break;
      default:
        throw new Error(`Unsupported cloud provider: ${this.config.provider}`);
    }
  }

  /**
   * Create the ML resource (required by BaseResource)
   */
  protected createResource(): void {
    // Resource creation is handled by the provider-specific implementations
  }

  /**
   * Get resource ID (required by BaseResource)
   */
  public getResourceId(): string {
    return this.mlProvider.getMLOutput().mlId;
  }

  /**
   * Get resource ARN (required by BaseResource)
   */
  public getResourceArn(): string {
    return this.mlProvider.getMLOutput().arn ?? '';
  }

  /**
   * Validate ML configuration
   */
  private validateMLConfig(config: MLConfig): void {
    // Validate ML name
    if (!config.mlName || config.mlName.trim().length === 0) {
      throw new Error('ML service name is required');
    }

    // Validate ML name format
    const nameRegex = /^[a-zA-Z0-9-_]+$/;
    if (!nameRegex.test(config.mlName)) {
      throw new Error(
        'ML service name can only contain alphanumeric characters, hyphens, and underscores'
      );
    }

    // Validate ML name length
    if (config.mlName.length > 63) {
      throw new Error('ML service name cannot exceed 63 characters');
    }

    // Validate service type
    if (!Object.values(MLServiceType).includes(config.serviceType)) {
      throw new Error(`Invalid ML service type: ${config.serviceType}`);
    }

    // Validate training configuration
    if (config.training) {
      this.validateTrainingConfig(config);
    }

    // Validate endpoint configuration
    if (config.endpoint) {
      this.validateEndpointConfig(config);
    }

    // Validate pipeline configuration
    if (config.pipeline) {
      this.validatePipelineConfig(config);
    }

    // Validate feature store configuration
    if (config.featureStore) {
      this.validateFeatureStoreConfig(config);
    }

    // Provider-specific validations
    this.validateProviderSpecificConfig(config);
  }

  /**
   * Validate training configuration
   */
  private validateTrainingConfig(config: MLConfig): void {
    const training = config.training!;

    // Validate input data configuration
    if (!training.inputDataConfig || training.inputDataConfig.length === 0) {
      throw new Error('Training input data configuration is required');
    }

    // Validate output data configuration
    if (!training.outputDataConfig) {
      throw new Error('Training output data configuration is required');
    }

    // Validate resource configuration
    if (!training.resourceConfig) {
      throw new Error('Training resource configuration is required');
    }

    // Validate instance count for distributed training
    if (training.resourceConfig.instanceCount && training.resourceConfig.instanceCount > 1) {
      if (!training.algorithm) {
        console.warn(
          'Distributed training requires algorithm specification for optimal performance'
        );
      }
    }

    // Validate hyperparameters
    if (training.hyperparameters) {
      Object.entries(training.hyperparameters).forEach(([key, value]) => {
        if (typeof value !== 'string' && typeof value !== 'number' && typeof value !== 'boolean') {
          throw new Error(`Hyperparameter ${key} must be a string, number, or boolean`);
        }
      });
    }

    // Validate stopping condition
    if (
      training.stoppingCondition?.maxRuntimeInSeconds &&
      training.stoppingCondition.maxRuntimeInSeconds < 60
    ) {
      throw new Error('Maximum runtime must be at least 60 seconds');
    }
  }

  /**
   * Validate endpoint configuration
   */
  private validateEndpointConfig(config: MLConfig): void {
    const endpoint = config.endpoint!;

    // Validate endpoint name
    if (!endpoint.endpointName || endpoint.endpointName.trim().length === 0) {
      throw new Error('Endpoint name is required');
    }

    // Validate production variants
    if (!endpoint.productionVariants || endpoint.productionVariants.length === 0) {
      throw new Error('At least one production variant is required');
    }

    // Validate production variant weights
    const totalWeight = endpoint.productionVariants.reduce(
      (sum, variant) => sum + (variant.initialVariantWeight ?? 1),
      0
    );
    if (Math.abs(totalWeight - 1.0) > 0.001 && endpoint.productionVariants.length > 1) {
      console.warn('Production variant weights should sum to 1.0 for proper traffic distribution');
    }

    // Validate instance counts
    endpoint.productionVariants.forEach((variant, index) => {
      if (variant.initialInstanceCount < 1) {
        throw new Error(`Production variant ${index} must have at least 1 instance`);
      }

      if (variant.serverlessConfig) {
        if (variant.initialInstanceCount > 1) {
          throw new Error(`Serverless endpoints cannot have more than 1 instance per variant`);
        }
        if (
          variant.serverlessConfig.memorySizeInMB < 1024 ||
          variant.serverlessConfig.memorySizeInMB > 6144
        ) {
          throw new Error('Serverless memory size must be between 1024 MB and 6144 MB');
        }
      }
    });

    // Validate data capture configuration
    if (endpoint.dataCaptureConfig) {
      if (
        endpoint.dataCaptureConfig.initialSamplingPercentage < 0 ||
        endpoint.dataCaptureConfig.initialSamplingPercentage > 100
      ) {
        throw new Error('Data capture sampling percentage must be between 0 and 100');
      }
    }
  }

  /**
   * Validate pipeline configuration
   */
  private validatePipelineConfig(config: MLConfig): void {
    const pipeline = config.pipeline!;

    // Validate pipeline name
    if (!pipeline.pipelineName || pipeline.pipelineName.trim().length === 0) {
      throw new Error('Pipeline name is required');
    }

    // Validate pipeline definition
    if (!pipeline.pipelineDefinition && !pipeline.pipelineDefinitionS3Location) {
      throw new Error('Either pipeline definition or S3 location is required');
    }

    // Validate role ARN
    if (!pipeline.roleArn || pipeline.roleArn.trim().length === 0) {
      throw new Error('Pipeline role ARN is required');
    }

    // Validate parallelism configuration
    if (pipeline.parallelismConfiguration?.maxParallelExecutionSteps) {
      if (
        pipeline.parallelismConfiguration.maxParallelExecutionSteps < 1 ||
        pipeline.parallelismConfiguration.maxParallelExecutionSteps > 256
      ) {
        throw new Error('Maximum parallel execution steps must be between 1 and 256');
      }
    }
  }

  /**
   * Validate feature store configuration
   */
  private validateFeatureStoreConfig(config: MLConfig): void {
    const featureStore = config.featureStore!;

    // Validate feature group name
    if (!featureStore.featureGroupName || featureStore.featureGroupName.trim().length === 0) {
      throw new Error('Feature group name is required');
    }

    // Validate feature definitions
    if (!featureStore.featureDefinitions || featureStore.featureDefinitions.length === 0) {
      throw new Error('At least one feature definition is required');
    }

    // Validate record identifier and event time features
    const featureNames = featureStore.featureDefinitions.map(f => f.featureName);

    if (!featureNames.includes(featureStore.recordIdentifierFeatureName)) {
      throw new Error('Record identifier feature must be defined in feature definitions');
    }

    if (!featureNames.includes(featureStore.eventTimeFeatureName)) {
      throw new Error('Event time feature must be defined in feature definitions');
    }

    // Validate offline store configuration
    if (featureStore.offlineStoreConfig) {
      if (!featureStore.offlineStoreConfig.s3StorageConfig.s3Uri) {
        throw new Error('S3 URI is required for offline store configuration');
      }
    }

    // Validate feature names
    featureStore.featureDefinitions.forEach((feature, index) => {
      if (!feature.featureName || feature.featureName.trim().length === 0) {
        throw new Error(`Feature definition ${index} must have a name`);
      }

      const nameRegex = /^[a-zA-Z0-9_-]+$/;
      if (!nameRegex.test(feature.featureName)) {
        throw new Error(
          `Feature name ${feature.featureName} can only contain alphanumeric characters, hyphens, and underscores`
        );
      }
    });
  }

  /**
   * Validate provider-specific configuration
   */
  private validateProviderSpecificConfig(config: MLConfig): void {
    switch (this.config.provider) {
      case CloudProvider.AWS:
        this.validateAwsConfig(config);
        break;
      case CloudProvider.AZURE:
        this.validateAzureConfig(config);
        break;
      case CloudProvider.GCP:
        this.validateGcpConfig(config);
        break;
    }
  }

  /**
   * Validate AWS-specific configuration
   */
  private validateAwsConfig(config: MLConfig): void {
    // Validate SageMaker-specific configurations
    if (config.serviceType.startsWith('sagemaker-')) {
      if (config.security?.roleArn && !config.security.roleArn.includes('arn:aws:iam::')) {
        throw new Error('AWS role ARN must be a valid IAM role ARN');
      }
    }

    // Validate instance types for AWS
    if (config.compute?.instanceType) {
      // In real implementation, validate against actual AWS instance types
      console.log(`Validating AWS instance type: ${config.compute.instanceType}`);
    }
  }

  /**
   * Validate Azure-specific configuration
   */
  private validateAzureConfig(config: MLConfig): void {
    // Validate Azure ML-specific configurations
    if (config.serviceType.startsWith('azure-ml-')) {
      if (config.metadata?.resourceGroupName && config.metadata.resourceGroupName.length > 90) {
        throw new Error('Azure resource group name cannot exceed 90 characters');
      }
    }
  }

  /**
   * Validate GCP-specific configuration
   */
  private validateGcpConfig(config: MLConfig): void {
    // Validate Vertex AI-specific configurations
    if (config.serviceType.startsWith('vertex-ai-')) {
      if (
        config.metadata?.projectId &&
        !config.metadata.projectId.match(/^[a-z][a-z0-9-]{4,28}[a-z0-9]$/)
      ) {
        throw new Error(
          'GCP project ID must be 6-30 characters, start with a letter, and contain only lowercase letters, numbers, and hyphens'
        );
      }
    }
  }

  /**
   * Get ML service output information
   */
  public getMLOutput(): MLOutput {
    return this.mlProvider.getMLOutput();
  }

  /**
   * Start training job
   */
  public async startTrainingJob(jobName: string, config?: any): Promise<string> {
    return this.mlProvider.startTrainingJob(jobName, config);
  }

  /**
   * Stop training job
   */
  public async stopTrainingJob(jobName: string): Promise<void> {
    return this.mlProvider.stopTrainingJob(jobName);
  }

  /**
   * Get training job status
   */
  public async getTrainingJobStatus(jobName: string): Promise<any> {
    return this.mlProvider.getTrainingJobStatus(jobName);
  }

  /**
   * Deploy model to endpoint
   */
  public async deployModel(modelName: string, endpointConfig?: any): Promise<string> {
    return this.mlProvider.deployModel(modelName, endpointConfig);
  }

  /**
   * Invoke endpoint for inference
   */
  public async invokeEndpoint(endpointName: string, data: any): Promise<any> {
    return this.mlProvider.invokeEndpoint(endpointName, data);
  }

  /**
   * Get endpoint status
   */
  public async getEndpointStatus(endpointName: string): Promise<any> {
    return this.mlProvider.getEndpointStatus(endpointName);
  }

  /**
   * Delete endpoint
   */
  public async deleteEndpoint(endpointName: string): Promise<void> {
    return this.mlProvider.deleteEndpoint(endpointName);
  }

  /**
   * Create experiment
   */
  public async createExperiment(experimentName: string, config?: any): Promise<string> {
    return this.mlProvider.createExperiment(experimentName, config);
  }

  /**
   * Start pipeline execution
   */
  public async startPipelineExecution(pipelineName: string, parameters?: any): Promise<string> {
    return this.mlProvider.startPipelineExecution(pipelineName, parameters);
  }

  /**
   * Get pipeline execution status
   */
  public async getPipelineExecutionStatus(executionId: string): Promise<any> {
    return this.mlProvider.getPipelineExecutionStatus(executionId);
  }

  /**
   * Get ML metrics
   */
  public async getMLMetrics(): Promise<any> {
    return this.mlProvider.getMLMetrics();
  }

  /**
   * Test connectivity
   */
  public async testConnectivity(): Promise<boolean> {
    return this.mlProvider.testConnectivity();
  }
}
