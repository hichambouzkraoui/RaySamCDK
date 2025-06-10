/**
 * Multi-Cloud CDK Library - Compute Configuration
 * 
 * This file defines the configuration interfaces and types
 * specific to compute instances across cloud providers.
 */

import { 
  BaseResourceConfig, 
  NetworkConfig, 
  StorageConfig, 
  AuthConfig,
  StandardInstanceSize,
  OperatingSystem
} from "../core/types";

/**
 * Configuration for compute instances
 */
export interface ComputeInstanceConfig extends BaseResourceConfig {
  /** 
   * Instance type/size - can be a standard size or provider-specific type
   * Standard sizes: small, medium, large
   * Provider-specific: t3.micro (AWS), Standard_B1s (Azure), e2-micro (GCP)
   */
  instanceType: StandardInstanceSize | string;
  
  /** 
   * Operating system image
   * Can be a standard OS enum or provider-specific image ID
   */
  imageId?: string;
  
  /** Operating system type (used if imageId not provided) */
  operatingSystem?: OperatingSystem;
  
  /** Network configuration */
  network?: NetworkConfig;
  
  /** Storage configuration */
  storage?: StorageConfig;
  
  /** Authentication configuration */
  auth?: AuthConfig;
  
  /** User data script to run on instance startup */
  userData?: string;
  
  /** Whether to enable detailed monitoring */
  monitoring?: boolean;
  
  /** Instance metadata options */
  metadata?: InstanceMetadata;
  
  /** Auto-scaling configuration */
  autoScaling?: AutoScalingConfig;
}

/**
 * Instance metadata configuration
 */
export interface InstanceMetadata {
  /** Whether to enable instance metadata service */
  enabled?: boolean;
  
  /** Metadata service version (AWS: v1/v2, Azure: v1, GCP: v1) */
  version?: string;
  
  /** Whether to require tokens for metadata access */
  requireTokens?: boolean;
  
  /** Hop limit for metadata requests */
  hopLimit?: number;
}

/**
 * Auto-scaling configuration
 */
export interface AutoScalingConfig {
  /** Minimum number of instances */
  minSize: number;
  
  /** Maximum number of instances */
  maxSize: number;
  
  /** Desired number of instances */
  desiredSize: number;
  
  /** Scaling policies */
  scalingPolicies?: ScalingPolicy[];
  
  /** Health check configuration */
  healthCheck?: HealthCheckConfig;
}

/**
 * Scaling policy configuration
 */
export interface ScalingPolicy {
  /** Policy name */
  name: string;
  
  /** Scaling direction */
  direction: "up" | "down";
  
  /** Metric to monitor */
  metric: ScalingMetric;
  
  /** Threshold value */
  threshold: number;
  
  /** Comparison operator */
  operator: ">" | "<" | ">=" | "<=";
  
  /** Number of instances to add/remove */
  scalingAdjustment: number;
  
  /** Cooldown period in seconds */
  cooldownSeconds?: number;
}

/**
 * Scaling metrics
 */
export enum ScalingMetric {
  CPU_UTILIZATION = "cpu_utilization",
  MEMORY_UTILIZATION = "memory_utilization", 
  NETWORK_IN = "network_in",
  NETWORK_OUT = "network_out",
  DISK_READ = "disk_read",
  DISK_WRITE = "disk_write"
}

/**
 * Health check configuration
 */
export interface HealthCheckConfig {
  /** Health check type */
  type: "http" | "https" | "tcp" | "instance";
  
  /** Port to check (for http/https/tcp) */
  port?: number;
  
  /** Path to check (for http/https) */
  path?: string;
  
  /** Interval between checks in seconds */
  intervalSeconds?: number;
  
  /** Timeout for each check in seconds */
  timeoutSeconds?: number;
  
  /** Number of consecutive successful checks required */
  healthyThreshold?: number;
  
  /** Number of consecutive failed checks before marking unhealthy */
  unhealthyThreshold?: number;
}

/**
 * Compute instance output information
 */
export interface ComputeInstanceOutput {
  /** Instance ID */
  instanceId: string;
  
  /** Public IP address */
  publicIp?: string;
  
  /** Private IP address */
  privateIp: string;
  
  /** Public DNS name */
  publicDnsName?: string;
  
  /** Private DNS name */
  privateDnsName?: string;
  
  /** Instance state */
  state: string;
  
  /** Availability zone */
  availabilityZone?: string;
  
  /** Instance type */
  instanceType: string;
  
  /** Image ID used */
  imageId: string;
  
  /** Key pair name */
  keyName?: string;
  
  /** Security group IDs */
  securityGroups: string[];
  
  /** Subnet ID */
  subnetId?: string;
  
  /** VPC ID */
  vpcId?: string;
  
  /** Launch time */
  launchTime?: string;
  
  /** Instance ARN/URI */
  arn: string;
}

/**
 * Default compute instance configuration
 */
export const DEFAULT_COMPUTE_CONFIG: Partial<ComputeInstanceConfig> = {
  instanceType: StandardInstanceSize.SMALL,
  operatingSystem: OperatingSystem.UBUNTU,
  monitoring: false,
  network: {
    assignPublicIp: true
  },
  storage: {
    rootDiskSizeGb: 20,
    rootDiskType: "gp3" // Will be mapped per provider
  },
  metadata: {
    enabled: true,
    version: "v2",
    requireTokens: true,
    hopLimit: 1
  }
};
