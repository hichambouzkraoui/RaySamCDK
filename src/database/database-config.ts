/**
 * Multi-Cloud CDK Library - Database Configuration
 * 
 * This file defines the configuration interfaces and types
 * for database abstractions across cloud providers.
 */

import { BaseResourceConfig } from "../core/types";

/**
 * Configuration for Relational Databases (RDS, Azure SQL Database, Cloud SQL)
 */
export interface DatabaseConfig extends BaseResourceConfig {
  /** Database instance name */
  instanceName: string;
  
  /** Database engine */
  engine: DatabaseEngine;
  
  /** Engine version */
  engineVersion?: string;
  
  /** Instance class/size */
  instanceClass: DatabaseInstanceClass;
  
  /** Allocated storage in GB */
  allocatedStorageGb: number;
  
  /** Maximum allocated storage in GB (for auto-scaling) */
  maxAllocatedStorageGb?: number;
  
  /** Storage type */
  storageType?: DatabaseStorageType;
  
  /** Storage IOPS (for provisioned IOPS storage) */
  iops?: number;
  
  /** Storage throughput in MB/s */
  storageThroughput?: number;
  
  /** Database name */
  databaseName?: string;
  
  /** Master username */
  masterUsername: string;
  
  /** Master password */
  masterPassword?: string;
  
  /** Manage master user password with secrets manager */
  manageMasterUserPassword?: boolean;
  
  /** VPC security group IDs */
  vpcSecurityGroupIds?: string[];
  
  /** DB subnet group name */
  dbSubnetGroupName?: string;
  
  /** Subnet IDs for database */
  subnetIds?: string[];
  
  /** Availability zone */
  availabilityZone?: string;
  
  /** Multi-AZ deployment */
  multiAz?: boolean;
  
  /** Publicly accessible */
  publiclyAccessible?: boolean;
  
  /** Backup configuration */
  backup?: DatabaseBackupConfig;
  
  /** Maintenance window */
  maintenanceWindow?: string;
  
  /** Backup window */
  backupWindow?: string;
  
  /** Monitoring configuration */
  monitoring?: DatabaseMonitoringConfig;
  
  /** Performance insights */
  performanceInsights?: PerformanceInsightsConfig;
  
  /** Encryption configuration */
  encryption?: DatabaseEncryptionConfig;
  
  /** Parameter group configuration */
  parameterGroup?: ParameterGroupConfig;
  
  /** Option group configuration */
  optionGroup?: OptionGroupConfig;
  
  /** Read replicas */
  readReplicas?: ReadReplicaConfig[];
  
  /** Auto minor version upgrade */
  autoMinorVersionUpgrade?: boolean;
  
  /** Deletion protection */
  deletionProtection?: boolean;
  
  /** Skip final snapshot */
  skipFinalSnapshot?: boolean;
  
  /** Final snapshot identifier */
  finalSnapshotIdentifier?: string;
  
  /** Copy tags to snapshot */
  copyTagsToSnapshot?: boolean;
  
  /** Restore from snapshot */
  snapshotIdentifier?: string;
  
  /** Restore from point in time */
  restoreToPointInTime?: RestoreToPointInTimeConfig;
}

/**
 * Database engines
 */
export enum DatabaseEngine {
  // MySQL
  MYSQL = "mysql",
  MYSQL_8_0 = "mysql-8.0",
  MYSQL_5_7 = "mysql-5.7",
  
  // PostgreSQL
  POSTGRES = "postgres",
  POSTGRES_15 = "postgres-15",
  POSTGRES_14 = "postgres-14",
  POSTGRES_13 = "postgres-13",
  
  // SQL Server
  SQLSERVER = "sqlserver",
  SQLSERVER_EX = "sqlserver-ex",
  SQLSERVER_WEB = "sqlserver-web",
  SQLSERVER_SE = "sqlserver-se",
  SQLSERVER_EE = "sqlserver-ee",
  
