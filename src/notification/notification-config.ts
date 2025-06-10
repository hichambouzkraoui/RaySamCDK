/**
 * Multi-Cloud CDK Library - Notification Configuration
 * 
 * This file contains configuration interfaces and types for notification services
 * across AWS SNS, Azure Service Bus/Event Grid, and GCP Cloud Pub/Sub.
 */

import { BaseResourceConfig } from "../core/types";

/**
 * Configuration for Notification Services (SNS, Service Bus/Event Grid, Cloud Pub/Sub)
 */
export interface NotificationConfig extends BaseResourceConfig {
  /** Topic/Service name */
  topicName: string;
  
  /** Topic description */
  description?: string;
  
  /** Notification type */
  notificationType: NotificationType;
  
  /** Display name for the topic */
  displayName?: string;
  
  /** Message retention configuration */
  messageRetention?: MessageRetentionConfig;
  
  /** Delivery policy configuration */
  deliveryPolicy?: DeliveryPolicyConfig;
  
  /** Access policy configuration */
  accessPolicy?: NotificationAccessPolicyConfig;
  
  /** Encryption configuration */
  encryption?: NotificationEncryptionConfig;
  
  /** Monitoring configuration */
  monitoring?: NotificationMonitoringConfig;
  
  /** Subscription configuration */
  subscriptions?: NotificationSubscriptionConfig[];
  
  /** Message filtering configuration */
  messageFiltering?: MessageFilteringConfig;
  
  /** Dead letter configuration */
  deadLetterConfig?: DeadLetterConfig;
  
  /** FIFO configuration (for supported services) */
  fifoConfig?: FifoConfig;
  
  /** Content-based deduplication */
  contentBasedDeduplication?: boolean;
  
  /** Maximum message size in bytes */
  maxMessageSize?: number;
  
  /** Topic ARN/ID (output) */
  topicArn?: string;
  
  /** Topic URL (output) */
  topicUrl?: string;
  
  /** Event Grid configuration (Azure specific) */
  eventGridConfig?: EventGridConfig;
  
  /** Service Bus configuration (Azure specific) */
  serviceBusConfig?: ServiceBusConfig;
}

/**
 * Notification types
 */
export enum NotificationType {
  TOPIC = "topic",
  EVENT_GRID = "event-grid",
  SERVICE_BUS = "service-bus",
  FIFO_TOPIC = "fifo-topic"
}

/**
 * Message retention configuration
 */
export interface MessageRetentionConfig {
  /** Message retention period in seconds */
  retentionPeriodSeconds: number;
  
  /** Message TTL in seconds */
  messageTtlSeconds?: number;
}

/**
 * Delivery policy configuration
 */
export interface DeliveryPolicyConfig {
  /** HTTP delivery policy */
  httpPolicy?: HttpDeliveryPolicy;
  
  /** Retry policy */
  retryPolicy?: RetryPolicy;
  
  /** Throttle policy */
  throttlePolicy?: ThrottlePolicy;
  
  /** Delivery status logging */
  deliveryStatusLogging?: DeliveryStatusLogging;
}

/**
 * HTTP delivery policy
 */
export interface HttpDeliveryPolicy {
  /** Default healthy retry policy */
  defaultHealthyRetryPolicy?: HealthyRetryPolicy;
  
  /** Disable subscription overrides */
  disableSubscriptionOverrides?: boolean;
  
  /** Request policy */
  requestPolicy?: RequestPolicy;
}

/**
 * Healthy retry policy
 */
export interface HealthyRetryPolicy {
  /** Minimum delay retry */
  minDelayTarget?: number;
  
  /** Maximum delay retry */
  maxDelayTarget?: number;
  
  /** Number of retries */
  numRetries?: number;
  
  /** Number of max delay retries */
  numMaxDelayRetries?: number;
  
  /** Number of min delay retries */
  numMinDelayRetries?: number;
  
  /** Number of no delay retries */
  numNoDelayRetries?: number;
  
  /** Backoff function */
  backoffFunction?: BackoffFunction;
}

/**
 * Backoff function types
 */
export enum BackoffFunction {
  LINEAR = "linear",
  ARITHMETIC = "arithmetic",
  GEOMETRIC = "geometric",
  EXPONENTIAL = "exponential"
}

/**
 * Request policy
 */
export interface RequestPolicy {
  /** Header content type */
  headerContentType?: string;
}

/**
 * Retry policy
 */
