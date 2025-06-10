/**
 * Multi-Cloud CDK Library - Data Warehouse Configuration
 * 
 * This file defines the configuration interfaces and types
 * for data warehouse services across cloud providers:
 * - AWS Redshift
 * - Azure Synapse Analytics
 * - GCP BigQuery
 */

import { BaseResourceConfig } from "../core/types";

/**
 * Configuration for Data Warehouse Services (Redshift, Synapse Analytics, BigQuery)
 */
export interface DataWarehouseConfig extends BaseResourceConfig {
  /** Data warehouse cluster/dataset name */
  clusterName: string;
  
  /** Data warehouse type */
  warehouseType: DataWarehouseType;
  
  /** Node type/instance class */
  nodeType: DataWarehouseNodeType;
  
  /** Number of compute nodes */
  numberOfNodes?: number;
  
  /** Database name */
  databaseName?: string;
  
  /** Master username */
  masterUsername?: string;
  
  /** Master password */
  masterPassword?: string;
  
  /** Port number */
  port?: number;
  
  /** Parameter group configuration */
  parameterGroup?: DataWarehouseParameterGroupConfig;
  
  /** Subnet group configuration */
  subnetGroup?: DataWarehouseSubnetGroupConfig;
  
  /** Security group IDs */
  securityGroupIds?: string[];
  
  /** Subnet IDs */
  subnetIds?: string[];
  
  /** Availability zone */
  availabilityZone?: string;
  
  /** Preferred maintenance window */
  preferredMaintenanceWindow?: string;
  
  /** Automated snapshot retention period */
  automatedSnapshotRetentionPeriod?: number;
  
  /** Manual snapshot retention period */
  manualSnapshotRetentionPeriod?: number;
  
  /** Snapshot configuration */
  snapshot?: DataWarehouseSnapshotConfig;
  
  /** Backup configuration */
  backup?: DataWarehouseBackupConfig;
  
  /** Encryption configuration */
  encryption?: DataWarehouseEncryptionConfig;
  
  /** Logging configuration */
  logging?: DataWarehouseLoggingConfig;
  
  /** Monitoring configuration */
  monitoring?: DataWarehouseMonitoringConfig;
  
  /** Scaling configuration */
  scaling?: DataWarehouseScalingConfig;
  
  /** Workload management configuration */
  workloadManagement?: WorkloadManagementConfig;
  
  /** Data sharing configuration */
  dataSharing?: DataSharingConfig;
  
  /** Machine learning configuration */
  machineLearning?: MachineLearningConfig;
  
  /** Publicly accessible */
  publiclyAccessible?: boolean;
  
  /** Enhanced VPC routing */
  enhancedVpcRouting?: boolean;
  
  /** Elastic resize enabled */
  elasticResize?: boolean;
  
  /** Aqua configuration mode */
  aquaConfigurationStatus?: AquaConfigurationStatus;
  
  /** Default IAM role ARN */
  defaultIamRoleArn?: string;
  
  /** IAM roles */
  iamRoles?: string[];
  
  /** HSM configuration */
  hsmConfiguration?: HsmConfiguration;
  
  /** Maintenance track name */
  maintenanceTrackName?: string;
  
  /** Snapshot copy configuration */
  snapshotCopy?: SnapshotCopyConfig;
  
  /** Resize info */
  resizeInfo?: ResizeInfo;
  
  /** Deferred maintenance windows */
  deferredMaintenanceWindows?: DeferredMaintenanceWindow[];
  
  /** Expected next snapshot time */
  expectedNextSnapshotScheduleTime?: string;
  
  /** Next maintenance window start time */
  nextMaintenanceWindowStartTime?: string;
  
  /** Cluster revision number */
  clusterRevisionNumber?: string;
  
  /** Tags */
  clusterTags?: Record<string, string>;
}

/**
 * Data warehouse types
 */
export enum DataWarehouseType {
  // AWS Redshift
  REDSHIFT = "redshift",
  REDSHIFT_SERVERLESS = "redshift-serverless",
  
  // Azure Synapse Analytics
  SYNAPSE_SQL_POOL = "synapse-sql-pool",
  SYNAPSE_SPARK_POOL = "synapse-spark-pool",
  SYNAPSE_SERVERLESS = "synapse-serverless",
  