  // Oracle
  ORACLE = "oracle",
  ORACLE_EE = "oracle-ee",
  ORACLE_SE2 = "oracle-se2",
  
  // MariaDB
  MARIADB = "mariadb",
  
  // Aurora
  AURORA_MYSQL = "aurora-mysql",
  AURORA_POSTGRESQL = "aurora-postgresql"
}

/**
 * Database instance classes
 */
export enum DatabaseInstanceClass {
  // Burstable
  T3_MICRO = "t3.micro",
  T3_SMALL = "t3.small",
  T3_MEDIUM = "t3.medium",
  T3_LARGE = "t3.large",
  
  // General Purpose
  M5_LARGE = "m5.large",
  M5_XLARGE = "m5.xlarge",
  M5_2XLARGE = "m5.2xlarge",
  M5_4XLARGE = "m5.4xlarge",
  
  // Memory Optimized
  R5_LARGE = "r5.large",
  R5_XLARGE = "r5.xlarge",
  R5_2XLARGE = "r5.2xlarge",
  R5_4XLARGE = "r5.4xlarge",
  
  // Standard sizes (cross-cloud)
  SMALL = "small",
  MEDIUM = "medium",
  LARGE = "large",
  XLARGE = "xlarge"
}

/**
 * Database storage types
 */
export enum DatabaseStorageType {
  STANDARD = "standard",
  GP2 = "gp2",
  GP3 = "gp3",
  IO1 = "io1",
  IO2 = "io2",
  PREMIUM_SSD = "premium-ssd",
  STANDARD_SSD = "standard-ssd"
}

/**
 * Database backup configuration
 */
export interface DatabaseBackupConfig {
  /** Backup retention period in days */
  retentionPeriod: number;
  
  /** Backup window */
  backupWindow?: string;
  
  /** Copy tags to snapshots */
  copyTagsToSnapshots?: boolean;
  
  /** Delete automated backups */
  deleteAutomatedBackups?: boolean;
  
  /** Point-in-time recovery enabled */
  pointInTimeRecoveryEnabled?: boolean;
}

/**
 * Database monitoring configuration
 */
export interface DatabaseMonitoringConfig {
  /** Enable enhanced monitoring */
  enabled: boolean;
  
  /** Monitoring interval in seconds */
  monitoringInterval?: number;
  
  /** Monitoring role ARN */
  monitoringRoleArn?: string;
  
  /** Enable CloudWatch logs exports */
  enabledCloudwatchLogsExports?: string[];
}

/**
 * Performance Insights configuration
 */
export interface PerformanceInsightsConfig {
  /** Enable Performance Insights */
  enabled: boolean;
  
  /** KMS key ID for encryption */
  kmsKeyId?: string;
  
  /** Retention period in days */
  retentionPeriod?: number;
}

/**
 * Database encryption configuration
 */
export interface DatabaseEncryptionConfig {
  /** Enable encryption at rest */
  enabled: boolean;
  
  /** KMS key ID */
  kmsKeyId?: string;
  
  /** Encryption type */
  type?: "platform-managed" | "customer-managed";
}

/**
 * Parameter group configuration
 */
export interface ParameterGroupConfig {
  /** Parameter group name */
  name?: string;
  
  /** Parameter group family */
  family: string;
  
  /** Description */
  description?: string;
  
  /** Parameters */
  parameters?: DatabaseParameter[];
}

/**
 * Database parameter
 */
export interface DatabaseParameter {
  /** Parameter name */
  name: string;
  
  /** Parameter value */
  value: string;
  
  /** Apply method */
  applyMethod?: "immediate" | "pending-reboot";
}

/**
 * Option group configuration
 */
export interface OptionGroupConfig {
  /** Option group name */
  name?: string;
  
  /** Engine name */
  engineName: string;
  
  /** Major engine version */
  majorEngineVersion: string;
  
  /** Description */
  description?: string;
  
  /** Options */
  options?: DatabaseOption[];
}

