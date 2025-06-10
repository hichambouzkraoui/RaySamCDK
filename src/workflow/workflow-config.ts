/**
 * Multi-Cloud CDK Library - Workflow Configuration
 * 
 * This file defines the configuration interfaces and types
 * for workflow orchestration abstractions across cloud providers.
 */

import { BaseResourceConfig } from "../core/types";

/**
 * Configuration for Workflow Orchestration (Step Functions, Logic Apps, Workflows)
 */
export interface WorkflowConfig extends BaseResourceConfig {
  /** Workflow name */
  workflowName: string;
  
  /** Workflow description */
  description?: string;
  
  /** Workflow type */
  workflowType: WorkflowType;
  
  /** Workflow definition */
  definition: WorkflowDefinition;
  
  /** Execution role ARN/ID */
  executionRole?: string;
  
  /** Logging configuration */
  logging?: WorkflowLoggingConfig;
  
  /** Tracing configuration */
  tracing?: WorkflowTracingConfig;
  
  /** Environment variables */
  environmentVariables?: Record<string, string>;
  
  /** Timeout configuration */
  timeout?: WorkflowTimeoutConfig;
  
  /** Retry configuration */
  retry?: WorkflowRetryConfig;
  
  /** Schedule configuration */
  schedule?: WorkflowScheduleConfig;
  
  /** Input/Output configuration */
  inputOutput?: WorkflowInputOutputConfig;
  
  /** Error handling configuration */
  errorHandling?: WorkflowErrorHandlingConfig;
  
  /** Workflow state */
  state?: WorkflowState;
  
  /** Workflow version */
  version?: string;
  
  /** Workflow labels/tags */
  labels?: Record<string, string>;
}

/**
 * Workflow types
 */
export enum WorkflowType {
  /** Standard workflow (long-running, exactly-once) */
  STANDARD = "standard",
  /** Express workflow (short-running, at-least-once) */
  EXPRESS = "express",
  /** Synchronous express workflow */
  EXPRESS_SYNC = "express-sync",
  /** Logic app workflow */
  LOGIC_APP = "logic-app",
  /** Durable function workflow */
  DURABLE_FUNCTION = "durable-function",
  /** Cloud Composer DAG */
  COMPOSER_DAG = "composer-dag"
}

/**
 * Workflow definition
 */
export interface WorkflowDefinition {
  /** Definition format */
  format: WorkflowDefinitionFormat;
  
  /** Definition content */
  content: string | object;
  
  /** Definition version */
  version?: string;
  
  /** Start state/step */
  startAt?: string;
  
  /** States/steps definition */
  states?: Record<string, WorkflowState>;
  
  /** Comment */
  comment?: string;
  
  /** Timeout seconds */
  timeoutSeconds?: number;
}

/**
 * Workflow definition formats
 */
export enum WorkflowDefinitionFormat {
  /** Amazon States Language (ASL) */
  ASL = "asl",
  /** Azure Logic Apps definition */
  LOGIC_APP_JSON = "logic-app-json",
  /** Google Cloud Workflows YAML */
  WORKFLOWS_YAML = "workflows-yaml",
  /** Airflow DAG Python */
  AIRFLOW_PYTHON = "airflow-python"
}

/**
 * Workflow state
 */
export interface WorkflowState {
  /** State type */
  type: WorkflowStateType;
  
  /** State name */
  name?: string;
  
  /** Next state */
  next?: string;
  
  /** End state */
  end?: boolean;
  
  /** Resource ARN/URI */
  resource?: string;
  
  /** Parameters */
  parameters?: Record<string, any>;
  
  /** Result path */
  resultPath?: string;
  
  /** Input path */
  inputPath?: string;
  
  /** Output path */
  outputPath?: string;
  
  /** Retry configuration */
  retry?: WorkflowRetryConfig[];
  
  /** Catch configuration */
  catch?: WorkflowCatchConfig[];
  
  /** Timeout seconds */
  timeoutSeconds?: number;
  
  /** Heartbeat seconds */
  heartbeatSeconds?: number;
  
  /** Branches (for parallel states) */
  branches?: WorkflowBranch[];
  
  /** Choices (for choice states) */
  choices?: WorkflowChoice[];
  
  /** Default choice */
  default?: string;
  
  /** Wait configuration */
  wait?: WorkflowWaitConfig;
  
  /** Iterator (for map states) */
  iterator?: WorkflowDefinition;
  
  /** Items path (for map states) */
  itemsPath?: string;
  
  /** Max concurrency (for map states) */
  maxConcurrency?: number;
}

