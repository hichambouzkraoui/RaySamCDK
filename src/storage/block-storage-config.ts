/**
 * Multi-Cloud CDK Library - Block Storage Configuration
 * 
 * This file defines the configuration interfaces and types
 * for block storage abstractions across cloud providers.
 */

import { BaseResourceConfig } from "../core/types";

/**
 * Configuration for Block Storage (EBS, Managed Disks, Persistent Disks)
 */
export interface BlockStorageConfig extends BaseResourceConfig {
  /** Volume name */
  volumeName: string;
  
  /** Volume size in GB */
  sizeGb: number;
  
  /** Volume type */
  volumeType?: BlockStorageType;
  
  /** IOPS (for provisioned IOPS volumes) */
  iops?: number;
  
  /** Throughput in MB/s (for gp3 volumes) */
  throughput?: number;
  
  /** Availability zone */
  availabilityZone?: string;
  
  /** Encryption configuration */
  encryption?: BlockStorageEncryption;
  
  /** Snapshot configuration */
  snapshot?: SnapshotConfig;
  
  /** Multi-attach configuration */
  multiAttach?: boolean;
  
  /** Delete on termination */
  deleteOnTermination?: boolean;
}

/**
 * Block storage types across providers
 */
export enum BlockStorageType {
  // Standard types
  STANDARD = "standard",
  SSD = "ssd", 
  PREMIUM_SSD = "premium-ssd",
  
  // AWS EBS types
  GP2 = "gp2",
  GP3 = "gp3",
  IO1 = "io1",
  IO2 = "io2",
  ST1 = "st1",
  SC1 = "sc1",
  
  // Azure Managed Disk types
  STANDARD_LRS = "standard-lrs",
  PREMIUM_LRS = "premium-lrs",
  STANDARDSSD_LRS = "standardssd-lrs",
  ULTRASSD_LRS = "ultrassd-lrs",
  
  // GCP Persistent Disk types
  PD_STANDARD = "pd-standard",
  PD_SSD = "pd-ssd",
  PD_BALANCED = "pd-balanced",
  PD_EXTREME = "pd-extreme"
}

/**
 * Block storage encryption configuration
 */
export interface BlockStorageEncryption {
  /** Enable encryption */
  enabled: boolean;
  
  /** KMS key ID */
  kmsKeyId?: string;
  
  /** Encryption type */
  type?: "platform-managed" | "customer-managed";
}

/**
 * Snapshot configuration
 */
export interface SnapshotConfig {
  /** Create from snapshot */
  snapshotId?: string;
  
  /** Enable automatic snapshots */
  autoSnapshot?: boolean;
  
  /** Snapshot schedule */
  snapshotSchedule?: SnapshotSchedule;
  
  /** Snapshot retention */
  retentionDays?: number;
}

/**
 * Snapshot schedule
 */
export interface SnapshotSchedule {
  /** Schedule frequency */
  frequency: "hourly" | "daily" | "weekly" | "monthly";
  
  /** Hour of day (0-23) */
  hour?: number;
  
  /** Day of week (0-6, Sunday=0) */
  dayOfWeek?: number;
  
  /** Day of month (1-31) */
  dayOfMonth?: number;
}

/**
 * Block storage output information
 */
export interface BlockStorageOutput {
  /** Volume ID */
  volumeId: string;
  
  /** Volume name */
  volumeName: string;
  
  /** Volume size in GB */
  sizeGb: number;
  
  /** Volume type */
  volumeType: string;
  
  /** IOPS */
  iops?: number;
  
  /** Throughput */
  throughput?: number;
  
  /** Availability zone */
  availabilityZone: string;
  
  /** Encryption status */
  encrypted: boolean;
  
  /** Volume state */
  state: string;
  
  /** Attached instance ID */
  attachedInstanceId?: string;
  
  /** Device name */
  deviceName?: string;
  
  /** Volume ARN/URI */
  arn: string;
  
  /** Creation time */
  createTime: string;
}

/**
 * Volume attachment configuration
 */
export interface VolumeAttachmentConfig {
  /** Instance ID to attach to */
  instanceId: string;
  
  /** Device name */
  deviceName: string;
  
  /** Delete on termination */
  deleteOnTermination?: boolean;
}

/**
 * Default block storage configuration
 */
export const DEFAULT_BLOCK_STORAGE_CONFIG: Partial<BlockStorageConfig> = {
  volumeType: BlockStorageType.SSD,
  encryption: {
    enabled: true,
    type: "platform-managed"
  },
  deleteOnTermination: false,
  multiAttach: false
};
