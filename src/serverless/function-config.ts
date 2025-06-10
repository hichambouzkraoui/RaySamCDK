/**
 * Multi-Cloud CDK Library - Serverless Function Configuration
 * 
 * This file defines the configuration interfaces and types
 * for serverless function abstractions across cloud providers.
 */

import { BaseResourceConfig, FunctionRuntime } from "../core/types";

/**
 * Configuration for Serverless Functions (Lambda, Azure Functions, Cloud Functions)
 */
export interface ServerlessFunctionConfig extends BaseResourceConfig {
  /** Function name */
  functionName: string;
  
  /** Runtime environment */
  runtime: FunctionRuntime;
  
  /** Function handler */
  handler: string;
  
  /** Function code */
  code: FunctionCode;
  
  /** Memory allocation in MB */
  memoryMb?: number;
  
  /** Timeout in seconds */
  timeoutSeconds?: number;
  
  /** Environment variables */
  environment?: Record<string, string>;
  
  /** VPC configuration */
  vpc?: FunctionVpcConfig;
  
  /** Dead letter queue configuration */
  deadLetterQueue?: DeadLetterQueueConfig;
  
  /** Tracing configuration */
  tracing?: TracingConfig;
  
  /** Reserved concurrency */
  reservedConcurrency?: number;
  
  /** Provisioned concurrency */
  provisionedConcurrency?: ProvisionedConcurrencyConfig;
  
  /** Event sources */
  eventSources?: EventSourceConfig[];
  
  /** Layers */
  layers?: string[];
  
  /** IAM role */
  role?: string;
  
  /** Permissions */
  permissions?: FunctionPermission[];
}

/**
 * Function code configuration
 */
export interface FunctionCode {
  /** Code type */
  type: "inline" | "zip" | "s3" | "container";
  
  /** Inline code (for small functions) */
  inlineCode?: string;
  
  /** ZIP file path */
  zipFile?: string;
  
  /** S3 bucket and key */
  s3?: {
    bucket: string;
    key: string;
    version?: string;
  };
  
  /** Container image URI */
  imageUri?: string;
  
  /** Working directory */
  workingDirectory?: string;
  
  /** Entry point */
  entryPoint?: string[];
  
  /** Command */
  command?: string[];
}

/**
 * Function VPC configuration
 */
export interface FunctionVpcConfig {
  /** Subnet IDs */
  subnetIds: string[];
  
  /** Security group IDs */
  securityGroupIds: string[];
}

/**
 * Dead letter queue configuration
 */
export interface DeadLetterQueueConfig {
  /** Target ARN (SQS queue or SNS topic) */
  targetArn: string;
}

/**
 * Tracing configuration
 */
export interface TracingConfig {
  /** Tracing mode */
  mode: "active" | "pass-through" | "disabled";
}

/**
 * Provisioned concurrency configuration
 */
export interface ProvisionedConcurrencyConfig {
  /** Provisioned concurrency units */
  concurrency: number;
  
  /** Function version or alias */
  qualifier?: string;
}

/**
 * Event source configuration
 */
export interface EventSourceConfig {
  /** Event source type */
  type: "s3" | "sqs" | "sns" | "dynamodb" | "kinesis" | "api-gateway" | "cloudwatch" | "schedule";
  
  /** Event source ARN */
  sourceArn?: string;
  
  /** Batch size */
  batchSize?: number;
  
  /** Starting position (for stream sources) */
  startingPosition?: "trim-horizon" | "latest";
  
  /** Maximum batching window in seconds */
  maximumBatchingWindowSeconds?: number;
  
  /** Parallelization factor */
  parallelizationFactor?: number;
  
  /** Event source specific configuration */
  config?: Record<string, any>;
}

/**
 * Function permission
 */
export interface FunctionPermission {
  /** Principal (AWS account, service, etc.) */
  principal: string;
  
  /** Action */
  action: string;
  
  /** Source ARN */
  sourceArn?: string;
  
  /** Statement ID */
  statementId?: string;
}

/**
 * Function alias configuration
 */
export interface FunctionAliasConfig {
  /** Alias name */
  name: string;
  
  /** Function version */
  functionVersion: string;
  
  /** Description */
  description?: string;
  
  /** Routing configuration for weighted aliases */
  routingConfig?: {
    additionalVersionWeights?: Record<string, number>;
  };
}

/**
 * Function version configuration
 */
export interface FunctionVersionConfig {
  /** Version description */
  description?: string;
  
  /** Code SHA256 */
  codeSha256?: string;
}

/**
 * Serverless function output information
 */
export interface ServerlessFunctionOutput {
  /** Function name */
  functionName: string;
  
  /** Function ARN */
  arn: string;
  
  /** Function version */
  version: string;
  
  /** Function URL (if enabled) */
  functionUrl?: string;
  
  /** Invoke ARN */
  invokeArn: string;
  
  /** Runtime */
  runtime: string;
  
  /** Handler */
  handler: string;
  
  /** Memory size */
  memorySize: number;
  
  /** Timeout */
  timeout: number;
  
  /** Last modified */
  lastModified: string;
  
  /** Code size */
  codeSize: number;
  
  /** Code SHA256 */
  codeSha256: string;
  
  /** State */
  state: string;
  
  /** Role ARN */
  roleArn: string;
}

/**
 * Function invocation result
 */
export interface FunctionInvocationResult {
  /** Status code */
  statusCode: number;
  
  /** Response payload */
  payload?: string;
  
  /** Execution duration in ms */
  duration?: number;
  
  /** Billed duration in ms */
  billedDuration?: number;
  
  /** Memory used in MB */
  memoryUsed?: number;
  
  /** Log result */
  logResult?: string;
  
  /** Error message */
  errorMessage?: string;
  
  /** Error type */
  errorType?: string;
}

/**
 * Default serverless function configuration
 */
export const DEFAULT_SERVERLESS_FUNCTION_CONFIG: Partial<ServerlessFunctionConfig> = {
  runtime: FunctionRuntime.NODEJS_18,
  memoryMb: 128,
  timeoutSeconds: 30,
  tracing: {
    mode: "disabled"
  }
};