export interface RetryPolicy {
  /** Maximum retry attempts */
  maxRetryAttempts: number;
  
  /** Minimum backoff seconds */
  minimumBackoffSeconds: number;
  
  /** Maximum backoff seconds */
  maximumBackoffSeconds: number;
  
  /** Retry delay multiplier */
  retryDelayMultiplier: number;
}

/**
 * Throttle policy
 */
export interface ThrottlePolicy {
  /** Maximum receives per second */
  maxReceivesPerSecond?: number;
}

/**
 * Delivery status logging
 */
export interface DeliveryStatusLogging {
  /** Success sample rate */
  successSampleRate?: number;
  
  /** Failure sample rate */
  failureSampleRate?: number;
}

/**
 * Notification access policy configuration
 */
export interface NotificationAccessPolicyConfig {
  /** Policy document */
  policyDocument?: string;
  
  /** Allowed actions */
  allowedActions?: NotificationAction[];
  
  /** Allowed principals */
  allowedPrincipals?: string[];
  
  /** Allowed conditions */
  conditions?: PolicyCondition[];
}

/**
 * Notification actions
 */
export enum NotificationAction {
  PUBLISH = "publish",
  SUBSCRIBE = "subscribe",
  RECEIVE = "receive",
  DELETE = "delete",
  GET_ATTRIBUTES = "get-attributes",
  SET_ATTRIBUTES = "set-attributes"
}

/**
 * Policy condition
 */
export interface PolicyCondition {
  /** Condition type */
  type: string;
  
  /** Condition key */
  key: string;
  
  /** Condition values */
  values: string[];
}

/**
 * Notification encryption configuration
 */
export interface NotificationEncryptionConfig {
  /** Encryption enabled */
  enabled: boolean;
  
  /** Encryption type */
  encryptionType: NotificationEncryptionType;
  
  /** KMS key ID */
  kmsKeyId?: string;
  
  /** Customer managed key */
  customerManagedKey?: string;
}

/**
 * Notification encryption types
 */
export enum NotificationEncryptionType {
  SERVICE_MANAGED = "service-managed",
  CUSTOMER_MANAGED = "customer-managed",
  BRING_YOUR_OWN_KEY = "bring-your-own-key"
}

/**
 * Notification monitoring configuration
 */
export interface NotificationMonitoringConfig {
  /** Monitoring enabled */
  enabled: boolean;
  
  /** Metrics enabled */
  metricsEnabled?: boolean;
  
  /** Logging enabled */
  loggingEnabled?: boolean;
  
  /** Alarm configuration */
  alarms?: NotificationAlarmConfig[];
  
  /** Tracing enabled */
  tracingEnabled?: boolean;
}

/**
 * Notification alarm configuration
 */
export interface NotificationAlarmConfig {
  /** Alarm name */
  name: string;
  
  /** Metric name */
  metricName: string;
  
  /** Comparison operator */
  comparisonOperator: ComparisonOperator;
  
  /** Threshold */
  threshold: number;
  
  /** Evaluation periods */
  evaluationPeriods: number;
  
  /** Period in seconds */
  period: number;
  
  /** Statistic */
  statistic: string;
  
  /** Alarm actions */
  alarmActions?: string[];
}

/**
 * Comparison operators
 */
export enum ComparisonOperator {
  GREATER_THAN_THRESHOLD = "GreaterThanThreshold",
  GREATER_THAN_OR_EQUAL_TO_THRESHOLD = "GreaterThanOrEqualToThreshold",
  LESS_THAN_THRESHOLD = "LessThanThreshold",
  LESS_THAN_OR_EQUAL_TO_THRESHOLD = "LessThanOrEqualToThreshold"
}

/**
 * Notification subscription configuration
 */
export interface NotificationSubscriptionConfig {
  /** Subscription name */
  name: string;
  
  /** Protocol */
  protocol: SubscriptionProtocol;
  
  /** Endpoint */
  endpoint: string;
  
  /** Filter policy */
  filterPolicy?: object;
  
  /** Raw message delivery */
  rawMessageDelivery?: boolean;
  
  /** Delivery policy */
  deliveryPolicy?: DeliveryPolicyConfig;
  
  /** Confirmation timeout in minutes */
  confirmationTimeoutInMinutes?: number;
  
  /** Subscription attributes */
  attributes?: { [key: string]: string };
}

/**
 * Subscription protocols
 */
