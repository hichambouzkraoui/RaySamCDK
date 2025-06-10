/**
 * Multi-Cloud CDK Library - Cache Configuration
 * 
 * This file defines the configuration interfaces and types
 * for caching services across cloud providers:
 * - AWS ElastiCache (Redis/Memcached)
 * - Azure Cache for Redis
 * - GCP Memorystore (Redis/Memcached)
 */

import { BaseResourceConfig } from "../core/types";

/**
 * Configuration for Cache Services (ElastiCache, Azure Cache for Redis, Memorystore)
 */
export interface CacheConfig extends BaseResourceConfig {
  /** Cache cluster name */
  clusterName: string;
  
  /** Cache engine */
  engine: CacheEngine;
  
  /** Engine version */
  engineVersion?: string;
  
  /** Node type/instance class */
  nodeType: CacheNodeType;
  
  /** Number of cache nodes */
  numCacheNodes?: number;
  
  /** Port number */
  port?: number;
  
  /** Parameter group configuration */
  parameterGroup?: CacheParameterGroupConfig;
  
  /** Subnet group configuration */
  subnetGroup?: CacheSubnetGroupConfig;
  
  /** Security group IDs */
  securityGroupIds?: string[];
  
  /** Subnet IDs */
  subnetIds?: string[];
  
  /** Availability zones */
  availabilityZones?: string[];
  
  /** Preferred availability zone */
  preferredAvailabilityZone?: string;
  
  /** Maintenance window */
  maintenanceWindow?: string;
  
  /** Snapshot configuration */
  snapshot?: CacheSnapshotConfig;
  
  /** Backup configuration */
  backup?: CacheBackupConfig;
  
  /** Replication configuration */
  replication?: CacheReplicationConfig;
  
  /** Clustering configuration */
  clustering?: CacheClusteringConfig;
  
  /** Encryption configuration */
  encryption?: CacheEncryptionConfig;
  
  /** Authentication configuration */
  authentication?: CacheAuthenticationConfig;
  
  /** Monitoring configuration */
  monitoring?: CacheMonitoringConfig;
  
  /** Notification configuration */
  notifications?: CacheNotificationConfig;
  
  /** Auto failover enabled */
  autoFailoverEnabled?: boolean;
  
  /** Multi-AZ enabled */
  multiAzEnabled?: boolean;
  
  /** Automatic backup enabled */
  automaticBackupEnabled?: boolean;
  
  /** Apply immediately */
  applyImmediately?: boolean;
  
  /** Auto minor version upgrade */
  autoMinorVersionUpgrade?: boolean;
  
  /** Log delivery configuration */
  logDelivery?: CacheLogDeliveryConfig[];
  
  /** Data tiering enabled */
  dataTieringEnabled?: boolean;
  
  /** Global datastore configuration */
  globalDatastore?: GlobalDatastoreConfig;
  
  /** User group IDs */
  userGroupIds?: string[];
  
  /** Final snapshot identifier */
  finalSnapshotIdentifier?: string;
}

/**
 * Cache engines
 */
export enum CacheEngine {
  REDIS = "redis",
  REDIS_6_2 = "redis-6.2",
  REDIS_6_0 = "redis-6.0",
  REDIS_5_0 = "redis-5.0",
  REDIS_4_0 = "redis-4.0",
  MEMCACHED = "memcached",
  MEMCACHED_1_6 = "memcached-1.6",
  MEMCACHED_1_5 = "memcached-1.5"
}

/**
 * Cache node types
 */
export enum CacheNodeType {
  // Burstable
  T3_MICRO = "cache.t3.micro",
  T3_SMALL = "cache.t3.small",
  T3_MEDIUM = "cache.t3.medium",
  T3_LARGE = "cache.t3.large",
  
  // General Purpose
  M5_LARGE = "cache.m5.large",
  M5_XLARGE = "cache.m5.xlarge",
  M5_2XLARGE = "cache.m5.2xlarge",
  M5_4XLARGE = "cache.m5.4xlarge",
  M5_12XLARGE = "cache.m5.12xlarge",
  M5_24XLARGE = "cache.m5.24xlarge",
  
