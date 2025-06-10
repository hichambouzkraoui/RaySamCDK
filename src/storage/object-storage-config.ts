/**
 * Multi-Cloud CDK Library - Object Storage Configuration
 * 
 * This file defines the configuration interfaces and types
 * for object storage abstractions across cloud providers.
 */

import { BaseResourceConfig, StorageAccessTier } from "../core/types";

/**
 * Configuration for Object Storage (S3, Blob Storage, Cloud Storage)
 */
export interface ObjectStorageConfig extends BaseResourceConfig {
  /** Bucket/container name */
  bucketName: string;
  
  /** Access tier for the storage */
  accessTier?: StorageAccessTier;
  
  /** Versioning configuration */
  versioning?: VersioningConfig;
  
  /** Encryption configuration */
  encryption?: EncryptionConfig;
  
  /** Public access configuration */
  publicAccess?: PublicAccessConfig;
  
  /** Lifecycle rules */
  lifecycleRules?: LifecycleRule[];
  
  /** CORS configuration */
  cors?: CorsConfig;
  
  /** Website configuration */
  website?: WebsiteConfig;
  
  /** Notification configuration */
  notifications?: NotificationConfig;
  
  /** Replication configuration */
  replication?: ReplicationConfig;
}

/**
 * Versioning configuration
 */
export interface VersioningConfig {
  /** Enable versioning */
  enabled: boolean;
  
  /** MFA delete protection */
  mfaDelete?: boolean;
}

/**
 * Encryption configuration
 */
export interface EncryptionConfig {
  /** Encryption type */
  type: "none" | "aes256" | "kms" | "customer-managed";
  
  /** KMS key ID (for KMS encryption) */
  kmsKeyId?: string;
  
  /** Customer-provided encryption key */
  customerKey?: string;
}

/**
 * Public access configuration
 */
export interface PublicAccessConfig {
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
 * Lifecycle rule configuration
 */
export interface LifecycleRule {
  /** Rule ID */
  id: string;
  
  /** Rule status */
  status: "enabled" | "disabled";
  
  /** Object prefix filter */
  prefix?: string;
  
  /** Object tags filter */
  tags?: Record<string, string>;
  
  /** Transitions to different storage classes */
  transitions?: LifecycleTransition[];
  
  /** Expiration configuration */
  expiration?: LifecycleExpiration;
  
  /** Non-current version transitions */
  noncurrentVersionTransitions?: LifecycleTransition[];
  
  /** Non-current version expiration */
  noncurrentVersionExpiration?: LifecycleExpiration;
}

/**
 * Lifecycle transition
 */
export interface LifecycleTransition {
  /** Days after object creation */
  days: number;
  
  /** Target storage class */
  storageClass: StorageAccessTier;
}

/**
 * Lifecycle expiration
 */
export interface LifecycleExpiration {
  /** Days after object creation */
  days?: number;
  
  /** Specific date */
  date?: string;
  
  /** Delete expired object delete markers */
  expiredObjectDeleteMarker?: boolean;
}

/**
 * CORS configuration
 */
export interface CorsConfig {
  /** CORS rules */
  rules: CorsRule[];
}

/**
 * CORS rule
 */
export interface CorsRule {
  /** Allowed origins */
  allowedOrigins: string[];
  
  /** Allowed methods */
  allowedMethods: string[];
  
  /** Allowed headers */
  allowedHeaders?: string[];
  
  /** Exposed headers */
  exposedHeaders?: string[];
  
  /** Max age in seconds */
  maxAgeSeconds?: number;
}

/**
 * Website configuration
 */
export interface WebsiteConfig {
  /** Index document */
  indexDocument: string;
  
  /** Error document */
  errorDocument?: string;
  
  /** Redirect all requests to another host */
  redirectAllRequestsTo?: string;
  
  /** Routing rules */
  routingRules?: RoutingRule[];
}

/**
 * Routing rule for website
 */
export interface RoutingRule {
  /** Condition */
  condition?: {
    keyPrefixEquals?: string;
    httpErrorCodeReturnedEquals?: string;
  };
  
  /** Redirect */
  redirect: {
    hostName?: string;
    httpRedirectCode?: string;
    protocol?: "http" | "https";
    replaceKeyPrefixWith?: string;
    replaceKeyWith?: string;
  };
}

/**
 * Notification configuration
 */
export interface NotificationConfig {
  /** Lambda function notifications */
  lambdaConfigurations?: LambdaNotification[];
  
  /** Queue notifications */
  queueConfigurations?: QueueNotification[];
  
  /** Topic notifications */
  topicConfigurations?: TopicNotification[];
}

/**
 * Lambda notification
 */
export interface LambdaNotification {
  /** Lambda function ARN */
  lambdaFunctionArn: string;
  
  /** Events to trigger on */
  events: string[];
  
  /** Object key filter */
  filter?: NotificationFilter;
}

/**
 * Queue notification
 */
export interface QueueNotification {
  /** Queue ARN */
  queueArn: string;
  
  /** Events to trigger on */
  events: string[];
  
  /** Object key filter */
  filter?: NotificationFilter;
}

/**
 * Topic notification
 */
export interface TopicNotification {
  /** Topic ARN */
  topicArn: string;
  
  /** Events to trigger on */
  events: string[];
  
  /** Object key filter */
  filter?: NotificationFilter;
}

/**
 * Notification filter
 */
export interface NotificationFilter {
  /** Key prefix */
  prefix?: string;
  
  /** Key suffix */
  suffix?: string;
}

/**
 * Replication configuration
 */
export interface ReplicationConfig {
  /** IAM role ARN */
  roleArn: string;
  
  /** Replication rules */
  rules: ReplicationRule[];
}

/**
 * Replication rule
 */
export interface ReplicationRule {
  /** Rule ID */
  id: string;
  
  /** Rule status */
  status: "enabled" | "disabled";
  
  /** Object prefix filter */
  prefix?: string;
  
  /** Destination configuration */
  destination: {
    /** Destination bucket ARN */
    bucketArn: string;
    
    /** Storage class */
    storageClass?: StorageAccessTier;
    
    /** Encryption configuration */
    encryption?: EncryptionConfig;
  };
}

/**
 * Object storage output information
 */
export interface ObjectStorageOutput {
  /** Bucket/container ID */
  bucketId: string;
  
  /** Bucket/container name */
  bucketName: string;
  
  /** Bucket/container ARN/URI */
  arn: string;
  
  /** Domain name */
  domainName: string;
  
  /** Website endpoint (if website hosting enabled) */
  websiteEndpoint?: string;
  
  /** Regional domain name */
  regionalDomainName?: string;
  
  /** Bucket/container URL */
  url: string;
}

/**
 * Default object storage configuration
 */
export const DEFAULT_OBJECT_STORAGE_CONFIG: Partial<ObjectStorageConfig> = {
  accessTier: StorageAccessTier.HOT,
  versioning: {
    enabled: false
  },
  encryption: {
    type: "aes256"
  },
  publicAccess: {
    blockPublicAcls: true,
    ignorePublicAcls: true,
    blockPublicPolicy: true,
    restrictPublicBuckets: true
  }
};