export enum SubscriptionProtocol {
  HTTP = "http",
  HTTPS = "https",
  EMAIL = "email",
  EMAIL_JSON = "email-json",
  SMS = "sms",
  SQS = "sqs",
  APPLICATION = "application",
  LAMBDA = "lambda",
  FIREHOSE = "firehose",
  WEBHOOK = "webhook",
  EVENT_HUB = "event-hub",
  SERVICE_BUS_QUEUE = "service-bus-queue",
  SERVICE_BUS_TOPIC = "service-bus-topic",
  STORAGE_QUEUE = "storage-queue",
  HYBRID_CONNECTION = "hybrid-connection",
  CLOUD_FUNCTION = "cloud-function",
  PUSH = "push",
  PULL = "pull"
}

/**
 * Message filtering configuration
 */
export interface MessageFilteringConfig {
  /** Filter enabled */
  enabled: boolean;
  
  /** Message attribute filters */
  attributeFilters?: AttributeFilter[];
  
  /** Content filters */
  contentFilters?: ContentFilter[];
}

/**
 * Attribute filter
 */
export interface AttributeFilter {
  /** Attribute name */
  name: string;
  
  /** Filter operator */
  operator: FilterOperator;
  
  /** Filter values */
  values: string[];
}

/**
 * Filter operators
 */
export enum FilterOperator {
  EQUALS = "equals",
  NOT_EQUALS = "not-equals",
  GREATER_THAN = "greater-than",
  LESS_THAN = "less-than",
  CONTAINS = "contains",
  NOT_CONTAINS = "not-contains",
  STARTS_WITH = "starts-with",
  ENDS_WITH = "ends-with"
}

/**
 * Content filter
 */
export interface ContentFilter {
  /** Filter expression */
  expression: string;
  
  /** Filter type */
  type: ContentFilterType;
}

/**
 * Content filter types
 */
export enum ContentFilterType {
  JSON_PATH = "json-path",
  REGEX = "regex",
  XPATH = "xpath"
}

/**
 * Dead letter configuration
 */
export interface DeadLetterConfig {
  /** Dead letter enabled */
  enabled: boolean;
  
  /** Target ARN/URL */
  targetArn?: string;
  
  /** Maximum receive count */
  maxReceiveCount?: number;
}

/**
 * FIFO configuration
 */
export interface FifoConfig {
  /** FIFO enabled */
  enabled: boolean;
  
  /** Content-based deduplication */
  contentBasedDeduplication?: boolean;
}

/**
 * Event Grid configuration (Azure specific)
 */
export interface EventGridConfig {
  /** Event schema */
  eventSchema?: EventSchema;
  
  /** Input mapping */
  inputMapping?: InputMapping;
  
  /** Advanced filters */
  advancedFilters?: AdvancedFilter[];
}

/**
 * Event schemas
 */
export enum EventSchema {
  EVENT_GRID_SCHEMA = "EventGridSchema",
  CLOUD_EVENT_SCHEMA_V1_0 = "CloudEventSchemaV1_0",
  CUSTOM_INPUT_SCHEMA = "CustomInputSchema"
}

/**
 * Input mapping
 */
export interface InputMapping {
  /** Default values */
  defaultValues?: { [key: string]: string };
  
  /** Properties */
  properties?: { [key: string]: string };
}

/**
 * Advanced filter
 */
export interface AdvancedFilter {
  /** Filter type */
  type: AdvancedFilterType;
  
  /** Key */
  key: string;
  
  /** Values */
  values?: any[];
  
  /** Value */
  value?: any;
}

/**
 * Advanced filter types
 */
export enum AdvancedFilterType {
  NUMBER_IN = "NumberIn",
  NUMBER_NOT_IN = "NumberNotIn",
  NUMBER_LESS_THAN = "NumberLessThan",
  NUMBER_GREATER_THAN = "NumberGreaterThan",
  NUMBER_LESS_THAN_OR_EQUALS = "NumberLessThanOrEquals",
  NUMBER_GREATER_THAN_OR_EQUALS = "NumberGreaterThanOrEquals",
  BOOL_EQUALS = "BoolEquals",
  STRING_IN = "StringIn",
  STRING_NOT_IN = "StringNotIn",
  STRING_BEGINS_WITH = "StringBeginsWith",
  STRING_ENDS_WITH = "StringEndsWith",
  STRING_CONTAINS = "StringContains"
}

/**
 * Service Bus configuration (Azure specific)
 */