  // Memory Optimized
  R5_LARGE = "cache.r5.large",
  R5_XLARGE = "cache.r5.xlarge",
  R5_2XLARGE = "cache.r5.2xlarge",
  R5_4XLARGE = "cache.r5.4xlarge",
  R5_12XLARGE = "cache.r5.12xlarge",
  R5_24XLARGE = "cache.r5.24xlarge",
  
  // Memory Optimized with NVMe SSD
  R6GD_XLARGE = "cache.r6gd.xlarge",
  R6GD_2XLARGE = "cache.r6gd.2xlarge",
  R6GD_4XLARGE = "cache.r6gd.4xlarge",
  R6GD_8XLARGE = "cache.r6gd.8xlarge",
  R6GD_12XLARGE = "cache.r6gd.12xlarge",
  R6GD_16XLARGE = "cache.r6gd.16xlarge",
  
  // Standard sizes (cross-cloud)
  BASIC = "basic",
  STANDARD = "standard",
  PREMIUM = "premium"
}

/**
 * Cache parameter group configuration
 */
export interface CacheParameterGroupConfig {
  /** Parameter group name */
  name?: string;
  
  /** Parameter group family */
  family: string;
  
  /** Description */
  description?: string;
  
  /** Parameters */
  parameters?: CacheParameter[];
}

/**
 * Cache parameter
 */
export interface CacheParameter {
  /** Parameter name */
  name: string;
  
  /** Parameter value */
  value: string;
}

/**
 * Cache subnet group configuration
 */
export interface CacheSubnetGroupConfig {
  /** Subnet group name */
  name?: string;
  
  /** Description */
  description?: string;
  
  /** Subnet IDs */
  subnetIds: string[];
}

/**
 * Cache snapshot configuration
 */
export interface CacheSnapshotConfig {
  /** Snapshot name */
  snapshotName?: string;
  
  /** Snapshot retention limit */
  snapshotRetentionLimit?: number;
  
  /** Snapshot window */
  snapshotWindow?: string;
  
  /** Final snapshot identifier */
  finalSnapshotIdentifier?: string;
}

/**
 * Cache backup configuration
 */
export interface CacheBackupConfig {
  /** Backup retention period in days */
  retentionPeriod: number;
  
  /** Backup window */
  backupWindow?: string;
  
  /** Automatic backup enabled */
  automaticBackupEnabled?: boolean;
  
  /** Point-in-time recovery enabled */
  pointInTimeRecoveryEnabled?: boolean;
}

/**
 * Cache replication configuration
 */
export interface CacheReplicationConfig {
  /** Replication group ID */
  replicationGroupId?: string;
  
  /** Description */
  description?: string;
  
  /** Number of cache clusters */
  numCacheClusters?: number;
  
  /** Number of node groups (shards) */
  numNodeGroups?: number;
  
  /** Replicas per node group */
  replicasPerNodeGroup?: number;
  
  /** Primary cluster ID */
  primaryClusterId?: string;
  
  /** Automatic failover enabled */
  automaticFailoverEnabled?: boolean;
  
  /** Multi-AZ enabled */
  multiAzEnabled?: boolean;
}

/**
 * Cache clustering configuration
 */
export interface CacheClusteringConfig {
  /** Cluster mode enabled */
  clusterModeEnabled: boolean;
  
  /** Number of shards */
  numShards?: number;
  
  /** Replicas per shard */
  replicasPerShard?: number;
  
  /** Shard configuration */
  shards?: CacheShardConfig[];
}

/**
 * Cache shard configuration
 */
export interface CacheShardConfig {
  /** Shard ID */
  shardId: string;
  
  /** Node group ID */
  nodeGroupId?: string;
  
  /** Primary availability zone */
  primaryAvailabilityZone?: string;
  
  /** Replica availability zones */
  replicaAvailabilityZones?: string[];
  
  /** Slots */
  slots?: string;
}

/**
 * Cache encryption configuration
 */
