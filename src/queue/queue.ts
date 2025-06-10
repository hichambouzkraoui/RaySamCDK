/**
 * Multi-Cloud CDK Library - Queue
 * 
 * This file contains the main Queue class that abstracts
 * messaging queues across AWS SQS, Azure Queue Storage, and GCP Cloud Pub/Sub.
 */

import { Construct } from "constructs";
import { BaseResource } from "../core/base-resource";
import { CloudProvider } from "../core/types";
import { 
  QueueConfig, 
  QueueOutput,
  MessageConfig,
  QueueType,
  DEFAULT_QUEUE_CONFIG 
} from "./queue-config";
import { DEFAULT_REGIONS } from "../core/instance-mappings";

// Provider-specific implementations
import { AwsQueue } from "./providers/aws-queue";
import { AzureQueue } from "./providers/azure-queue";
import { GcpQueue } from "./providers/gcp-queue";

/**
 * Multi-cloud Queue abstraction
 * 
 * This class provides a unified interface for creating messaging queues
 * across AWS SQS, Azure Queue Storage, and GCP Cloud Pub/Sub.
 */
export class Queue extends BaseResource {
  private providerQueue!: AwsQueue | AzureQueue | GcpQueue;
  private queueOutput?: QueueOutput;

  constructor(scope: Construct, id: string, config: QueueConfig) {
    // Merge with defaults
    const mergedConfig = {
      ...DEFAULT_QUEUE_CONFIG,
      ...config,
      // Ensure region is set
      region: config.region || DEFAULT_REGIONS[config.provider],
      // Merge message retention configuration
      messageRetention: {
        ...DEFAULT_QUEUE_CONFIG.messageRetention,
        ...config.messageRetention
      },
      // Merge visibility timeout configuration
      visibilityTimeout: {
        ...DEFAULT_QUEUE_CONFIG.visibilityTimeout,
        ...config.visibilityTimeout
      },
      // Merge message delivery configuration
      messageDelivery: {
        ...DEFAULT_QUEUE_CONFIG.messageDelivery,
        ...config.messageDelivery
      },
      // Merge encryption configuration
      encryption: {
        ...DEFAULT_QUEUE_CONFIG.encryption,
        ...config.encryption
      },
      // Merge monitoring configuration
      monitoring: {
        ...DEFAULT_QUEUE_CONFIG.monitoring,
        ...config.monitoring
      }
    } as QueueConfig;

    super(scope, id, mergedConfig);
  }

  /**
   * Validates queue-specific configuration
   */
  protected validateConfig(): void {
    super.validateConfig();
    
    // Get the config from the base class
    const config = this.config as QueueConfig;
    
    // Validate queue name
    if (!config.queueName) {
      throw new Error("Queue name is required");
    }
    
    // Validate queue name format
    this.validateQueueName(config);
    
    // Validate queue type
    if (!Object.values(QueueType).includes(config.queueType)) {
      throw new Error(`Invalid queue type: ${config.queueType}`);
    }
    
    // Validate provider-specific queue types
    this.validateProviderQueueType(config);
    
    // Validate message retention
    if (config.messageRetention) {
      if (config.messageRetention.retentionPeriodSeconds < 60) {
        throw new Error("Message retention period must be at least 60 seconds");
      }
      if (config.messageRetention.retentionPeriodSeconds > 1209600) {
        throw new Error("Message retention period cannot exceed 1209600 seconds (14 days)");
      }
    }
    
    // Validate visibility timeout
    if (config.visibilityTimeout) {
      if (config.visibilityTimeout.timeoutSeconds < 0) {
        throw new Error("Visibility timeout cannot be negative");
      }
      if (config.visibilityTimeout.timeoutSeconds > 43200) {
        throw new Error("Visibility timeout cannot exceed 43200 seconds (12 hours)");
      }
    }
    
    // Validate dead letter queue configuration
    if (config.deadLetterQueue?.enabled) {
      if (!config.deadLetterQueue.maxReceiveCount || config.deadLetterQueue.maxReceiveCount < 1) {
        throw new Error("Dead letter queue max receive count must be at least 1");
      }
      if (config.deadLetterQueue.maxReceiveCount > 1000) {
        throw new Error("Dead letter queue max receive count cannot exceed 1000");
      }
    }
    
    // Validate message size
    if (config.maxMessageSize) {
      if (config.maxMessageSize < 1024) {
        throw new Error("Maximum message size must be at least 1024 bytes (1 KB)");
      }
      if (config.maxMessageSize > 262144) {
        throw new Error("Maximum message size cannot exceed 262144 bytes (256 KB)");
      }
    }
    
    // Validate FIFO configuration
    if (config.fifoConfig?.enabled) {
      if (config.queueType !== QueueType.FIFO) {
        throw new Error("FIFO configuration can only be used with FIFO queue type");
      }
      if (!config.queueName.endsWith('.fifo')) {
        throw new Error("FIFO queue name must end with '.fifo'");
      }
    }
    
    // Validate subscriptions for Pub/Sub
    if (config.subscriptions && config.queueType !== QueueType.TOPIC) {
      throw new Error("Subscriptions can only be configured for topic queue type");
    }
  }