export interface ServiceBusConfig {
  /** Requires duplicate detection */
  requiresDuplicateDetection?: boolean;
  
  /** Duplicate detection history time window */
  duplicateDetectionHistoryTimeWindow?: string;
  
  /** Enable batched operations */
  enableBatchedOperations?: boolean;
  
  /** Enable express */
  enableExpress?: boolean;
  
  /** Enable partitioning */
  enablePartitioning?: boolean;
  
  /** Max size in megabytes */
  maxSizeInMegabytes?: number;
  
  /** Support ordering */
  supportOrdering?: boolean;
}

/**
 * Notification output
 */
export interface NotificationOutput {
  /** Topic ARN/ID */
  topicArn: string;

  /** Topic URL */
  topicUrl?: string;

  /** Topic name */
  topicName: string;

  /** Subscription ARNs */
  subscriptionArns: string[];

  /** Topic attributes */
  attributes: { [key: string]: string };

  /** Number of subscriptions */
  subscriptionsConfirmed: number;

  /** Number of pending subscriptions */
  subscriptionsPending: number;

  /** Number of deleted subscriptions */
  subscriptionsDeleted: number;

  /** Effective delivery policy */
  effectiveDeliveryPolicy?: string;

  /** Display name */
  displayName?: string;

  /** Owner */
  owner?: string;

  /** Policy */
  policy?: string;

  /** KMS master key ID */
  kmsMasterKeyId?: string;

  /** FIFO topic */
  fifoTopic?: boolean;

  /** Content-based deduplication */
  contentBasedDeduplication?: boolean;
}

/**
 * Subscription output
 */
export interface SubscriptionOutput {
  /** Subscription ARN */
  subscriptionArn: string;

  /** Topic ARN */
  topicArn: string;

  /** Protocol */
  protocol: string;

  /** Endpoint */
  endpoint: string;

  /** Owner */
  owner?: string;

  /** Confirmation was authenticated */
  confirmationWasAuthenticated?: boolean;

  /** Delivery policy */
  deliveryPolicy?: string;

  /** Effective delivery policy */
  effectiveDeliveryPolicy?: string;

  /** Filter policy */
  filterPolicy?: string;

  /** Pending confirmation */
  pendingConfirmation?: boolean;

  /** Raw message delivery */
  rawMessageDelivery?: boolean;

  /** Redrive policy */
  redrivePolicy?: string;

  /** Subscription role ARN */
  subscriptionRoleArn?: string;
}

/**
 * Message configuration for publishing
 */
export interface MessageConfig {
  /** Message body */
  body: string;

  /** Subject (for email protocols) */
  subject?: string;

  /** Message attributes */
  attributes?: { [key: string]: MessageAttribute };

  /** Message group ID (for FIFO topics) */
  messageGroupId?: string;

  /** Message deduplication ID (for FIFO topics) */
  messageDeduplicationId?: string;

  /** Target ARN (for mobile push) */
  targetArn?: string;

  /** Phone number (for SMS) */
  phoneNumber?: string;

  /** Message structure */
  messageStructure?: MessageStructure;

  /** Custom payload per protocol */
  customPayload?: { [protocol: string]: string };
}

/**
 * Message attribute
 */
export interface MessageAttribute {
  /** Data type */
  dataType: MessageAttributeDataType;

  /** String value */
  stringValue?: string;

  /** Binary value */
  binaryValue?: string;
}

/**
 * Message attribute data types
 */
export enum MessageAttributeDataType {
  STRING = "String",
  NUMBER = "Number",
  BINARY = "Binary",
  STRING_ARRAY = "String.Array",
  NUMBER_ARRAY = "Number.Array",
  BINARY_ARRAY = "Binary.Array"
}

/**
 * Message structure
 */
export enum MessageStructure {
  JSON = "json",
  RAW = "raw"
}

/**
 * Default notification configuration
 */
export const DEFAULT_NOTIFICATION_CONFIG: Partial<NotificationConfig> = {
  notificationType: NotificationType.TOPIC,
  messageRetention: {
    retentionPeriodSeconds: 1209600 // 14 days
  },
  encryption: {
    enabled: true,
    encryptionType: NotificationEncryptionType.SERVICE_MANAGED
  },
  monitoring: {
    enabled: true,
    metricsEnabled: true,
    loggingEnabled: false
  },
  contentBasedDeduplication: false,
  maxMessageSize: 262144 // 256 KB
};