export interface CacheEncryptionConfig {
  /** Encryption at rest enabled */
  atRestEnabled: boolean;
  
  /** Encryption in transit enabled */
  inTransitEnabled: boolean;
  
  /** KMS key ID for encryption at rest */
  kmsKeyId?: string;
  
  /** Auth token for in-transit encryption */
  authToken?: string;
  
  /** Auth token update strategy */
  authTokenUpdateStrategy?: "SET" | "ROTATE" | "DELETE";
}

/**
 * Cache authentication configuration
 */
export interface CacheAuthenticationConfig {
  /** Authentication enabled */
  enabled: boolean;
  
  /** Auth token */
  authToken?: string;
  
  /** User group IDs */
  userGroupIds?: string[];
  
  /** Users */
  users?: CacheUser[];
  
  /** User groups */
  userGroups?: CacheUserGroup[];
}

/**
 * Cache user
 */
export interface CacheUser {
  /** User ID */
  userId: string;
  
  /** User name */
  userName: string;
  
  /** Engine */
  engine: string;
  
  /** Passwords */
  passwords?: string[];
  
  /** Access string */
  accessString: string;
  
  /** No password required */
  noPasswordRequired?: boolean;
}

/**
 * Cache user group
 */
export interface CacheUserGroup {
  /** User group ID */
  userGroupId: string;
  
  /** Engine */
  engine: string;
  
  /** User IDs */
  userIds?: string[];
}

/**
 * Cache monitoring configuration
 */
export interface CacheMonitoringConfig {
  /** Enhanced monitoring enabled */
  enabled: boolean;
  
  /** CloudWatch metrics enabled */
  cloudWatchMetricsEnabled?: boolean;
  
  /** Slow log enabled */
  slowLogEnabled?: boolean;
  
  /** Slow log threshold */
  slowLogThreshold?: number;
}

/**
 * Cache notification configuration
 */
export interface CacheNotificationConfig {
  /** SNS topic ARN */
  snsTopicArn: string;
  
  /** Notification events */
  events?: CacheNotificationEvent[];
}

/**
 * Cache notification events
 */
export enum CacheNotificationEvent {
  CACHE_CLUSTER_CREATED = "cache-cluster-created",
  CACHE_CLUSTER_DELETED = "cache-cluster-deleted",
  CACHE_CLUSTER_SCALING_COMPLETE = "cache-cluster-scaling-complete",
  CACHE_CLUSTER_SCALING_FAILED = "cache-cluster-scaling-failed",
  CACHE_NODE_REPLACE_STARTED = "cache-node-replace-started",
  CACHE_NODE_REPLACE_COMPLETE = "cache-node-replace-complete",
  CACHE_NODE_REPLACE_FAILED = "cache-node-replace-failed",
  REPLICATION_GROUP_CREATED = "replication-group-created",
  REPLICATION_GROUP_DELETED = "replication-group-deleted"
}

/**
 * Cache log delivery configuration
 */
export interface CacheLogDeliveryConfig {
  /** Destination type */
  destinationType: CacheLogDestinationType;
  
  /** Destination */
  destination: string;
  
  /** Log format */
  logFormat: CacheLogFormat;
  
  /** Log type */
  logType: CacheLogType;
  
  /** Enabled */
  enabled?: boolean;
}

/**
 * Cache log destination types
 */
export enum CacheLogDestinationType {
  CLOUDWATCH_LOGS = "cloudwatch-logs",
  KINESIS_FIREHOSE = "kinesis-firehose",
  S3 = "s3"
}

/**
 * Cache log formats
 */
export enum CacheLogFormat {
  TEXT = "text",
  JSON = "json"
}

/**
 * Cache log types
 */
export enum CacheLogType {
  SLOW_LOG = "slow-log",
  ENGINE_LOG = "engine-log"
}

/**
 * Global datastore configuration
 */
export interface GlobalDatastoreConfig {
  /** Global datastore ID */
  globalDatastoreId?: string;
  
  /** Description */
  description?: string;
  
  /** Engine version */
  engineVersion?: string;
  
  /** Cache parameter group name */
  cacheParameterGroupName?: string;
  
