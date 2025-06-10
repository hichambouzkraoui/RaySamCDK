/**
 * Multi-Cloud CDK Library - Queue Configuration
 * 
 * This file defines the configuration interfaces and types
 * for messaging queue abstractions across cloud providers.
 */

import { BaseResourceConfig } from "../core/types";

/**
 * Configuration for Message Queues (SQS, Queue Storage, Cloud Pub/Sub)
 */
export interface QueueConfig extends BaseResourceConfig {
  /** Queue name */
  queueName: string;
  
  /** Queue description */
  description?: string;
  
  /** Queue type */
  queueType: QueueType;
  
  /** Message retention configuration */
  messageRetention?: MessageRetentionConfig;
  
  /** Visibility timeout configuration */
  visibilityTimeout?: VisibilityTimeoutConfig;
  
  /** Dead letter queue configuration */
  deadLetterQueue?: DeadLetterQueueConfig;
  
  /** Message delivery configuration */
  messageDelivery?: MessageDeliveryConfig;
  
  /** Access policy configuration */
  accessPolicy?: QueueAccessPolicyConfig;
  
  /** Encryption configuration */
  encryption?: QueueEncryptionConfig;
  
  /** Monitoring configuration */
  monitoring?: QueueMonitoringConfig;
  
  /** Subscription configuration (for Pub/Sub) */
  subscriptions?: SubscriptionConfig[];
  
  /** Topic configuration (for Pub/Sub) */
  topicConfig?: TopicConfig;
  
  /** FIFO configuration */
  fifoConfig?: FifoConfig;
  
  /** Batch configuration */
  batchConfig?: BatchConfig;
  
  /** Content-based deduplication */
  contentBasedDeduplication?: boolean;
  
  /** Maximum message size in bytes */
  maxMessageSize?: number;
  
  /** Maximum receive count */
  maxReceiveCount?: number;
  
  /** Queue URL (output) */
  queueUrl?: string;
  
  /** Queue ARN (output) */
  queueArn?: string;
}

/**
 * Queue types
 */
export enum QueueType {
  /** Standard queue (best-effort ordering) */
  STANDARD = "standard",
  /** FIFO queue (first-in-first-out ordering) */
  FIFO = "fifo",
  /** Pub/Sub topic */
  TOPIC = "topic",
  /** Pub/Sub subscription */
  SUBSCRIPTION = "subscription",
  /** Dead letter queue */
  DEAD_LETTER = "dead-letter"
}

/**
 * Message retention configuration
 */
export interface MessageRetentionConfig {
  /** Retention period in seconds */
  retentionPeriodSeconds: number;
  
  /** Maximum retention period in seconds */
  maxRetentionPeriodSeconds?: number;
  
  /** Minimum retention period in seconds */
  minRetentionPeriodSeconds?: number;
}

/**
 * Visibility timeout configuration
 */
export interface VisibilityTimeoutConfig {
  /** Visibility timeout in seconds */
  timeoutSeconds: number;
  
  /** Maximum visibility timeout in seconds */
  maxTimeoutSeconds?: number;
  
  /** Minimum visibility timeout in seconds */
  minTimeoutSeconds?: number;
}

/**
 * Dead letter queue configuration
 */
export interface DeadLetterQueueConfig {
  /** Dead letter queue enabled */
  enabled: boolean;
  
  /** Target queue ARN/name */
  targetQueue?: string;
  
  /** Maximum receive count before moving to DLQ */
  maxReceiveCount: number;
  
  /** Dead letter queue retention period */
  retentionPeriodSeconds?: number;
}

/**
 * Message delivery configuration
 */
export interface MessageDeliveryConfig {
  /** Delivery delay in seconds */
  deliveryDelaySeconds?: number;
  
  /** Maximum delivery delay in seconds */
  maxDeliveryDelaySeconds?: number;
  
  /** Receive message wait time in seconds */
  receiveMessageWaitTimeSeconds?: number;
  
  /** Delivery retry policy */
  retryPolicy?: MessageRetryPolicy;
  
  /** Acknowledgment deadline (Pub/Sub) */
  ackDeadlineSeconds?: number;
  
  /** Message ordering */
  messageOrdering?: MessageOrderingConfig;
}

/**
 * Message retry policy
 */
export interface MessageRetryPolicy {
  /** Minimum retry delay in seconds */
  minimumBackoffSeconds?: number;
  
  /** Maximum retry delay in seconds */
  maximumBackoffSeconds?: number;
  
