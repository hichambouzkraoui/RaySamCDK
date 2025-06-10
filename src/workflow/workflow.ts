/**
 * Multi-Cloud CDK Library - Workflow
 *
 * This file contains the main Workflow class that abstracts
 * workflow orchestration across AWS Step Functions, Azure Logic Apps, and GCP Workflows.
 */

import { Construct } from 'constructs';
import { BaseResource } from '../core/base-resource';
import { CloudProvider } from '../core/types';
import {
  WorkflowConfig,
  WorkflowOutput,
  WorkflowExecutionConfig,
  WorkflowExecutionOutput,
  WorkflowType,
  WorkflowDefinitionFormat,
  DEFAULT_WORKFLOW_CONFIG,
} from './workflow-config';
import { DEFAULT_REGIONS } from '../core/instance-mappings';

// Provider-specific implementations
import { AwsWorkflow } from './providers/aws-workflow';
import { AzureWorkflow } from './providers/azure-workflow';
import { GcpWorkflow } from './providers/gcp-workflow';

/**
 * Multi-cloud Workflow abstraction
 *
 * This class provides a unified interface for creating workflow orchestrations
 * across AWS Step Functions, Azure Logic Apps, and GCP Workflows.
 */
export class Workflow extends BaseResource {
  private providerWorkflow!: AwsWorkflow | AzureWorkflow | GcpWorkflow;
  private workflowOutput?: WorkflowOutput;

  constructor(scope: Construct, id: string, config: WorkflowConfig) {
    // Merge with defaults
    const mergedConfig = {
      ...DEFAULT_WORKFLOW_CONFIG,
      ...config,
      // Ensure region is set
      region: config.region || DEFAULT_REGIONS[config.provider],
      // Merge logging configuration
      logging: {
        ...DEFAULT_WORKFLOW_CONFIG.logging,
        ...config.logging,
      },
      // Merge tracing configuration
      tracing: {
        ...DEFAULT_WORKFLOW_CONFIG.tracing,
        ...config.tracing,
      },
      // Merge timeout configuration
      timeout: {
        ...DEFAULT_WORKFLOW_CONFIG.timeout,
        ...config.timeout,
      },
    } as WorkflowConfig;

    super(scope, id, mergedConfig);
  }

  /**
   * Validates workflow-specific configuration
   */
  protected validateConfig(): void {
    super.validateConfig();

    // Get the config from the base class
    const config = this.config as WorkflowConfig;

    // Validate workflow name
    if (!config.workflowName) {
      throw new Error('Workflow name is required');
    }

    // Validate workflow name format
    const nameRegex = /^[a-zA-Z0-9][a-zA-Z0-9_-]*[a-zA-Z0-9]$/;
    if (config.workflowName.length < 1 || config.workflowName.length > 80) {
      throw new Error('Workflow name must be between 1 and 80 characters');
    }

    if (!nameRegex.test(config.workflowName)) {
      throw new Error(
        'Workflow name must start and end with alphanumeric characters and contain only letters, numbers, hyphens, and underscores'
      );
    }

    // Validate workflow definition
    if (!config.definition) {
      throw new Error('Workflow definition is required');
    }

    if (!config.definition.format) {
      throw new Error('Workflow definition format is required');
    }

    if (!config.definition.content) {
      throw new Error('Workflow definition content is required');
    }

    // Validate definition format based on provider
    this.validateDefinitionFormat(config);

    // Validate workflow type
    if (!Object.values(WorkflowType).includes(config.workflowType)) {
      throw new Error(`Invalid workflow type: ${config.workflowType}`);
    }

    // Validate provider-specific workflow types
    this.validateProviderWorkflowType(config);

    // Validate timeout configuration
    if (config.timeout) {
      if (config.timeout.executionTimeoutSeconds && config.timeout.executionTimeoutSeconds <= 0) {
        throw new Error('Execution timeout must be greater than 0');
      }
      if (config.timeout.taskTimeoutSeconds && config.timeout.taskTimeoutSeconds <= 0) {
        throw new Error('Task timeout must be greater than 0');
      }
      if (config.timeout.heartbeatTimeoutSeconds && config.timeout.heartbeatTimeoutSeconds <= 0) {
        throw new Error('Heartbeat timeout must be greater than 0');
      }
    }

    // Validate retry configuration
    if (config.retry) {
      if (
        config.retry.maxAttempts &&
        (config.retry.maxAttempts < 0 || config.retry.maxAttempts > 99)
      ) {
        throw new Error('Max attempts must be between 0 and 99');
      }
      if (config.retry.intervalSeconds && config.retry.intervalSeconds < 1) {
        throw new Error('Interval seconds must be at least 1');
      }
      if (config.retry.backoffRate && config.retry.backoffRate < 1.0) {
        throw new Error('Backoff rate must be at least 1.0');
      }
    }

    // Validate schedule configuration
    if (config.schedule?.enabled) {
      if (!config.schedule.expression) {
        throw new Error('Schedule expression is required when schedule is enabled');
      }

      // Basic validation for cron/rate expressions
      const cronRegex = /^cron\(.*\)$|^rate\(.*\)$/;
      if (!cronRegex.test(config.schedule.expression)) {
        throw new Error('Schedule expression must be a valid cron or rate expression');
      }
    }
  }

