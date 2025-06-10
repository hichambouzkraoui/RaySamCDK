/**
 * Multi-Cloud CDK Library - Archive Storage Configuration
 * 
 * This file defines the configuration interfaces and types
 * for archive storage services across cloud providers:
 * - AWS Glacier and Glacier Deep Archive
 * - Azure Archive Storage
 * - GCP Cloud Storage Nearline and Coldline
 */

import { BaseResourceConfig } from "../core/types";

/**
 * Configuration for Archive Storage Services (Glacier, Azure Archive, Cloud Storage Archive)
 */
export interface ArchiveStorageConfig extends BaseResourceConfig {
  /** Archive storage container/vault name */
  containerName: string;
  
  /** Archive storage type */
  archiveType: ArchiveStorageType;
  
  /** Storage class for the archive */
  storageClass: ArchiveStorageClass;
  
  /** Description of the archive storage */
  description?: string;
  
  /** Notification configuration */
  notifications?: ArchiveNotificationConfig;
  
  /** Access policy configuration */
  accessPolicy?: ArchiveAccessPolicyConfig;
  
  /** Encryption configuration */
  encryption?: ArchiveEncryptionConfig;
  
  /** Lifecycle management configuration */
  lifecycle?: ArchiveLifecycleConfig;
  
  /** Retrieval configuration */
  retrieval?: ArchiveRetrievalConfig;
  
  /** Inventory configuration */
  inventory?: ArchiveInventoryConfig;
  
  /** Compliance and legal hold configuration */
  compliance?: ArchiveComplianceConfig;
  
  /** Cross-region replication configuration */
  replication?: ArchiveReplicationConfig;
  
  /** Monitoring and logging configuration */
  monitoring?: ArchiveMonitoringConfig;
  
  /** Cost optimization configuration */
  costOptimization?: ArchiveCostOptimizationConfig;
  
  /** Data transfer configuration */
  dataTransfer?: ArchiveDataTransferConfig;
  
  /** Metadata configuration */
  metadata?: Record<string, string>;
  
  /** Archive storage tier (for multi-tier archives) */
  tier?: ArchiveStorageTier;
  
  /** Minimum storage duration in days */
  minimumStorageDuration?: number;
  
  /** Early deletion fee protection */
  earlyDeletionProtection?: boolean;
  
  /** Multi-part upload configuration */
  multipartUpload?: ArchiveMultipartConfig;
  
  /** Versioning configuration */
  versioning?: ArchiveVersioningConfig;
  
  /** Public access settings */
  publicAccess?: ArchivePublicAccessConfig;
}

/**
 * Archive storage types
 */
export enum ArchiveStorageType {
  // AWS Glacier
  GLACIER = "glacier",
  GLACIER_DEEP_ARCHIVE = "glacier-deep-archive",
  GLACIER_INSTANT_RETRIEVAL = "glacier-instant-retrieval",
  GLACIER_FLEXIBLE_RETRIEVAL = "glacier-flexible-retrieval",
  
  // Azure Archive Storage
  AZURE_ARCHIVE = "azure-archive",
  AZURE_COOL = "azure-cool",
  AZURE_HOT = "azure-hot",
  
  // GCP Cloud Storage Archive
  NEARLINE = "nearline",
  COLDLINE = "coldline",
  ARCHIVE = "archive"
}

/**
 * Archive storage classes
 */
export enum ArchiveStorageClass {
  // AWS S3 Glacier storage classes
  GLACIER = "GLACIER",
  DEEP_ARCHIVE = "DEEP_ARCHIVE",
  GLACIER_IR = "GLACIER_IR",
  
  // Azure Blob storage tiers
  ARCHIVE = "Archive",
  COOL = "Cool",
  HOT = "Hot",
  
  // GCP Cloud Storage classes
  NEARLINE = "NEARLINE",
  COLDLINE = "COLDLINE",
  ARCHIVE_GCP = "ARCHIVE",
  STANDARD = "STANDARD"
}