  /** Maximum retry attempts */
  maxRetryAttempts?: number;
  
  /** Retry delay multiplier */
  retryDelayMultiplier?: number;
}

/**
 * Message ordering configuration
 */
export interface MessageOrderingConfig {
  /** Enable message ordering */
  enabled: boolean;
  
  /** Message group ID (for FIFO queues) */
  messageGroupId?: string;
  
  /** Message deduplication ID */
  messageDeduplicationId?: string;
}

/**
 * Queue access policy configuration
 */
export interface QueueAccessPolicyConfig {
  /** Policy document */
  policyDocument?: object;
  
  /** Allowed principals */
  allowedPrincipals?: string[];
  
  /** Allowed actions */
  allowedActions?: QueueAction[];
  
  /** Denied actions */
  deniedActions?: QueueAction[];
  
  /** IP address restrictions */
  ipRestrictions?: string[];
  
  /** Time-based restrictions */
  timeRestrictions?: TimeRestrictionConfig;
}

/**
 * Queue actions
 */
export enum QueueAction {
  SEND_MESSAGE = "send-message",
  RECEIVE_MESSAGE = "receive-message",
  DELETE_MESSAGE = "delete-message",
  CHANGE_MESSAGE_VISIBILITY = "change-message-visibility",
  GET_QUEUE_ATTRIBUTES = "get-queue-attributes",
  SET_QUEUE_ATTRIBUTES = "set-queue-attributes",
  PURGE_QUEUE = "purge-queue",
  LIST_QUEUES = "list-queues",
  PUBLISH = "publish",
  SUBSCRIBE = "subscribe",
  ACKNOWLEDGE = "acknowledge"
}

/**
 * Time restriction configuration
 */
export interface TimeRestrictionConfig {
  /** Start time (ISO 8601) */
  startTime?: string;
  
  /** End time (ISO 8601) */
  endTime?: string;
  
  /** Days of week (0-6, Sunday=0) */
  daysOfWeek?: number[];
  
  /** Hours of day (0-23) */
  hoursOfDay?: number[];
}

/**
 * Queue encryption configuration
 */
export interface QueueEncryptionConfig {
  /** Encryption enabled */
  enabled: boolean;
  
  /** Encryption type */
  encryptionType?: QueueEncryptionType;
  
  /** KMS key ID */
  kmsKeyId?: string;
  
  /** Key rotation enabled */
  keyRotationEnabled?: boolean;
  
  /** Data key reuse period in seconds */
  dataKeyReusePeriodSeconds?: number;
}

/**
 * Queue encryption types
 */
export enum QueueEncryptionType {
  /** AWS KMS */
  KMS = "kms",
  /** Azure Key Vault */
  KEY_VAULT = "key-vault",
  /** Google Cloud KMS */
  CLOUD_KMS = "cloud-kms",
  /** Service-managed encryption */
  SERVICE_MANAGED = "service-managed"
}

/**
 * Queue monitoring configuration
 */
export interface QueueMonitoringConfig {
  /** Monitoring enabled */
  enabled: boolean;
  
  /** CloudWatch/Azure Monitor/Cloud Monitoring enabled */
  metricsEnabled?: boolean;
  
  /** Logging enabled */
  loggingEnabled?: boolean;
  
  /** Log group name */
  logGroup?: string;
  
  /** Alarm configurations */
  alarms?: QueueAlarmConfig[];
  
  /** Notification configurations */
  notifications?: QueueNotificationConfig[];
}

/**
 * Queue alarm configuration
 */
export interface QueueAlarmConfig {
  /** Alarm name */
  name: string;
  
  /** Metric name */
  metricName: string;
  
  /** Comparison operator */
  comparisonOperator: ComparisonOperator;
  
  /** Threshold value */
  threshold: number;
  
  /** Evaluation periods */
  evaluationPeriods: number;
  
  /** Period in seconds */
  periodSeconds: number;
  
  /** Alarm actions */
  alarmActions?: string[];
}

/**
 * Comparison operators
 */
export enum ComparisonOperator {
  GREATER_THAN = "GreaterThanThreshold",
  GREATER_THAN_OR_EQUAL = "GreaterThanOrEqualToThreshold",
  LESS_THAN = "LessThanThreshold",
  LESS_THAN_OR_EQUAL = "LessThanOrEqualToThreshold"
}

/**
 * Queue notification configuration
 */
export interface QueueNotificationConfig {
  /** Notification type */
  type: QueueNotificationType;
  