  /**
   * Validates definition format based on provider
   */
  private validateDefinitionFormat(config: WorkflowConfig): void {
    const validFormats: Record<CloudProvider, WorkflowDefinitionFormat[]> = {
      [CloudProvider.AWS]: [WorkflowDefinitionFormat.ASL],
      [CloudProvider.AZURE]: [WorkflowDefinitionFormat.LOGIC_APP_JSON],
      [CloudProvider.GCP]: [
        WorkflowDefinitionFormat.WORKFLOWS_YAML,
        WorkflowDefinitionFormat.AIRFLOW_PYTHON,
      ],
    };

    const providerFormats = validFormats[config.provider];
    if (!providerFormats.includes(config.definition.format)) {
      throw new Error(
        `Definition format ${config.definition.format} is not supported for provider ${config.provider}. Supported formats: ${providerFormats.join(', ')}`
      );
    }
  }

  /**
   * Validates provider-specific workflow types
   */
  private validateProviderWorkflowType(config: WorkflowConfig): void {
    const validTypes: Record<CloudProvider, WorkflowType[]> = {
      [CloudProvider.AWS]: [WorkflowType.STANDARD, WorkflowType.EXPRESS, WorkflowType.EXPRESS_SYNC],
      [CloudProvider.AZURE]: [WorkflowType.LOGIC_APP, WorkflowType.DURABLE_FUNCTION],
      [CloudProvider.GCP]: [WorkflowType.STANDARD, WorkflowType.COMPOSER_DAG],
    };

    const providerTypes = validTypes[config.provider];
    if (!providerTypes.includes(config.workflowType)) {
      throw new Error(
        `Workflow type ${config.workflowType} is not supported for provider ${config.provider}. Supported types: ${providerTypes.join(', ')}`
      );
    }
  }

  /**
   * Creates the provider-specific workflow
   */
  protected createResource(): void {
    // Get the config from the base class
    const config = this.config as WorkflowConfig;

    // Create provider-specific workflow
    switch (this.provider) {
      case CloudProvider.AWS:
        this.providerWorkflow = new AwsWorkflow(this, 'aws-stepfunctions', config);
        break;

      case CloudProvider.AZURE:
        this.providerWorkflow = new AzureWorkflow(this, 'azure-logicapp', config);
        break;

      case CloudProvider.GCP:
        this.providerWorkflow = new GcpWorkflow(this, 'gcp-workflow', config);
        break;

      default:
        throw new Error(`Unsupported provider: ${this.provider}`);
    }
  }

  /**
   * Get the provider-specific resource ID
   */
  public getResourceId(): string {
    return this.providerWorkflow.getResourceId();
  }

  /**
   * Get the provider-specific resource ARN/URI
   */
  public getResourceArn(): string {
    return this.providerWorkflow.getResourceArn();
  }