  /**
   * Validates queue name based on provider
   */
  private validateQueueName(config: QueueConfig): void {
    const name = config.queueName;
    
    switch (config.provider) {
      case CloudProvider.AWS:
        // AWS SQS queue name validation
        if (name.length < 1 || name.length > 80) {
          throw new Error("AWS SQS queue name must be between 1 and 80 characters");
        }
        if (!/^[a-zA-Z0-9_-]+$/.test(name)) {
          throw new Error("AWS SQS queue name can only contain alphanumeric characters, hyphens, and underscores");
        }
        if (config.fifoConfig?.enabled && !name.endsWith('.fifo')) {
          throw new Error("AWS SQS FIFO queue name must end with '.fifo'");
        }
        break;
        
      case CloudProvider.AZURE:
        // Azure Queue Storage name validation
        if (name.length < 3 || name.length > 63) {
          throw new Error("Azure Queue Storage name must be between 3 and 63 characters");
        }
        if (!/^[a-z0-9-]+$/.test(name)) {
          throw new Error("Azure Queue Storage name can only contain lowercase letters, numbers, and hyphens");
        }
        if (name.startsWith('-') || name.endsWith('-')) {
          throw new Error("Azure Queue Storage name cannot start or end with a hyphen");
        }
        if (name.includes('--')) {
          throw new Error("Azure Queue Storage name cannot contain consecutive hyphens");
        }
        break;
        
      case CloudProvider.GCP:
        // GCP Pub/Sub topic/subscription name validation
        if (name.length < 3 || name.length > 255) {
          throw new Error("GCP Pub/Sub name must be between 3 and 255 characters");
        }
        if (!/^[a-zA-Z][a-zA-Z0-9_-]*$/.test(name)) {
          throw new Error("GCP Pub/Sub name must start with a letter and contain only letters, numbers, hyphens, and underscores");
        }
        break;
        
      default:
        throw new Error(`Unsupported provider: ${config.provider}`);
    }
  }

  /**
   * Validates provider-specific queue types
   */
  private validateProviderQueueType(config: QueueConfig): void {
    const validTypes: Record<CloudProvider, QueueType[]> = {
      [CloudProvider.AWS]: [QueueType.STANDARD, QueueType.FIFO, QueueType.DEAD_LETTER],
      [CloudProvider.AZURE]: [QueueType.STANDARD],
      [CloudProvider.GCP]: [QueueType.TOPIC, QueueType.SUBSCRIPTION]
    };
    
    const providerTypes = validTypes[config.provider];
    if (!providerTypes.includes(config.queueType)) {
      throw new Error(`Queue type ${config.queueType} is not supported for provider ${config.provider}. Supported types: ${providerTypes.join(', ')}`);
    }
  }

  /**
   * Creates the provider-specific queue
   */
  protected createResource(): void {
    // Get the config from the base class
    const config = this.config as QueueConfig;

    // Create provider-specific queue
    switch (this.provider) {
      case CloudProvider.AWS:
        this.providerQueue = new AwsQueue(this, "aws-sqs", config);
        break;
        
      case CloudProvider.AZURE:
        this.providerQueue = new AzureQueue(this, "azure-queue", config);
        break;
        
      case CloudProvider.GCP:
        this.providerQueue = new GcpQueue(this, "gcp-pubsub", config);
        break;
        
      default:
        throw new Error(`Unsupported provider: ${this.provider}`);
    }
  }