/**
 * Archive storage tiers
 */
export enum ArchiveStorageTier {
  INSTANT = "instant",
  STANDARD = "standard",
  BULK = "bulk",
  EXPEDITED = "expedited"
}

/**
 * Archive notification configuration
 */
export interface ArchiveNotificationConfig {
  /** Enable notifications */
  enabled: boolean;
  
  /** SNS topic ARN (AWS) or Event Grid topic (Azure) or Pub/Sub topic (GCP) */
  topicArn?: string;
  
  /** Events to notify on */
  events: ArchiveNotificationEvent[];
  
  /** Notification format */
  format?: ArchiveNotificationFormat;
  
  /** Filter configuration */
  filters?: ArchiveNotificationFilter[];
}

/**
 * Archive notification events
 */
export enum ArchiveNotificationEvent {
  ARCHIVE_INITIATED = "archive-initiated",
  ARCHIVE_COMPLETED = "archive-completed",
  RETRIEVAL_INITIATED = "retrieval-initiated",
  RETRIEVAL_COMPLETED = "retrieval-completed",
  INVENTORY_COMPLETED = "inventory-completed",
  VAULT_CREATED = "vault-created",
  VAULT_DELETED = "vault-deleted"
}

/**
 * Archive notification formats
 */
export enum ArchiveNotificationFormat {
  JSON = "JSON",
  CSV = "CSV"
}

/**
 * Archive notification filter
 */
export interface ArchiveNotificationFilter {
  /** Filter name */
  name: string;
  
  /** Filter value */
  value: string;
  
  /** Filter type */
  type: ArchiveNotificationFilterType;
}

/**
 * Archive notification filter types
 */
export enum ArchiveNotificationFilterType {
  PREFIX = "prefix",
  SUFFIX = "suffix",
  SIZE = "size",
  LAST_MODIFIED = "last-modified"
}

/**
 * Archive access policy configuration
 */
export interface ArchiveAccessPolicyConfig {
  /** Policy document */
  policyDocument: string;
  
  /** Policy type */
  policyType: ArchiveAccessPolicyType;
  
  /** Allow public read access */
  allowPublicRead?: boolean;
  
  /** Allow public write access */
  allowPublicWrite?: boolean;
  
  /** Cross-account access */
  crossAccountAccess?: ArchiveCrossAccountAccess[];
}

/**
 * Archive access policy types
 */
export enum ArchiveAccessPolicyType {
  VAULT_ACCESS_POLICY = "vault-access-policy",
  VAULT_LOCK_POLICY = "vault-lock-policy",
  BUCKET_POLICY = "bucket-policy",
  IAM_POLICY = "iam-policy"
}

/**
 * Cross-account access configuration
 */
export interface ArchiveCrossAccountAccess {
  /** Account ID */
  accountId: string;
  
  /** Permissions */
  permissions: string[];
  
  /** Conditions */
  conditions?: Record<string, any>;
}

/**
 * Archive encryption configuration
 */
export interface ArchiveEncryptionConfig {
  /** Encryption enabled */
  enabled: boolean;
  
  /** Encryption type */
  type: ArchiveEncryptionType;
  
  /** KMS key ID */
  kmsKeyId?: string;
  
  /** Customer-provided encryption key */
  customerKey?: string;
  
  /** Encryption algorithm */
  algorithm?: ArchiveEncryptionAlgorithm;
}

/**
 * Archive encryption types
 */
export enum ArchiveEncryptionType {
  SERVER_SIDE_ENCRYPTION = "server-side-encryption",
  CLIENT_SIDE_ENCRYPTION = "client-side-encryption",
  KMS_MANAGED = "kms-managed",
  CUSTOMER_MANAGED = "customer-managed"
}

/**
 * Archive encryption algorithms
 */
export enum ArchiveEncryptionAlgorithm {
  AES256 = "AES256",
  AWS_KMS = "aws:kms",
  AWS_KMS_DSSE = "aws:kms:dsse"
}