/**
 * Workflow state types
 */
export enum WorkflowStateType {
  TASK = "Task",
  PASS = "Pass",
  FAIL = "Fail",
  SUCCEED = "Succeed",
  WAIT = "Wait",
  CHOICE = "Choice",
  PARALLEL = "Parallel",
  MAP = "Map"
}

/**
 * Workflow branch (for parallel states)
 */
export interface WorkflowBranch {
  /** Branch name */
  name?: string;
  
  /** Start state */
  startAt: string;
  
  /** States */
  states: Record<string, WorkflowState>;
}

/**
 * Workflow choice (for choice states)
 */
export interface WorkflowChoice {
  /** Variable to compare */
  variable: string;
  
  /** Comparison operator */
  operator: WorkflowComparisonOperator;
  
  /** Value to compare against */
  value: any;
  
  /** Next state if condition is true */
  next: string;
}

/**
 * Workflow comparison operators
 */
export enum WorkflowComparisonOperator {
  STRING_EQUALS = "StringEquals",
  STRING_GREATER_THAN = "StringGreaterThan",
  STRING_LESS_THAN = "StringLessThan",
  NUMERIC_EQUALS = "NumericEquals",
  NUMERIC_GREATER_THAN = "NumericGreaterThan",
  NUMERIC_LESS_THAN = "NumericLessThan",
  BOOLEAN_EQUALS = "BooleanEquals",
  TIMESTAMP_EQUALS = "TimestampEquals",
  TIMESTAMP_GREATER_THAN = "TimestampGreaterThan",
  TIMESTAMP_LESS_THAN = "TimestampLessThan",
  IS_NULL = "IsNull",
  IS_PRESENT = "IsPresent",
  IS_NUMERIC = "IsNumeric",
  IS_STRING = "IsString",
  IS_BOOLEAN = "IsBoolean",
  IS_TIMESTAMP = "IsTimestamp"
}

/**
 * Workflow wait configuration
 */
export interface WorkflowWaitConfig {
  /** Wait type */
  type: WorkflowWaitType;
  
  /** Seconds to wait */
  seconds?: number;
  
  /** Timestamp to wait until */
  timestamp?: string;
  
  /** Seconds path (JSONPath) */
  secondsPath?: string;
  
  /** Timestamp path (JSONPath) */
  timestampPath?: string;
}

/**
 * Workflow wait types
 */
export enum WorkflowWaitType {
  SECONDS = "Seconds",
  TIMESTAMP = "Timestamp",
  SECONDS_PATH = "SecondsPath",
  TIMESTAMP_PATH = "TimestampPath"
}

/**
 * Workflow retry configuration
 */
export interface WorkflowRetryConfig {
  /** Error equals */
  errorEquals: string[];
  
  /** Interval seconds */
  intervalSeconds?: number;
  
  /** Max attempts */
  maxAttempts?: number;
  
  /** Backoff rate */
  backoffRate?: number;
}

/**
 * Workflow catch configuration
 */
export interface WorkflowCatchConfig {
  /** Error equals */
  errorEquals: string[];
  
  /** Next state */
  next: string;
  
  /** Result path */
  resultPath?: string;
}

/**
 * Workflow logging configuration
 */
export interface WorkflowLoggingConfig {
  /** Logging enabled */
  enabled: boolean;
  
  /** Log level */
  level?: WorkflowLogLevel;
  
  /** Log group name */
  logGroup?: string;
  
  /** Include execution data */
  includeExecutionData?: boolean;
  
  /** Log destinations */
  destinations?: WorkflowLogDestination[];
}

/**
 * Workflow log levels
 */
export enum WorkflowLogLevel {
  OFF = "OFF",
  ALL = "ALL",
  ERROR = "ERROR",
  FATAL = "FATAL"
}

/**
 * Workflow log destination
 */
export interface WorkflowLogDestination {
  /** Destination type */
  type: WorkflowLogDestinationType;
  
  /** Destination ARN/URI */
  destination: string;
}

/**
 * Workflow log destination types
 */
export enum WorkflowLogDestinationType {
  CLOUDWATCH_LOGS = "cloudwatch-logs",
  AZURE_MONITOR = "azure-monitor",
  CLOUD_LOGGING = "cloud-logging"
}

/**
 * Workflow tracing configuration
 */
export interface WorkflowTracingConfig {
  /** Tracing enabled */
  enabled: boolean;
  
  /** Tracing mode */
  mode?: WorkflowTracingMode;
}

/**
 * Workflow tracing modes
 */