  /**
   * Get the provider-specific resource ID
   */
  public getResourceId(): string {
    return this.providerQueue.getResourceId();
  }

  /**
   * Get the provider-specific resource ARN/URI
   */
  public getResourceArn(): string {
    return this.providerQueue.getResourceArn();
  }

  /**
   * Get queue output information
   */
  public getQueueOutput(): QueueOutput {
    if (!this.queueOutput) {
      this.queueOutput = this.providerQueue.getQueueOutput();
    }
    return this.queueOutput;
  }

  /**
   * Get the queue ARN/ID
   */
  public getQueueArn(): string {
    return this.getQueueOutput().queueArn;
  }

  /**
   * Get the queue name
   */
  public getQueueName(): string {
    return this.getQueueOutput().queueName;
  }

  /**
   * Get the queue URL
   */
  public getQueueUrl(): string {
    return this.getQueueOutput().queueUrl;
  }

  /**
   * Get the queue type
   */
  public getQueueType(): string {
    return this.getQueueOutput().queueType;
  }

  /**
   * Get the approximate number of messages
   */
  public getApproximateNumberOfMessages(): number {
    return this.getQueueOutput().approximateNumberOfMessages;
  }

  /**
   * Send message to queue
   */
  public sendMessage(messageConfig: MessageConfig): string {
    if ('sendMessage' in this.providerQueue) {
      return (this.providerQueue as any).sendMessage(messageConfig);
    } else {
      throw new Error(`Send message operation not supported for provider ${this.provider}`);
    }
  }

  /**
   * Receive messages from queue
   */
  public receiveMessages(maxMessages?: number, waitTimeSeconds?: number): any[] {
    if ('receiveMessages' in this.providerQueue) {
      return (this.providerQueue as any).receiveMessages(maxMessages, waitTimeSeconds);
    } else {
      throw new Error(`Receive messages operation not supported for provider ${this.provider}`);
    }
  }

  /**
   * Delete message from queue
   */
  public deleteMessage(receiptHandle: string): void {
    if ('deleteMessage' in this.providerQueue) {
      (this.providerQueue as any).deleteMessage(receiptHandle);
    } else {
      throw new Error(`Delete message operation not supported for provider ${this.provider}`);
    }
  }

  /**
   * Purge queue
   */
  public purgeQueue(): void {
    if ('purgeQueue' in this.providerQueue) {
      (this.providerQueue as any).purgeQueue();
    } else {
      throw new Error(`Purge queue operation not supported for provider ${this.provider}`);
    }
  }

  /**
   * Get queue attributes
   */
  public getQueueAttributes(): Record<string, any> {
    if ('getQueueAttributes' in this.providerQueue) {
      return (this.providerQueue as any).getQueueAttributes();
    } else {
      throw new Error(`Get queue attributes operation not supported for provider ${this.provider}`);
    }
  }

  /**
   * Set queue attributes
   */
  public setQueueAttributes(attributes: Record<string, any>): void {
    if ('setQueueAttributes' in this.providerQueue) {
      (this.providerQueue as any).setQueueAttributes(attributes);
    } else {
      throw new Error(`Set queue attributes operation not supported for provider ${this.provider}`);
    }
  }

  /**
   * Get queue metrics
   */
  public getMetrics(metricNames: string[], startTime: Date, endTime: Date): Promise<any> {
    if ('getMetrics' in this.providerQueue) {
      return (this.providerQueue as any).getMetrics(metricNames, startTime, endTime);
    } else {
      throw new Error(`Get metrics operation not supported for provider ${this.provider}`);
    }
  }
}

// Re-export types for convenience
export { CloudProvider } from "../core/types";
export { 
  QueueConfig, 
  QueueOutput, 
  QueueType,
  MessageConfig,
  MessageAttribute,
  MessageAttributeDataType
} from "./queue-config";