/**
 * Archive lifecycle configuration
 */
export interface ArchiveLifecycleConfig {
  /** Lifecycle rules */
  rules: ArchiveLifecycleRule[];
  
  /** Enable lifecycle management */
  enabled: boolean;
}

/**
 * Archive lifecycle rule
 */
export interface ArchiveLifecycleRule {
  /** Rule ID */
  id: string;
  
  /** Rule status */
  status: ArchiveLifecycleRuleStatus;
  
  /** Object filter */
  filter?: ArchiveLifecycleFilter;
  
  /** Transitions */
  transitions?: ArchiveLifecycleTransition[];
  
  /** Expiration */
  expiration?: ArchiveLifecycleExpiration;
  
  /** Abort incomplete multipart uploads */
  abortIncompleteMultipartUpload?: ArchiveLifecycleAbortMultipart;
}

/**
 * Archive lifecycle rule status
 */
export enum ArchiveLifecycleRuleStatus {
  ENABLED = "Enabled",
  DISABLED = "Disabled"
}

/**
 * Archive lifecycle filter
 */
export interface ArchiveLifecycleFilter {
  /** Prefix filter */
  prefix?: string;
  
  /** Tag filters */
  tags?: Record<string, string>;
  
  /** Object size filter */
  objectSizeGreaterThan?: number;
  
  /** Object size filter */
  objectSizeLessThan?: number;
}

/**
 * Archive lifecycle transition
 */
export interface ArchiveLifecycleTransition {
  /** Days after object creation */
  days?: number;
  
  /** Date */
  date?: string;
  
  /** Storage class to transition to */
  storageClass: ArchiveStorageClass;
}

/**
 * Archive lifecycle expiration
 */
export interface ArchiveLifecycleExpiration {
  /** Days after object creation */
  days?: number;
  
  /** Date */
  date?: string;
  
  /** Expired object delete marker */
  expiredObjectDeleteMarker?: boolean;
}

/**
 * Archive lifecycle abort multipart
 */
export interface ArchiveLifecycleAbortMultipart {
  /** Days after initiation */
  daysAfterInitiation: number;
}

/**
 * Archive retrieval configuration
 */
export interface ArchiveRetrievalConfig {
  /** Default retrieval tier */
  defaultTier: ArchiveRetrievalTier;
  
  /** Retrieval policy */
  retrievalPolicy?: ArchiveRetrievalPolicy;
  
  /** Data retrieval policy */
  dataRetrievalPolicy?: ArchiveDataRetrievalPolicy;
  
  /** Notification configuration for retrievals */
  notifications?: ArchiveRetrievalNotificationConfig;
}

/**
 * Archive retrieval tiers
 */
export enum ArchiveRetrievalTier {
  EXPEDITED = "Expedited",
  STANDARD = "Standard",
  BULK = "Bulk"
}

/**
 * Archive retrieval policy
 */
export interface ArchiveRetrievalPolicy {
  /** Policy document */
  policyDocument: string;
  
  /** Retrieval byte quota */
  retrievalByteQuota?: number;
  
  /** Free tier type */
  freeTierType?: ArchiveFreeTierType;
}

/**
 * Archive free tier types
 */
export enum ArchiveFreeTierType {
  FREE_TIER = "FreeTier",
  MAX = "Max"
}

/**
 * Archive data retrieval policy
 */
export interface ArchiveDataRetrievalPolicy {
  /** Bytes per hour */
  bytesPerHour?: number;
  
  /** Free tier activated */
  freeTierActivated?: boolean;
}

/**
 * Archive retrieval notification configuration
 */
export interface ArchiveRetrievalNotificationConfig {
  /** SNS topic for job notifications */
  snsTopicArn?: string;
  
  /** Completion notification */
  completionNotification?: boolean;
  
  /** Progress notification */
  progressNotification?: boolean;
}