  /** Target endpoint */
  endpoint: string;
  
  /** Event types to notify */
  eventTypes: QueueEventType[];
  
  /** Filter policy */
  filterPolicy?: object;
}

/**
 * Queue notification types
 */
export enum QueueNotificationType {
  EMAIL = "email",
  SMS = "sms",
  WEBHOOK = "webhook",
  SNS = "sns",
  EVENT_GRID = "event-grid",
  CLOUD_FUNCTIONS = "cloud-functions"
}

/**
 * Queue event types
 */
export enum QueueEventType {
  MESSAGE_SENT = "message-sent",
  MESSAGE_RECEIVED = "message-received",
  MESSAGE_DELETED = "message-deleted",
  QUEUE_CREATED = "queue-created",
  QUEUE_DELETED = "queue-deleted",
  DLQ_MESSAGE_MOVED = "dlq-message-moved"
}

/**
 * Subscription configuration (for Pub/Sub)
 */
export interface SubscriptionConfig {
  /** Subscription name */
  name: string;
  
  /** Topic name */
  topicName: string;
  
  /** Push configuration */
  pushConfig?: PushConfig;
  
  /** Pull configuration */
  pullConfig?: PullConfig;
  
  /** Acknowledgment deadline in seconds */
  ackDeadlineSeconds?: number;
  
  /** Retain acknowledged messages */
  retainAckedMessages?: boolean;
  
  /** Message retention duration in seconds */
  messageRetentionDurationSeconds?: number;
  
  /** Filter expression */
  filter?: string;
  
  /** Dead letter policy */
  deadLetterPolicy?: DeadLetterPolicyConfig;
  
  /** Retry policy */
  retryPolicy?: SubscriptionRetryPolicy;
}

/**
 * Push configuration
 */
export interface PushConfig {
  /** Push endpoint URL */
  pushEndpoint: string;
  
  /** Authentication configuration */
  authentication?: PushAuthConfig;
  
  /** Custom attributes */
  attributes?: Record<string, string>;
}

/**
 * Push authentication configuration
 */
export interface PushAuthConfig {
  /** Authentication type */
  type: PushAuthType;
  
  /** Service account email */
  serviceAccountEmail?: string;
  
  /** Audience */
  audience?: string;
}

/**
 * Push authentication types
 */
export enum PushAuthType {
  NONE = "none",
  OIDC_TOKEN = "oidc-token",
  OAUTH_TOKEN = "oauth-token"
}

/**
 * Pull configuration
 */
export interface PullConfig {
  /** Maximum outstanding messages */
  maxOutstandingMessages?: number;
  
  /** Maximum outstanding bytes */
  maxOutstandingBytes?: number;
  
  /** Flow control settings */
  flowControlSettings?: FlowControlSettings;
}

/**
 * Flow control settings
 */
export interface FlowControlSettings {
  /** Maximum outstanding messages */
  maxOutstandingMessages?: number;
  
  /** Maximum outstanding bytes */
  maxOutstandingBytes?: number;
  
  /** Limit exceeded behavior */
  limitExceededBehavior?: LimitExceededBehavior;
}

/**
 * Limit exceeded behavior
 */
export enum LimitExceededBehavior {
  BLOCK = "block",
  ERROR = "error",
  IGNORE = "ignore"
}

/**
 * Dead letter policy configuration
 */
export interface DeadLetterPolicyConfig {
  /** Dead letter topic */
  deadLetterTopic?: string;
  
  /** Maximum delivery attempts */
  maxDeliveryAttempts?: number;
}

/**
 * Subscription retry policy
 */
export interface SubscriptionRetryPolicy {
  /** Minimum backoff duration */
  minimumBackoffDuration?: string;
  
  /** Maximum backoff duration */
  maximumBackoffDuration?: string;
}

/**
 * Topic configuration
 */
export interface TopicConfig {
  /** Topic name */
  name: string;
  
  /** Message storage policy */
  messageStoragePolicy?: MessageStoragePolicyConfig;
  
  /** Schema settings */
  schemaSettings?: SchemaSettingsConfig;
  
  /** KMS key name */
  kmsKeyName?: string;
}

/**
 * Message storage policy configuration
 */
export interface MessageStoragePolicyConfig {
  /** Allowed persistence regions */
  allowedPersistenceRegions?: string[];
}

/**
 * Schema settings configuration
 */
export interface SchemaSettingsConfig {
  /** Schema name */
  schema?: string;
  