  // GCP BigQuery
  BIGQUERY = "bigquery",
  BIGQUERY_OMNI = "bigquery-omni"
}

/**
 * Data warehouse node types
 */
export enum DataWarehouseNodeType {
  // AWS Redshift
  DC2_LARGE = "dc2.large",
  DC2_8XLARGE = "dc2.8xlarge",
  DS2_XLARGE = "ds2.xlarge",
  DS2_8XLARGE = "ds2.8xlarge",
  RA3_XLPLUS = "ra3.xlplus",
  RA3_4XLARGE = "ra3.4xlarge",
  RA3_16XLARGE = "ra3.16xlarge",
  
  // Azure Synapse Analytics
  DW100C = "DW100c",
  DW200C = "DW200c",
  DW300C = "DW300c",
  DW400C = "DW400c",
  DW500C = "DW500c",
  DW1000C = "DW1000c",
  DW1500C = "DW1500c",
  DW2000C = "DW2000c",
  DW2500C = "DW2500c",
  DW3000C = "DW3000c",
  DW5000C = "DW5000c",
  DW6000C = "DW6000c",
  DW7500C = "DW7500c",
  DW10000C = "DW10000c",
  DW15000C = "DW15000c",
  DW30000C = "DW30000c",
  
  // GCP BigQuery (slot-based)
  SLOTS_100 = "slots-100",
  SLOTS_500 = "slots-500",
  SLOTS_1000 = "slots-1000",
  SLOTS_2000 = "slots-2000",
  SLOTS_5000 = "slots-5000",
  
  // Standard sizes (cross-cloud)
  SMALL = "small",
  MEDIUM = "medium",
  LARGE = "large",
  XLARGE = "xlarge",
  XXLARGE = "2xlarge"
}

/**
 * Data warehouse parameter group configuration
 */
export interface DataWarehouseParameterGroupConfig {
  /** Parameter group name */
  name?: string;
  
  /** Parameter group family */
  family: string;
  
  /** Description */
  description?: string;
  
  /** Parameters */
  parameters?: DataWarehouseParameter[];
}

/**
 * Data warehouse parameter
 */
export interface DataWarehouseParameter {
  /** Parameter name */
  name: string;
  
  /** Parameter value */
  value: string;
  
  /** Apply type */
  applyType?: "static" | "dynamic";
}

/**
 * Data warehouse subnet group configuration
 */
export interface DataWarehouseSubnetGroupConfig {
  /** Subnet group name */
  name?: string;
  
  /** Description */
  description?: string;
  
  /** Subnet IDs */
  subnetIds: string[];
}

/**
 * Data warehouse snapshot configuration
 */
export interface DataWarehouseSnapshotConfig {
  /** Snapshot identifier */
  snapshotIdentifier?: string;
  
  /** Snapshot cluster identifier */
  snapshotClusterIdentifier?: string;
  
  /** Owner account */
  ownerAccount?: string;
  
  /** Snapshot type */
  snapshotType?: "automated" | "manual";
  
  /** Snapshot retention period */
  retentionPeriod?: number;
}

/**
 * Data warehouse backup configuration
 */
export interface DataWarehouseBackupConfig {
  /** Backup retention period in days */
  retentionPeriod: number;
  
  /** Backup window */
  backupWindow?: string;
  
  /** Cross-region backup enabled */
  crossRegionBackupEnabled?: boolean;
  
  /** Backup destination region */
  backupDestinationRegion?: string;
  
  /** Backup encryption enabled */
  backupEncryptionEnabled?: boolean;
}

/**
 * Data warehouse encryption configuration
 */
export interface DataWarehouseEncryptionConfig {
  /** Encryption enabled */
  enabled: boolean;
  
  /** KMS key ID */
  kmsKeyId?: string;
  
  /** Encryption type */
  type?: "platform-managed" | "customer-managed";
}

/**
 * Data warehouse logging configuration
 */
export interface DataWarehouseLoggingConfig {
  /** Enable logging */
  enable: boolean;
  
  /** S3 bucket name */
  bucketName?: string;
  
  /** S3 key prefix */
  s3KeyPrefix?: string;
  
  /** Log types */
  logTypes?: DataWarehouseLogType[];
}