/**
 * Archive inventory configuration
 */
export interface ArchiveInventoryConfig {
  /** Enable inventory */
  enabled: boolean;
  
  /** Inventory frequency */
  frequency: ArchiveInventoryFrequency;
  
  /** Inventory format */
  format: ArchiveInventoryFormat;
  
  /** Destination configuration */
  destination: ArchiveInventoryDestination;
  
  /** Optional fields */
  optionalFields?: ArchiveInventoryField[];
}

/**
 * Archive inventory frequency
 */
export enum ArchiveInventoryFrequency {
  DAILY = "Daily",
  WEEKLY = "Weekly"
}

/**
 * Archive inventory format
 */
export enum ArchiveInventoryFormat {
  CSV = "CSV",
  ORC = "ORC",
  PARQUET = "Parquet"
}

/**
 * Archive inventory destination
 */
export interface ArchiveInventoryDestination {
  /** Bucket name */
  bucketName: string;
  
  /** Prefix */
  prefix?: string;
  
  /** Encryption */
  encryption?: ArchiveEncryptionConfig;
}

/**
 * Archive inventory fields
 */
export enum ArchiveInventoryField {
  SIZE = "Size",
  LAST_MODIFIED_DATE = "LastModifiedDate",
  STORAGE_CLASS = "StorageClass",
  ETAG = "ETag",
  IS_MULTIPART_UPLOADED = "IsMultipartUploaded",
  REPLICATION_STATUS = "ReplicationStatus",
  ENCRYPTION_STATUS = "EncryptionStatus",
  OBJECT_LOCK_RETAIN_UNTIL_DATE = "ObjectLockRetainUntilDate",
  OBJECT_LOCK_MODE = "ObjectLockMode",
  OBJECT_LOCK_LEGAL_HOLD_STATUS = "ObjectLockLegalHoldStatus",
  INTELLIGENT_TIERING_ACCESS_TIER = "IntelligentTieringAccessTier",
  BUCKET_KEY_STATUS = "BucketKeyStatus"
}

/**
 * Archive compliance configuration
 */
export interface ArchiveComplianceConfig {
  /** Object lock configuration */
  objectLock?: ArchiveObjectLockConfig;
  
  /** Legal hold configuration */
  legalHold?: ArchiveLegalHoldConfig;
  
  /** Retention configuration */
  retention?: ArchiveRetentionConfig;
  
  /** Compliance mode */
  complianceMode?: ArchiveComplianceMode;
}

/**
 * Archive object lock configuration
 */
export interface ArchiveObjectLockConfig {
  /** Object lock enabled */
  enabled: boolean;
  
  /** Default retention */
  defaultRetention?: ArchiveDefaultRetention;
  
  /** Object lock mode */
  mode?: ArchiveObjectLockMode;
}

/**
 * Archive object lock modes
 */
export enum ArchiveObjectLockMode {
  GOVERNANCE = "GOVERNANCE",
  COMPLIANCE = "COMPLIANCE"
}

/**
 * Archive default retention
 */
export interface ArchiveDefaultRetention {
  /** Mode */
  mode: ArchiveObjectLockMode;
  
  /** Days */
  days?: number;
  
  /** Years */
  years?: number;
}

/**
 * Archive legal hold configuration
 */
export interface ArchiveLegalHoldConfig {
  /** Legal hold enabled */
  enabled: boolean;
  
  /** Legal hold status */
  status?: ArchiveLegalHoldStatus;
}

/**
 * Archive legal hold status
 */
export enum ArchiveLegalHoldStatus {
  ON = "ON",
  OFF = "OFF"
}

/**
 * Archive retention configuration
 */
export interface ArchiveRetentionConfig {
  /** Retention period in days */
  retentionPeriod: number;
  
  /** Retention mode */
  retentionMode: ArchiveRetentionMode;
  
  /** Retain until date */
  retainUntilDate?: string;
}

/**
 * Archive retention modes
 */
