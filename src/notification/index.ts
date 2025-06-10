/**
 * Multi-Cloud CDK Library - Notification Module
 * 
 * This file exports all notification-related classes and interfaces
 * for AWS SNS, Azure Service Bus/Event Grid, and GCP Cloud Pub/Sub.
 */

// Main notification class
export { Notification } from "./notification";

// Configuration interfaces and types
export {
  NotificationConfig,
  NotificationOutput,
  SubscriptionOutput,
  MessageConfig,
  NotificationSubscriptionConfig,
  MessageAttribute,
  NotificationType,
  MessageRetentionConfig,
  DeliveryPolicyConfig,
  HttpDeliveryPolicy,
  HealthyRetryPolicy,
  BackoffFunction,
  RequestPolicy,
  RetryPolicy,
  ThrottlePolicy,
  DeliveryStatusLogging,
  NotificationAccessPolicyConfig,
  NotificationAction,
  PolicyCondition,
  NotificationEncryptionConfig,
  NotificationEncryptionType,
  NotificationMonitoringConfig,
  NotificationAlarmConfig,
  ComparisonOperator,
  SubscriptionProtocol,
  MessageFilteringConfig,
  AttributeFilter,
  FilterOperator,
  ContentFilter,
  ContentFilterType,
  DeadLetterConfig,
  FifoConfig,
  EventGridConfig,
  EventSchema,
  InputMapping,
  AdvancedFilter,
  AdvancedFilterType,
  ServiceBusConfig,
  MessageAttributeDataType,
  MessageStructure,
  DEFAULT_NOTIFICATION_CONFIG
} from "./notification-config";

// Provider-specific implementations
export { AwsNotification } from "./providers/aws-notification";
export { AzureNotification } from "./providers/azure-notification";
export { GcpNotification } from "./providers/gcp-notification";