  /** Encoding type */
  encoding?: SchemaEncoding;
  
  /** First revision ID */
  firstRevisionId?: string;
  
  /** Last revision ID */
  lastRevisionId?: string;
}

/**
 * Schema encoding types
 */
export enum SchemaEncoding {
  JSON = "JSON",
  BINARY = "BINARY",
  AVRO = "AVRO",
  PROTOBUF = "PROTOBUF"
}

/**
 * FIFO configuration
 */
export interface FifoConfig {
  /** FIFO enabled */
  enabled: boolean;
  
  /** Content-based deduplication */
  contentBasedDeduplication?: boolean;
  
  /** Deduplication scope */
  deduplicationScope?: DeduplicationScope;
  
  /** FIFO throughput limit */
  fifoThroughputLimit?: FifoThroughputLimit;
}

/**
 * Deduplication scope
 */
export enum DeduplicationScope {
  MESSAGE_GROUP = "messageGroup",
  QUEUE = "queue"
}

/**
 * FIFO throughput limit
 */
export enum FifoThroughputLimit {
  PER_QUEUE = "perQueue",
  PER_MESSAGE_GROUP_ID = "perMessageGroupId"
}

/**
 * Batch configuration
 */
export interface BatchConfig {
  /** Batch size */
  batchSize?: number;
  
  /** Maximum batch size */
  maxBatchSize?: number;
  
  /** Batch timeout in seconds */
  batchTimeoutSeconds?: number;
  
  /** Maximum wait time in seconds */
  maxWaitTimeSeconds?: number;
}

/**
 * Queue output information
 */
export interface QueueOutput {
  /** Queue ARN/ID */
  queueArn: string;
  
  /** Queue name */
  queueName: string;
  
  /** Queue URL */
  queueUrl: string;
  
  /** Queue type */
  queueType: string;
  
  /** Creation time */
  creationTime: string;
  
  /** Last modified time */
  lastModifiedTime: string;
  
  /** Approximate number of messages */
  approximateNumberOfMessages: number;
  
  /** Approximate number of messages not visible */
  approximateNumberOfMessagesNotVisible: number;
  
  /** Queue attributes */
  attributes: Record<string, any>;
  
  /** Subscriptions (for topics) */
  subscriptions?: SubscriptionOutput[];
  
  /** Dead letter queue ARN */
  deadLetterQueueArn?: string;
  
  /** Encryption key ID */
  encryptionKeyId?: string;
}

/**
 * Subscription output information
 */
export interface SubscriptionOutput {
  /** Subscription name */
  name: string;
  
  /** Topic name */
  topicName: string;
  
  /** Subscription ARN/ID */
  subscriptionArn: string;
  
  /** Push endpoint */
  pushEndpoint?: string;
  
  /** Acknowledgment deadline */
  ackDeadlineSeconds: number;
  
  /** Message retention duration */
  messageRetentionDurationSeconds: number;
}

/**
 * Message configuration
 */
export interface MessageConfig {
  /** Message body */
  body: string;
  
  /** Message attributes */
  attributes?: Record<string, MessageAttribute>;
  
  /** Message group ID (FIFO) */
  messageGroupId?: string;
  
  /** Message deduplication ID */
  messageDeduplicationId?: string;
  
  /** Delay seconds */
  delaySeconds?: number;
}

/**
 * Message attribute
 */
export interface MessageAttribute {
  /** Attribute value */
  value: string;
  
  /** Data type */
  dataType: MessageAttributeDataType;
}

/**
 * Message attribute data types
 */
export enum MessageAttributeDataType {
  STRING = "String",
  NUMBER = "Number",
  BINARY = "Binary"
}

/**
 * Default queue configuration
 */
export const DEFAULT_QUEUE_CONFIG: Partial<QueueConfig> = {
  queueType: QueueType.STANDARD,
  messageRetention: {
    retentionPeriodSeconds: 1209600 // 14 days
  },
  visibilityTimeout: {
    timeoutSeconds: 30
  },
  messageDelivery: {
    deliveryDelaySeconds: 0,
    receiveMessageWaitTimeSeconds: 0
  },
  maxMessageSize: 262144, // 256 KB
  maxReceiveCount: 3,
  contentBasedDeduplication: false,
  encryption: {
    enabled: false,
    encryptionType: QueueEncryptionType.SERVICE_MANAGED
  },
  monitoring: {
    enabled: true,
    metricsEnabled: true,
    loggingEnabled: false
  }
};