export enum ArchiveRetentionMode {
  GOVERNANCE = "GOVERNANCE",
  COMPLIANCE = "COMPLIANCE"
}

/**
 * Archive compliance modes
 */
export enum ArchiveComplianceMode {
  SEC_RULE_17A_4 = "SEC_RULE_17A_4",
  CFTC_RULE_1_31 = "CFTC_RULE_1_31",
  FINRA_RULE_4511 = "FINRA_RULE_4511",
  GDPR = "GDPR",
  HIPAA = "HIPAA"
}

/**
 * Archive replication configuration
 */
export interface ArchiveReplicationConfig {
  /** Replication enabled */
  enabled: boolean;
  
  /** Destination region */
  destinationRegion: string;
  
  /** Destination bucket/vault */
  destinationContainer?: string;
  
  /** Replication rules */
  rules?: ArchiveReplicationRule[];
  
  /** Cross-region replication */
  crossRegionReplication?: boolean;
}

/**
 * Archive replication rule
 */
export interface ArchiveReplicationRule {
  /** Rule ID */
  id: string;
  
  /** Rule status */
  status: ArchiveLifecycleRuleStatus;
  
  /** Priority */
  priority?: number;
  
  /** Filter */
  filter?: ArchiveLifecycleFilter;
  
  /** Destination */
  destination: ArchiveReplicationDestination;
}

/**
 * Archive replication destination
 */
export interface ArchiveReplicationDestination {
  /** Bucket/vault name */
  containerName: string;
  
  /** Storage class */
  storageClass?: ArchiveStorageClass;
  
  /** Encryption configuration */
  encryption?: ArchiveEncryptionConfig;
  
  /** Access control translation */
  accessControlTranslation?: ArchiveAccessControlTranslation;
}

/**
 * Archive access control translation
 */
export interface ArchiveAccessControlTranslation {
  /** Owner */
  owner: string;
}

/**
 * Archive monitoring configuration
 */
export interface ArchiveMonitoringConfig {
  /** Enable monitoring */
  enabled: boolean;
  
  /** CloudWatch metrics enabled */
  cloudWatchMetricsEnabled?: boolean;
  
  /** Logging configuration */
  logging?: ArchiveLoggingConfig;
  
  /** Alerting configuration */
  alerting?: ArchiveAlertingConfig;
}

/**
 * Archive logging configuration
 */
export interface ArchiveLoggingConfig {
  /** Enable access logging */
  accessLogging?: boolean;
  
  /** Log bucket */
  logBucket?: string;
  
  /** Log prefix */
  logPrefix?: string;
  
  /** Log format */
  logFormat?: ArchiveLogFormat;
}

/**
 * Archive log formats
 */
export enum ArchiveLogFormat {
  APACHE_COMMON = "apache-common",
  APACHE_COMBINED = "apache-combined",
  W3C_EXTENDED = "w3c-extended"
}

/**
 * Archive alerting configuration
 */
export interface ArchiveAlertingConfig {
  /** Alert rules */
  rules: ArchiveAlertRule[];
}

/**
 * Archive alert rule
 */
export interface ArchiveAlertRule {
  /** Rule name */
  name: string;
  
  /** Metric name */
  metricName: string;
  
  /** Threshold */
  threshold: number;
  
  /** Comparison operator */
  comparisonOperator: ArchiveAlertComparisonOperator;
  
  /** Evaluation periods */
  evaluationPeriods: number;
  
  /** Actions */
  actions: string[];
}

/**
 * Archive alert comparison operators
 */
export enum ArchiveAlertComparisonOperator {
  GREATER_THAN = "GreaterThanThreshold",
  GREATER_THAN_OR_EQUAL = "GreaterThanOrEqualToThreshold",
  LESS_THAN = "LessThanThreshold",
  LESS_THAN_OR_EQUAL = "LessThanOrEqualToThreshold"
}

/**
 * Archive cost optimization configuration
 */