/**
 * Data warehouse log types
 */
export enum DataWarehouseLogType {
  CONNECTION = "connectionlog",
  USER = "userlog",
  USER_ACTIVITY = "useractivitylog"
}

/**
 * Data warehouse monitoring configuration
 */
export interface DataWarehouseMonitoringConfig {
  /** Enable monitoring */
  enabled: boolean;
  
  /** CloudWatch metrics enabled */
  cloudWatchMetricsEnabled?: boolean;
  
  /** Performance monitoring enabled */
  performanceMonitoringEnabled?: boolean;
  
  /** Query monitoring rules */
  queryMonitoringRules?: QueryMonitoringRule[];
}

/**
 * Query monitoring rule
 */
export interface QueryMonitoringRule {
  /** Rule name */
  ruleName: string;
  
  /** Predicate */
  predicate: string;
  
  /** Action */
  action: QueryMonitoringAction;
}

/**
 * Query monitoring actions
 */
export enum QueryMonitoringAction {
  LOG = "log",
  ABORT = "abort",
  HOP = "hop"
}

/**
 * Data warehouse scaling configuration
 */
export interface DataWarehouseScalingConfig {
  /** Auto scaling enabled */
  autoScalingEnabled: boolean;
  
  /** Min capacity */
  minCapacity?: number;
  
  /** Max capacity */
  maxCapacity?: number;
  
  /** Target utilization */
  targetUtilization?: number;
  
  /** Scale out cooldown */
  scaleOutCooldown?: number;
  
  /** Scale in cooldown */
  scaleInCooldown?: number;
}

/**
 * Workload management configuration
 */
export interface WorkloadManagementConfig {
  /** WLM configuration */
  wlmConfiguration?: WlmConfiguration;
  
  /** Concurrency scaling */
  concurrencyScaling?: ConcurrencyScalingConfig;
}

/**
 * WLM configuration
 */
export interface WlmConfiguration {
  /** Queue configurations */
  queueConfigurations: QueueConfiguration[];
}

/**
 * Queue configuration
 */
export interface QueueConfiguration {
  /** Queue name */
  queueName: string;
  
  /** Memory percent */
  memoryPercent: number;
  
  /** Max concurrent queries */
  maxConcurrentQueries: number;
  
  /** User groups */
  userGroups?: string[];
  
  /** Query groups */
  queryGroups?: string[];
}

/**
 * Concurrency scaling configuration
 */
export interface ConcurrencyScalingConfig {
  /** Max concurrency scaling clusters */
  maxConcurrencyScalingClusters: number;
}

/**
 * Data sharing configuration
 */
export interface DataSharingConfig {
  /** Producer shares */
  producerShares?: DataShare[];
  
  /** Consumer shares */
  consumerShares?: DataShare[];
}

/**
 * Data share
 */
export interface DataShare {
  /** Share name */
  shareName: string;
  
  /** Share ARN */
  shareArn?: string;
  
  /** Producer ARN */
  producerArn?: string;
  
  /** Consumer ARN */
  consumerArn?: string;
  
  /** Status */
  status?: DataShareStatus;
}

/**
 * Data share status
 */
export enum DataShareStatus {
  ACTIVE = "ACTIVE",
  PENDING_AUTHORIZATION = "PENDING_AUTHORIZATION",
  AUTHORIZED = "AUTHORIZED",
  DEAUTHORIZED = "DEAUTHORIZED",
  REJECTED = "REJECTED"
}

/**
 * Machine learning configuration
 */
export interface MachineLearningConfig {
  /** ML models */
  models?: MlModel[];
  
  /** Auto ML enabled */
  autoMlEnabled?: boolean;
}

/**
 * ML model
 */
export interface MlModel {
  /** Model name */
  modelName: string;
  
  /** Model type */
  modelType: MlModelType;
  
  /** Training data */
  trainingData?: string;
  
  /** Target column */
  targetColumn?: string;
}

/**
 * ML model types
 */
export enum MlModelType {
  REGRESSION = "regression",
  CLASSIFICATION = "classification",
  CLUSTERING = "clustering"
}

/**
 * Aqua configuration status
 */
export enum AquaConfigurationStatus {
  ENABLED = "enabled",
  DISABLED = "disabled",
  AUTO = "auto"
}

