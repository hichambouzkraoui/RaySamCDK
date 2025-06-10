/**
 * Multi-Cloud CDK Library - File Storage Configuration
 * 
 * This file defines the configuration interfaces and types
 * for file storage abstractions across cloud providers.
 */

import { BaseResourceConfig } from "../core/types";

/**
 * Configuration for File Storage (EFS, Azure Files, Cloud Filestore)
 */
export interface FileStorageConfig extends BaseResourceConfig {
  /** File system name */
  fileSystemName: string;
  
  /** Performance mode */
  performanceMode?: FileStoragePerformanceMode;
  
  /** Throughput mode */
  throughputMode?: FileStorageThroughputMode;
  
  /** Provisioned throughput in MB/s */
  provisionedThroughputMbps?: number;
  
  /** Storage class */
  storageClass?: FileStorageClass;
  
  /** Encryption configuration */
  encryption?: FileStorageEncryption;
  
  /** Backup configuration */
  backup?: FileStorageBackup;
  
  /** Access points */
  accessPoints?: AccessPointConfig[];
  
  /** Mount targets */
  mountTargets?: MountTargetConfig[];
  
  /** Lifecycle policy */
  lifecyclePolicy?: FileStorageLifecyclePolicy;
}

/**
 * File storage performance modes
 */
export enum FileStoragePerformanceMode {
  GENERAL_PURPOSE = "general-purpose",
  MAX_IO = "max-io"
}

/**
 * File storage throughput modes
 */
export enum FileStorageThroughputMode {
  BURSTING = "bursting",
  PROVISIONED = "provisioned"
}

/**
 * File storage classes
 */
export enum FileStorageClass {
  STANDARD = "standard",
  INFREQUENT_ACCESS = "infrequent-access",
  PREMIUM = "premium",
  HOT = "hot",
  COOL = "cool"
}

/**
 * File storage encryption configuration
 */
export interface FileStorageEncryption {
  /** Enable encryption at rest */
  atRest: boolean;
  
  /** Enable encryption in transit */
  inTransit: boolean;
  
  /** KMS key ID for encryption at rest */
  kmsKeyId?: string;
}

/**
 * File storage backup configuration
 */
export interface FileStorageBackup {
  /** Enable automatic backups */
  enabled: boolean;
  
  /** Backup schedule */
  schedule?: BackupSchedule;
  
  /** Backup retention period in days */
  retentionDays?: number;
  
  /** Backup vault name */
  vaultName?: string;
}

/**
 * Backup schedule
 */
export interface BackupSchedule {
  /** Schedule expression (cron format) */
  scheduleExpression: string;
  
  /** Backup window start time */
  startWindowMinutes?: number;
  
  /** Backup completion window in hours */
  completionWindowHours?: number;
}

/**
 * Access point configuration
 */
export interface AccessPointConfig {
  /** Access point name */
  name: string;
  
  /** Path */
  path: string;
  
  /** POSIX user */
  posixUser?: PosixUser;
  
  /** Root directory */
  rootDirectory?: RootDirectory;
  
  /** Access point policy */
  policy?: string;
}

/**
 * POSIX user configuration
 */
export interface PosixUser {
  /** User ID */
  uid: number;
  
  /** Group ID */
  gid: number;
  
  /** Secondary group IDs */
  secondaryGids?: number[];
}

/**
 * Root directory configuration
 */
export interface RootDirectory {
  /** Path */
  path: string;
  
  /** Creation info */
  creationInfo?: {
    /** Owner user ID */
    ownerUid: number;
    
    /** Owner group ID */
    ownerGid: number;
    
    /** Permissions */
    permissions: string;
  };
}

/**
 * Mount target configuration
 */
export interface MountTargetConfig {
  /** Subnet ID */
  subnetId: string;
  
  /** Security group IDs */
  securityGroupIds?: string[];
  
  /** IP address */
  ipAddress?: string;
}

/**
 * File storage lifecycle policy
 */
export interface FileStorageLifecyclePolicy {
  /** Transition to infrequent access */
  transitionToIA?: LifecycleTransition;
  
  /** Transition to primary storage class */
  transitionToPrimaryStorageClass?: LifecycleTransition;
}

/**
 * Lifecycle transition
 */
export interface LifecycleTransition {
  /** Days after last access */
  days: number;
}

/**
 * File storage output information
 */
export interface FileStorageOutput {
  /** File system ID */
  fileSystemId: string;
  
  /** File system name */
  fileSystemName: string;
  
  /** File system ARN */
  arn: string;
  
  /** DNS name */
  dnsName: string;
  
  /** Performance mode */
  performanceMode: string;
  
  /** Throughput mode */
  throughputMode: string;
  
  /** Storage class */
  storageClass: string;
  
  /** Encryption status */
  encrypted: boolean;
  
  /** File system state */
  state: string;
  
  /** Size in bytes */
  sizeInBytes?: number;
  
  /** Access point ARNs */
  accessPointArns: string[];
  
  /** Mount target IDs */
  mountTargetIds: string[];
  
  /** Creation time */
  createTime: string;
}

/**
 * Default file storage configuration
 */
export const DEFAULT_FILE_STORAGE_CONFIG: Partial<FileStorageConfig> = {
  performanceMode: FileStoragePerformanceMode.GENERAL_PURPOSE,
  throughputMode: FileStorageThroughputMode.BURSTING,
  storageClass: FileStorageClass.STANDARD,
  encryption: {
    atRest: true,
    inTransit: true
  },
  backup: {
    enabled: false
  }
};