export interface ArchiveCostOptimizationConfig {
  /** Intelligent tiering enabled */
  intelligentTiering?: boolean;
  
  /** Storage class analysis */
  storageClassAnalysis?: ArchiveStorageClassAnalysis;
  
  /** Cost allocation tags */
  costAllocationTags?: Record<string, string>;
  
  /** Requester pays */
  requesterPays?: boolean;
}

/**
 * Archive storage class analysis
 */
export interface ArchiveStorageClassAnalysis {
  /** Analysis enabled */
  enabled: boolean;
  
  /** Export destination */
  exportDestination?: ArchiveAnalysisExportDestination;
  
  /** Filter */
  filter?: ArchiveLifecycleFilter;
}

/**
 * Archive analysis export destination
 */
export interface ArchiveAnalysisExportDestination {
  /** Bucket name */
  bucketName: string;
  
  /** Prefix */
  prefix?: string;
  
  /** Format */
  format: ArchiveInventoryFormat;
}

/**
 * Archive data transfer configuration
 */
export interface ArchiveDataTransferConfig {
  /** Transfer acceleration enabled */
  transferAcceleration?: boolean;
  
  /** Cross-region transfer optimization */
  crossRegionOptimization?: boolean;
  
  /** Bandwidth throttling */
  bandwidthThrottling?: ArchiveBandwidthThrottling;
  
  /** Transfer encryption */
  transferEncryption?: boolean;
}

/**
 * Archive bandwidth throttling
 */
export interface ArchiveBandwidthThrottling {
  /** Max bandwidth in Mbps */
  maxBandwidthMbps?: number;
  
  /** Throttling schedule */
  schedule?: ArchiveThrottlingSchedule[];
}

/**
 * Archive throttling schedule
 */
export interface ArchiveThrottlingSchedule {
  /** Start time */
  startTime: string;
  
  /** End time */
  endTime: string;
  
  /** Bandwidth limit in Mbps */
  bandwidthLimitMbps: number;
  
  /** Days of week */
  daysOfWeek?: number[];
}

/**
 * Archive multipart upload configuration
 */
export interface ArchiveMultipartConfig {
  /** Multipart threshold in bytes */
  multipartThreshold?: number;
  
  /** Multipart chunk size in bytes */
  multipartChunksize?: number;
  
  /** Max concurrency */
  maxConcurrency?: number;
  
  /** Use threads */
  useThreads?: boolean;
}

/**
 * Archive versioning configuration
 */
export interface ArchiveVersioningConfig {
  /** Versioning enabled */
  enabled: boolean;
  
  /** MFA delete */
  mfaDelete?: boolean;
  
  /** Version expiration */
  versionExpiration?: ArchiveVersionExpiration;
}

/**
 * Archive version expiration
 */
export interface ArchiveVersionExpiration {
  /** Noncurrent version expiration days */
  noncurrentVersionExpirationDays?: number;
  
  /** Noncurrent version transition days */
  noncurrentVersionTransitionDays?: number;
  
  /** Noncurrent version storage class */
  noncurrentVersionStorageClass?: ArchiveStorageClass;
}

/**
 * Archive public access configuration
 */
export interface ArchivePublicAccessConfig {
  /** Block public ACLs */
  blockPublicAcls?: boolean;
  
  /** Ignore public ACLs */
  ignorePublicAcls?: boolean;
  
  /** Block public policy */
  blockPublicPolicy?: boolean;
  
  /** Restrict public buckets */
  restrictPublicBuckets?: boolean;
}

/**
 * Archive storage output information
 */
export interface ArchiveStorageOutput {
  /** Container/vault ID */
  containerId: string;
  
  /** Container/vault name */
  containerName: string;
  
  /** Archive type */
  archiveType: string;
  
  /** Storage class */
  storageClass: string;
  
  /** Region */
  region: string;
  
  /** Endpoint URL */
  endpoint?: string;
  
  /** ARN */
  arn: string;
  