  /**
   * Get workflow output information
   */
  public getWorkflowOutput(): WorkflowOutput {
    if (!this.workflowOutput) {
      this.workflowOutput = this.providerWorkflow.getWorkflowOutput();
    }
    return this.workflowOutput;
  }

  /**
   * Get the workflow ARN/ID
   */
  public getWorkflowArn(): string {
    return this.getWorkflowOutput().workflowArn;
  }

  /**
   * Get the workflow name
   */
  public getWorkflowName(): string {
    return this.getWorkflowOutput().workflowName;
  }

  /**
   * Get the workflow type
   */
  public getWorkflowType(): string {
    return this.getWorkflowOutput().workflowType;
  }

  /**
   * Get the workflow status
   */
  public getStatus(): string {
    return this.getWorkflowOutput().status;
  }

  /**
   * Get the workflow definition
   */
  public getDefinition(): object {
    return this.getWorkflowOutput().definition;
  }

  /**
   * Start workflow execution
   */
  public startExecution(executionConfig: WorkflowExecutionConfig): WorkflowExecutionOutput {
    if ('startExecution' in this.providerWorkflow) {
      return (this.providerWorkflow as any).startExecution(executionConfig);
    } else {
      throw new Error(`Start execution operation not supported for provider ${this.provider}`);
    }
  }

  /**
   * Stop workflow execution
   */
  public stopExecution(executionArn: string, error?: string, cause?: string): void {
    if ('stopExecution' in this.providerWorkflow) {
      (this.providerWorkflow as any).stopExecution(executionArn, error, cause);
    } else {
      throw new Error(`Stop execution operation not supported for provider ${this.provider}`);
    }
  }

  /**
   * Get execution status
   */
  public getExecutionStatus(executionArn: string): WorkflowExecutionOutput {
    if ('getExecutionStatus' in this.providerWorkflow) {
      return (this.providerWorkflow as any).getExecutionStatus(executionArn);
    } else {
      throw new Error(`Get execution status operation not supported for provider ${this.provider}`);
    }
  }

  /**
   * List executions
   */
  public listExecutions(maxResults?: number, nextToken?: string): WorkflowExecutionOutput[] {
    if ('listExecutions' in this.providerWorkflow) {
      return (this.providerWorkflow as any).listExecutions(maxResults, nextToken);
    } else {
      throw new Error(`List executions operation not supported for provider ${this.provider}`);
    }
  }

  /**
   * Get execution history
   */
  public getExecutionHistory(executionArn: string): any[] {
    if ('getExecutionHistory' in this.providerWorkflow) {
      return (this.providerWorkflow as any).getExecutionHistory(executionArn);
    } else {
      throw new Error(
        `Get execution history operation not supported for provider ${this.provider}`
      );
    }
  }

  /**
   * Update workflow definition
   */
  public updateDefinition(newDefinition: object): void {
    if ('updateDefinition' in this.providerWorkflow) {
      (this.providerWorkflow as any).updateDefinition(newDefinition);
    } else {
      throw new Error(`Update definition operation not supported for provider ${this.provider}`);
    }
  }

  /**
   * Enable/disable workflow
   */
  public setEnabled(enabled: boolean): void {
    if ('setEnabled' in this.providerWorkflow) {
      (this.providerWorkflow as any).setEnabled(enabled);
    } else {
      throw new Error(`Set enabled operation not supported for provider ${this.provider}`);
    }
  }

  /**
   * Get workflow metrics
   */
  public getMetrics(metricNames: string[], startTime: Date, endTime: Date): Promise<any> {
    if ('getMetrics' in this.providerWorkflow) {
      return (this.providerWorkflow as any).getMetrics(metricNames, startTime, endTime);
    } else {
      throw new Error(`Get metrics operation not supported for provider ${this.provider}`);
    }
  }
}

// Re-export types for convenience
export { CloudProvider } from '../core/types';
export {
  WorkflowConfig,
  WorkflowOutput,
  WorkflowType,
  WorkflowDefinitionFormat,
  WorkflowStateType,
  WorkflowExecutionConfig,
  WorkflowExecutionOutput,
  WorkflowExecutionStatus,
} from './workflow-config';