  /** Global node groups */
  globalNodeGroups?: GlobalNodeGroupConfig[];
}

/**
 * Global node group configuration
 */
export interface GlobalNodeGroupConfig {
  /** Global node group ID */
  globalNodeGroupId?: string;
  
  /** Slots */
  slots?: string;
  
  /** Regional configurations */
  regionalConfigurations?: RegionalConfiguration[];
}

/**
 * Regional configuration
 */
export interface RegionalConfiguration {
  /** Replication group ID */
  replicationGroupId: string;
  
  /** Replication group region */
  replicationGroupRegion: string;
  
  /** Resharding configuration */
  reshardingConfiguration?: ReshardingConfiguration[];
}

/**
 * Resharding configuration
 */
export interface ReshardingConfiguration {
  /** Node group ID */
  nodeGroupId?: string;
  
  /** Preferred availability zones */
  preferredAvailabilityZones?: string[];
}

/**
 * Cache output information
 */
export interface CacheOutput {
  /** Cache cluster ID */
  clusterId: string;
  
  /** Cache cluster name */
  clusterName: string;
  
  /** Cache engine */
  engine: string;
  
  /** Engine version */
  engineVersion: string;
  
  /** Node type */
  nodeType: string;
  
  /** Number of cache nodes */
  numCacheNodes: number;
  
  /** Cache cluster endpoint */
  endpoint?: string;
  
  /** Configuration endpoint */
  configurationEndpoint?: string;
  
  /** Redis endpoint */
  redisEndpoint?: string;
  
  /** Reader endpoint */
  readerEndpoint?: string;
  
  /** Port */
  port: number;
  
  /** Cache nodes */
  cacheNodes: CacheNodeOutput[];
  
  /** Cache cluster status */
  status: string;
  
  /** Availability zone */
  availabilityZone?: string;
  
  /** Preferred availability zone */
  preferredAvailabilityZone?: string;
  
  /** Maintenance window */
  maintenanceWindow?: string;
  
  /** Parameter group name */
  parameterGroupName?: string;
  
  /** Subnet group name */
  subnetGroupName?: string;
  
  /** Security groups */
  securityGroups: string[];
  
  /** Replication group ID */
  replicationGroupId?: string;
  
  /** Encryption at rest enabled */
  encryptionAtRestEnabled: boolean;
  
  /** Encryption in transit enabled */
  encryptionInTransitEnabled: boolean;
  
  /** Auth token enabled */
  authTokenEnabled: boolean;
  
  /** Cache cluster ARN */
  arn: string;
  
  /** Creation time */
  creationTime: string;
}

/**
 * Cache node output
 */
export interface CacheNodeOutput {
  /** Cache node ID */
  cacheNodeId: string;
  
  /** Cache node status */
  cacheNodeStatus: string;
  
  /** Cache node type */
  cacheNodeType: string;
  
  /** Endpoint */
  endpoint?: string;
  
  /** Port */
  port?: number;
  
  /** Availability zone */
  availabilityZone?: string;
  
  /** Creation time */
  cacheNodeCreateTime?: string;
  
  /** Parameter group status */
  parameterGroupStatus?: string;
}

/**
 * Default cache configuration
 */
export const DEFAULT_CACHE_CONFIG: Partial<CacheConfig> = {
  engine: CacheEngine.REDIS,
  nodeType: CacheNodeType.BASIC,
  numCacheNodes: 1,
  port: 6379,
  autoFailoverEnabled: false,
  multiAzEnabled: false,
  automaticBackupEnabled: true,
  applyImmediately: false,
  autoMinorVersionUpgrade: true,
  dataTieringEnabled: false,
  backup: {
    retentionPeriod: 5,
    automaticBackupEnabled: true,
    pointInTimeRecoveryEnabled: false
  },
  encryption: {
    atRestEnabled: true,
    inTransitEnabled: true
  },
  authentication: {
    enabled: false
  },
  monitoring: {
    enabled: true,
    cloudWatchMetricsEnabled: true,
    slowLogEnabled: false
  }
};