/**
 * Database option
 */
export interface DatabaseOption {
  /** Option name */
  optionName: string;
  
  /** Option settings */
  optionSettings?: OptionSetting[];
  
  /** Port */
  port?: number;
  
  /** Version */
  version?: string;
  
  /** VPC security group memberships */
  vpcSecurityGroupMemberships?: string[];
}

/**
 * Option setting
 */
export interface OptionSetting {
  /** Setting name */
  name: string;
  
  /** Setting value */
  value: string;
}

/**
 * Read replica configuration
 */
export interface ReadReplicaConfig {
  /** Replica identifier */
  identifier: string;
  
  /** Instance class */
  instanceClass?: DatabaseInstanceClass;
  
  /** Availability zone */
  availabilityZone?: string;
  
  /** Publicly accessible */
  publiclyAccessible?: boolean;
  
  /** Auto minor version upgrade */
  autoMinorVersionUpgrade?: boolean;
  
  /** Monitoring interval */
  monitoringInterval?: number;
  
  /** Performance Insights */
  performanceInsights?: PerformanceInsightsConfig;
}

/**
 * Restore to point in time configuration
 */
export interface RestoreToPointInTimeConfig {
  /** Source DB instance identifier */
  sourceDbInstanceIdentifier: string;
  
  /** Restore time */
  restoreTime?: string;
  
  /** Use latest restorable time */
  useLatestRestorableTime?: boolean;
}

/**
 * Database output information
 */
export interface DatabaseOutput {
  /** Database instance identifier */
  instanceId: string;
  
  /** Database instance name */
  instanceName: string;
  
  /** Database engine */
  engine: string;
  
  /** Engine version */
  engineVersion: string;
  
  /** Instance class */
  instanceClass: string;
  
  /** Allocated storage */
  allocatedStorage: number;
  
  /** Database endpoint */
  endpoint: string;
  
  /** Database port */
  port: number;
  
  /** Database name */
  databaseName?: string;
  
  /** Master username */
  masterUsername: string;
  
  /** Availability zone */
  availabilityZone: string;
  
  /** Multi-AZ */
  multiAz: boolean;
  
  /** Publicly accessible */
  publiclyAccessible: boolean;
  
  /** VPC security groups */
  vpcSecurityGroups: string[];
  
  /** DB subnet group */
  dbSubnetGroup?: string;
  
  /** Backup retention period */
  backupRetentionPeriod: number;
  
  /** Maintenance window */
  maintenanceWindow?: string;
  
  /** Backup window */
  backupWindow?: string;
  
  /** Encryption enabled */
  encrypted: boolean;
  
  /** KMS key ID */
  kmsKeyId?: string;
  
  /** Performance Insights enabled */
  performanceInsightsEnabled: boolean;
  
  /** Monitoring enabled */
  monitoringEnabled: boolean;
  
  /** Database status */
  status: string;
  
  /** Database ARN */
  arn: string;
  
  /** Creation time */
  creationTime: string;
  
  /** Read replica identifiers */
  readReplicaIdentifiers: string[];
}

/**
 * Default database configuration
 */
export const DEFAULT_DATABASE_CONFIG: Partial<DatabaseConfig> = {
  engine: DatabaseEngine.POSTGRES,
  instanceClass: DatabaseInstanceClass.SMALL,
  allocatedStorageGb: 20,
  storageType: DatabaseStorageType.GP2,
  multiAz: false,
  publiclyAccessible: false,
  backup: {
    retentionPeriod: 7,
    pointInTimeRecoveryEnabled: true
  },
  encryption: {
    enabled: true,
    type: "platform-managed"
  },
  monitoring: {
    enabled: false
  },
  performanceInsights: {
    enabled: false
  },
  autoMinorVersionUpgrade: true,
  deletionProtection: false,
  skipFinalSnapshot: false,
  copyTagsToSnapshot: true
};

// Re-export cache types for convenience
export * from "./cache-config";
