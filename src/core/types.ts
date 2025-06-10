/**
 * Multi-Cloud CDK Library - Core Types
 * 
 * This file defines the core types and enums used across the library
 * to abstract cloud services across AWS, Azure, and GCP.
 */

/**
 * Supported cloud providers
 */
export enum CloudProvider {
  AWS = "aws",
  AZURE = "azure", 
  GCP = "gcp"
}

/**
 * Base configuration interface for all cloud resources
 */
export interface BaseResourceConfig {
  /** The cloud provider to use */
  provider: CloudProvider;
  
  /** The region where the resource should be created */
  region: string;
  
  /** Optional tags/labels to apply to the resource */
  tags?: Record<string, string>;
  
  /** Optional name for the resource */
  name?: string;
}

/**
 * Network configuration for resources
 */
export interface NetworkConfig {
  /** VPC/Virtual Network ID */
  vpcId?: string;
  
  /** Subnet ID */
  subnetId?: string;
  
  /** Security group/Network security group IDs */
  securityGroupIds?: string[];
  
  /** Whether to assign a public IP */
  assignPublicIp?: boolean;
}

/**
 * Storage configuration for compute instances
 */
export interface StorageConfig {
  /** Root/OS disk size in GB */
  rootDiskSizeGb?: number;
  
  /** Root/OS disk type */
  rootDiskType?: string;
  
  /** Additional data disks */
  dataDisks?: DataDisk[];
}

/**
 * Data disk configuration
 */
export interface DataDisk {
  /** Disk size in GB */
  sizeGb: number;
  
  /** Disk type (e.g., gp3, Premium_LRS, pd-standard) */
  type?: string;
  
  /** Mount point (Linux) or drive letter (Windows) */
  mountPoint?: string;
}

/**
 * Authentication configuration
 */
export interface AuthConfig {
  /** SSH key name/ID for Linux instances */
  sshKeyName?: string;
  
  /** SSH public key content */
  sshPublicKey?: string;
  
  /** Username for the instance */
  username?: string;
  
  /** Password for Windows instances */
  password?: string;
}

/**
 * Instance size mappings across cloud providers
 * This helps abstract instance types across different clouds
 */
export interface InstanceSizeMapping {
  /** Small instance (1 vCPU, 1-2 GB RAM) */
  small: {
    aws: string;
    azure: string;
    gcp: string;
  };
  
  /** Medium instance (2 vCPU, 4-8 GB RAM) */
  medium: {
    aws: string;
    azure: string;
    gcp: string;
  };
  
  /** Large instance (4+ vCPU, 16+ GB RAM) */
  large: {
    aws: string;
    azure: string;
    gcp: string;
  };
}

/**
 * Standard instance size enum
 */
export enum StandardInstanceSize {
  SMALL = "small",
  MEDIUM = "medium", 
  LARGE = "large"
}

/**
 * Operating system types
 */
export enum OperatingSystem {
  AMAZON_LINUX = "amazon-linux",
  UBUNTU = "ubuntu",
  CENTOS = "centos",
  WINDOWS_SERVER = "windows-server",
  DEBIAN = "debian"
}

/**
 * Resource state enum
 */
export enum ResourceState {
  CREATING = "creating",
  RUNNING = "running",
  STOPPED = "stopped",
  TERMINATED = "terminated",
  ERROR = "error"
}

/**
 * Storage types across cloud providers
 */
export enum StorageType {
  OBJECT = "object",        // S3, Blob Storage, Cloud Storage
  BLOCK = "block",          // EBS, Managed Disks, Persistent Disks
  FILE = "file"             // EFS, Azure Files, Cloud Filestore
}

/**
 * Storage access tiers
 */
export enum StorageAccessTier {
  HOT = "hot",              // Frequently accessed
  COOL = "cool",            // Infrequently accessed
  COLD = "cold",            // Rarely accessed
  ARCHIVE = "archive"       // Long-term archive
}

/**
 * Container orchestration types
 */
export enum ContainerOrchestrator {
  ECS = "ecs",              // AWS ECS
  AKS = "aks",              // Azure Kubernetes Service
  GKE = "gke",              // Google Kubernetes Engine
  FARGATE = "fargate",      // AWS Fargate
  ACI = "aci",              // Azure Container Instances
  CLOUD_RUN = "cloud-run"   // Google Cloud Run
}

/**
 * Function runtime types
 */
export enum FunctionRuntime {
  NODEJS_18 = "nodejs18",
  NODEJS_20 = "nodejs20",
  PYTHON_39 = "python39",
  PYTHON_311 = "python311",
  JAVA_11 = "java11",
  JAVA_17 = "java17",
  DOTNET_6 = "dotnet6",
  DOTNET_8 = "dotnet8",
  GO_119 = "go119",
  GO_121 = "go121"
}