export enum WorkflowTracingMode {
  ACTIVE = "Active",
  PASS_THROUGH = "PassThrough"
}

/**
 * Workflow timeout configuration
 */
export interface WorkflowTimeoutConfig {
  /** Execution timeout in seconds */
  executionTimeoutSeconds?: number;
  
  /** Task timeout in seconds */
  taskTimeoutSeconds?: number;
  
  /** Heartbeat timeout in seconds */
  heartbeatTimeoutSeconds?: number;
}

/**
 * Workflow schedule configuration
 */
export interface WorkflowScheduleConfig {
  /** Schedule enabled */
  enabled: boolean;
  
  /** Schedule expression (cron or rate) */
  expression: string;
  
  /** Schedule timezone */
  timezone?: string;
  
  /** Schedule input */
  input?: Record<string, any>;
  
  /** Schedule description */
  description?: string;
}

/**
 * Workflow input/output configuration
 */
export interface WorkflowInputOutputConfig {
  /** Input schema */
  inputSchema?: object;
  
  /** Output schema */
  outputSchema?: object;
  
  /** Input validation */
  inputValidation?: boolean;
  
  /** Output validation */
  outputValidation?: boolean;
}

/**
 * Workflow error handling configuration
 */
export interface WorkflowErrorHandlingConfig {
  /** Default error handler */
  defaultErrorHandler?: string;
  
  /** Error notification */
  errorNotification?: WorkflowErrorNotificationConfig;
  
  /** Dead letter queue */
  deadLetterQueue?: string;
}

/**
 * Workflow error notification configuration
 */
export interface WorkflowErrorNotificationConfig {
  /** Notification enabled */
  enabled: boolean;
  
  /** Notification topic/endpoint */
  topic?: string;
  
  /** Notification message template */
  messageTemplate?: string;
}

/**
 * Workflow execution output
 */
export interface WorkflowOutput {
  /** Workflow ARN/ID */
  workflowArn: string;
  
  /** Workflow name */
  workflowName: string;
  
  /** Workflow type */
  workflowType: string;
  
  /** Workflow status */
  status: string;
  
  /** Creation time */
  creationDate: string;
  
  /** Last modified time */
  lastModifiedDate: string;
  
  /** Workflow version */
  version: string;
  
  /** Execution role ARN */
  executionRoleArn?: string;
  
  /** Definition */
  definition: object;
  
  /** Logging configuration */
  loggingConfiguration?: object;
  
  /** Tracing configuration */
  tracingConfiguration?: object;
  
  /** Schedule configuration */
  scheduleConfiguration?: object;
}

/**
 * Workflow execution configuration
 */
export interface WorkflowExecutionConfig {
  /** Execution name */
  name?: string;
  
  /** Input data */
  input?: Record<string, any>;
  
  /** Trace header */
  traceHeader?: string;
}

/**
 * Workflow execution output
 */
export interface WorkflowExecutionOutput {
  /** Execution ARN/ID */
  executionArn: string;
  
  /** Execution name */
  name: string;
  
  /** Workflow ARN */
  workflowArn: string;
  
  /** Status */
  status: WorkflowExecutionStatus;
  
  /** Start date */
  startDate: string;
  
  /** Stop date */
  stopDate?: string;
  
  /** Input */
  input?: string;
  
  /** Output */
  output?: string;
  
  /** Error */
  error?: string;
  
  /** Cause */
  cause?: string;
}

/**
 * Workflow execution status
 */
export enum WorkflowExecutionStatus {
  RUNNING = "RUNNING",
  SUCCEEDED = "SUCCEEDED",
  FAILED = "FAILED",
  TIMED_OUT = "TIMED_OUT",
  ABORTED = "ABORTED"
}

/**
 * Default workflow configuration
 */
export const DEFAULT_WORKFLOW_CONFIG: Partial<WorkflowConfig> = {
  workflowType: WorkflowType.STANDARD,
  state: WorkflowExecutionStatus.RUNNING as any,
  logging: {
    enabled: true,
    level: WorkflowLogLevel.ERROR,
    includeExecutionData: false
  },
  tracing: {
    enabled: false,
    mode: WorkflowTracingMode.PASS_THROUGH
  },
  timeout: {
    executionTimeoutSeconds: 3600, // 1 hour
    taskTimeoutSeconds: 300, // 5 minutes
    heartbeatTimeoutSeconds: 60 // 1 minute
  },
  retry: {
    errorEquals: ["States.ALL"],
    intervalSeconds: 2,
    maxAttempts: 3,
    backoffRate: 2.0
  }
};