/**
 * HSM configuration
 */
export interface HsmConfiguration {
  /** HSM configuration identifier */
  hsmConfigurationIdentifier: string;
  
  /** HSM IP address */
  hsmIpAddress: string;
  
  /** HSM partition name */
  hsmPartitionName: string;
  
  /** HSM partition password */
  hsmPartitionPassword: string;
  
  /** HSM server public certificate */
  hsmServerPublicCertificate: string;
}

/**
 * Snapshot copy configuration
 */
export interface SnapshotCopyConfig {
  /** Destination region */
  destinationRegion: string;
  
  /** Retention period */
  retentionPeriod?: number;
  
  /** Snapshot copy grant name */
  snapshotCopyGrantName?: string;
}

/**
 * Resize info
 */
export interface ResizeInfo {
  /** Resize type */
  resizeType?: ResizeType;
  
  /** Allow version upgrade */
  allowVersionUpgrade?: boolean;
}

/**
 * Resize types
 */
export enum ResizeType {
  CLASSIC = "classic",
  ELASTIC = "elastic"
}

/**
 * Deferred maintenance window
 */
export interface DeferredMaintenanceWindow {
  /** Defer maintenance identifier */
  deferMaintenanceIdentifier?: string;
  
  /** Defer maintenance start time */
  deferMaintenanceStartTime?: string;
  
  /** Defer maintenance end time */
  deferMaintenanceEndTime?: string;
}

/**
 * Data warehouse output information
 */
export interface DataWarehouseOutput {
  /** Cluster identifier */
  clusterId: string;
  
  /** Cluster name */
  clusterName: string;
  
  /** Warehouse type */
  warehouseType: string;
  
  /** Node type */
  nodeType: string;
  
  /** Number of nodes */
  numberOfNodes: number;
  
  /** Database name */
  databaseName?: string;
  
  /** Master username */
  masterUsername?: string;
  
  /** Endpoint */
  endpoint?: string;
  
  /** Port */
  port?: number;
  
  /** Cluster status */
  clusterStatus: string;
  
  /** Cluster version */
  clusterVersion?: string;
  
  /** Availability zone */
  availabilityZone?: string;
  
  /** Publicly accessible */
  publiclyAccessible: boolean;
  
  /** Encrypted */
  encrypted: boolean;
  
  /** KMS key ID */
  kmsKeyId?: string;
  
  /** Enhanced VPC routing */
  enhancedVpcRouting: boolean;
  
  /** IAM roles */
  iamRoles: string[];
  
  /** Pending modifications */
  pendingModifications?: any;
  
  /** Cluster security groups */
  clusterSecurityGroups: string[];
  
  /** VPC security groups */
  vpcSecurityGroups: string[];
  
  /** Cluster subnet group name */
  clusterSubnetGroupName?: string;
  
  /** VPC ID */
  vpcId?: string;
  
  /** Preferred maintenance window */
  preferredMaintenanceWindow?: string;
  
  /** Pending modified values */
  pendingModifiedValues?: any;
  
  /** Cluster ARN */
  arn: string;
  
  /** Creation time */
  creationTime: string;
  
  /** Modification time */
  modifyTime?: string;
}

/**
 * Default data warehouse configuration
 */
export const DEFAULT_DATAWAREHOUSE_CONFIG: Partial<DataWarehouseConfig> = {
  warehouseType: DataWarehouseType.REDSHIFT,
  nodeType: DataWarehouseNodeType.SMALL,
  numberOfNodes: 1,
  port: 5439,
  publiclyAccessible: false,
  enhancedVpcRouting: false,
  elasticResize: true,
  aquaConfigurationStatus: AquaConfigurationStatus.AUTO,
  automatedSnapshotRetentionPeriod: 1,
  backup: {
    retentionPeriod: 7,
    crossRegionBackupEnabled: false,
    backupEncryptionEnabled: true
  },
  encryption: {
    enabled: true,
    type: "platform-managed"
  },
  logging: {
    enable: false
  },
  monitoring: {
    enabled: true,
    cloudWatchMetricsEnabled: true,
    performanceMonitoringEnabled: false
  },
  scaling: {
    autoScalingEnabled: false
  }
};