  /** Creation time */
  creationTime: string;
  
  /** Size in bytes */
  sizeBytes?: number;
  
  /** Number of archives */
  numberOfArchives?: number;
  
  /** Last inventory date */
  lastInventoryDate?: string;
  
  /** Encryption status */
  encrypted: boolean;
  
  /** Versioning status */
  versioningEnabled: boolean;
  
  /** Public access blocked */
  publicAccessBlocked: boolean;
}

/**
 * Archive job configuration
 */
export interface ArchiveJobConfig {
  /** Job type */
  jobType: ArchiveJobType;

  /** Archive ID */
  archiveId?: string;

  /** Retrieval tier */
  tier?: ArchiveRetrievalTier;

  /** SNS topic for notifications */
  snsTopicArn?: string;

  /** Job description */
  description?: string;

  /** Retrieval byte range */
  retrievalByteRange?: string;

  /** Output location */
  outputLocation?: ArchiveJobOutputLocation;
}

/**
 * Archive job types
 */
export enum ArchiveJobType {
  ARCHIVE_RETRIEVAL = "archive-retrieval",
  INVENTORY_RETRIEVAL = "inventory-retrieval",
  SELECT = "select"
}

/**
 * Archive job output location
 */
export interface ArchiveJobOutputLocation {
  /** S3 bucket name */
  s3BucketName?: string;

  /** S3 key prefix */
  s3KeyPrefix?: string;

  /** Encryption */
  encryption?: ArchiveEncryptionConfig;

  /** Canned ACL */
  cannedAcl?: string;

  /** Access control list */
  accessControlList?: ArchiveAccessControlGrant[];

  /** Tagging */
  tagging?: Record<string, string>;

  /** User metadata */
  userMetadata?: Record<string, string>;

  /** Storage class */
  storageClass?: string;
}

/**
 * Archive access control grant
 */
export interface ArchiveAccessControlGrant {
  /** Grantee */
  grantee: ArchiveAccessControlGrantee;

  /** Permission */
  permission: ArchiveAccessControlPermission;
}

/**
 * Archive access control grantee
 */
export interface ArchiveAccessControlGrantee {
  /** Type */
  type: ArchiveAccessControlGranteeType;

  /** ID */
  id?: string;

  /** Display name */
  displayName?: string;

  /** Email address */
  emailAddress?: string;

  /** URI */
  uri?: string;
}

/**
 * Archive access control grantee types
 */
export enum ArchiveAccessControlGranteeType {
  CANONICAL_USER = "CanonicalUser",
  AMAZON_CUSTOMER_BY_EMAIL = "AmazonCustomerByEmail",
  GROUP = "Group"
}

/**
 * Archive access control permissions
 */
export enum ArchiveAccessControlPermission {
  FULL_CONTROL = "FULL_CONTROL",
  READ = "READ",
  READ_ACP = "READ_ACP",
  WRITE = "WRITE",
  WRITE_ACP = "WRITE_ACP"
}

/**
 * Default archive storage configuration
 */
export const DEFAULT_ARCHIVE_STORAGE_CONFIG: Partial<ArchiveStorageConfig> = {
  archiveType: ArchiveStorageType.GLACIER,
  storageClass: ArchiveStorageClass.GLACIER,
  minimumStorageDuration: 90,
  earlyDeletionProtection: true,
  encryption: {
    enabled: true,
    type: ArchiveEncryptionType.SERVER_SIDE_ENCRYPTION,
    algorithm: ArchiveEncryptionAlgorithm.AES256
  },
  retrieval: {
    defaultTier: ArchiveRetrievalTier.STANDARD
  },
  monitoring: {
    enabled: true,
    cloudWatchMetricsEnabled: true
  },
  versioning: {
    enabled: false
  },
  publicAccess: {
    blockPublicAcls: true,
    ignorePublicAcls: true,
    blockPublicPolicy: true,
    restrictPublicBuckets: true
  }
};
