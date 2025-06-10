/**
 * Multi-Cloud CDK Library - Container Service Configuration
 * 
 * This file defines the configuration interfaces and types
 * for container service abstractions across cloud providers.
 */

import { BaseResourceConfig, ContainerOrchestrator } from "../core/types";

/**
 * Configuration for Container Services (ECS, AKS, GKE, etc.)
 */
export interface ContainerServiceConfig extends BaseResourceConfig {
  /** Service name */
  serviceName: string;
  
  /** Container orchestrator type */
  orchestrator: ContainerOrchestrator;
  
  /** Cluster configuration */
  cluster?: ClusterConfig;
  
  /** Task/Pod definition */
  taskDefinition: TaskDefinitionConfig;
  
  /** Service configuration */
  service?: ServiceConfig;
  
  /** Auto-scaling configuration */
  autoScaling?: ContainerAutoScalingConfig;
  
  /** Load balancer configuration */
  loadBalancer?: LoadBalancerConfig;
  
  /** Networking configuration */
  networking?: ContainerNetworkingConfig;
  
  /** Logging configuration */
  logging?: ContainerLoggingConfig;
  
  /** Security configuration */
  security?: ContainerSecurityConfig;
}

/**
 * Cluster configuration
 */
export interface ClusterConfig {
  /** Cluster name */
  name: string;
  
  /** Cluster type */
  type?: "ec2" | "fargate" | "serverless";
  
  /** Node configuration (for managed clusters) */
  nodes?: NodeConfig;
  
  /** Capacity providers */
  capacityProviders?: string[];
  
  /** Default capacity provider strategy */
  defaultCapacityProviderStrategy?: CapacityProviderStrategy[];
}

/**
 * Node configuration
 */
export interface NodeConfig {
  /** Instance type */
  instanceType: string;
  
  /** Minimum nodes */
  minSize: number;
  
  /** Maximum nodes */
  maxSize: number;
  
  /** Desired nodes */
  desiredSize: number;
  
  /** Disk size in GB */
  diskSizeGb?: number;
  
  /** AMI type */
  amiType?: string;
  
  /** Node group name */
  nodeGroupName?: string;
  
  /** Subnet IDs */
  subnetIds?: string[];
  
  /** Security group IDs */
  securityGroupIds?: string[];
  
  /** SSH key name */
  sshKeyName?: string;
  
  /** User data */
  userData?: string;
}

/**
 * Capacity provider strategy
 */
export interface CapacityProviderStrategy {
  /** Capacity provider name */
  capacityProvider: string;
  
  /** Weight */
  weight?: number;
  
  /** Base */
  base?: number;
}

/**
 * Task definition configuration
 */
export interface TaskDefinitionConfig {
  /** Task definition name */
  name: string;
  
  /** CPU allocation */
  cpu?: string;
  
  /** Memory allocation */
  memory?: string;
  
  /** Network mode */
  networkMode?: "bridge" | "host" | "awsvpc" | "none";
  
  /** Requires compatibility */
  requiresCompatibilities?: string[];
  
  /** Task role ARN */
  taskRoleArn?: string;
  
  /** Execution role ARN */
  executionRoleArn?: string;
  
  /** Container definitions */
  containers: ContainerDefinition[];
  
  /** Volumes */
  volumes?: VolumeDefinition[];
  
  /** Placement constraints */
  placementConstraints?: PlacementConstraint[];
}

/**
 * Container definition
 */
export interface ContainerDefinition {
  /** Container name */
  name: string;
  
  /** Container image */
  image: string;
  
  /** CPU allocation */
  cpu?: number;
  
  /** Memory allocation (hard limit) */
  memory?: number;
  
  /** Memory reservation (soft limit) */
  memoryReservation?: number;
  
  /** Port mappings */
  portMappings?: PortMapping[];
  
  /** Environment variables */
  environment?: EnvironmentVariable[];
  
  /** Secrets */
  secrets?: SecretVariable[];
  
  /** Entry point */
  entryPoint?: string[];
  
  /** Command */
  command?: string[];
  
  /** Working directory */
  workingDirectory?: string;
  
  /** Essential container */
  essential?: boolean;
  
  /** Health check */
  healthCheck?: HealthCheck;
  
  /** Log configuration */
  logConfiguration?: LogConfiguration;
  
  /** Mount points */
  mountPoints?: MountPoint[];
  
  /** Volumes from */
  volumesFrom?: VolumeFrom[];
}

/**
 * Port mapping
 */
export interface PortMapping {
  /** Container port */
  containerPort: number;
  
  /** Host port */
  hostPort?: number;
  
  /** Protocol */
  protocol?: "tcp" | "udp";
}

/**
 * Environment variable
 */
export interface EnvironmentVariable {
  /** Variable name */
  name: string;
  
  /** Variable value */
  value: string;
}

/**
 * Secret variable
 */
export interface SecretVariable {
  /** Variable name */
  name: string;
  
  /** Secret ARN or name */
  valueFrom: string;
}

/**
 * Health check configuration
 */
export interface HealthCheck {
  /** Health check command */
  command: string[];
  
  /** Interval in seconds */
  interval?: number;
  
  /** Timeout in seconds */
  timeout?: number;
  
  /** Retries */
  retries?: number;
  
  /** Start period in seconds */
  startPeriod?: number;
}

/**
 * Log configuration
 */
export interface LogConfiguration {
  /** Log driver */
  logDriver: string;
  
  /** Log driver options */
  options?: Record<string, string>;
}

/**
 * Mount point
 */
export interface MountPoint {
  /** Source volume */
  sourceVolume: string;
  
  /** Container path */
  containerPath: string;
  
  /** Read only */
  readOnly?: boolean;
}

/**
 * Volume from
 */
export interface VolumeFrom {
  /** Source container */
  sourceContainer: string;
  
  /** Read only */
  readOnly?: boolean;
}

/**
 * Volume definition
 */
export interface VolumeDefinition {
  /** Volume name */
  name: string;
  
  /** Host configuration */
  host?: {
    sourcePath?: string;
  };
  
  /** EFS volume configuration */
  efsVolumeConfiguration?: {
    fileSystemId: string;
    rootDirectory?: string;
    transitEncryption?: "ENABLED" | "DISABLED";
    authorizationConfig?: {
      accessPointId?: string;
      iam?: "ENABLED" | "DISABLED";
    };
  };
}

/**
 * Placement constraint
 */
export interface PlacementConstraint {
  /** Constraint type */
  type: "memberOf" | "distinctInstance";
  
  /** Expression */
  expression?: string;
}

/**
 * Service configuration
 */
export interface ServiceConfig {
  /** Desired count */
  desiredCount: number;
  
  /** Launch type */
  launchType?: "EC2" | "FARGATE";
  
  /** Platform version */
  platformVersion?: string;
  
  /** Deployment configuration */
  deploymentConfiguration?: DeploymentConfiguration;
  
  /** Service registries */
  serviceRegistries?: ServiceRegistry[];
  
  /** Placement strategy */
  placementStrategy?: PlacementStrategy[];
  
  /** Placement constraints */
  placementConstraints?: PlacementConstraint[];
}

/**
 * Deployment configuration
 */
export interface DeploymentConfiguration {
  /** Maximum percent */
  maximumPercent?: number;
  
  /** Minimum healthy percent */
  minimumHealthyPercent?: number;
  
  /** Deployment circuit breaker */
  deploymentCircuitBreaker?: {
    enable: boolean;
    rollback: boolean;
  };
}

/**
 * Service registry
 */
export interface ServiceRegistry {
  /** Registry ARN */
  registryArn: string;
  
  /** Port */
  port?: number;
  
  /** Container name */
  containerName?: string;
  
  /** Container port */
  containerPort?: number;
}

/**
 * Placement strategy
 */
export interface PlacementStrategy {
  /** Strategy type */
  type: "random" | "spread" | "binpack";
  
  /** Field */
  field?: string;
}

/**
 * Container auto-scaling configuration
 */
export interface ContainerAutoScalingConfig {
  /** Minimum capacity */
  minCapacity: number;
  
  /** Maximum capacity */
  maxCapacity: number;
  
  /** Scaling policies */
  scalingPolicies?: ContainerScalingPolicy[];
}

/**
 * Container scaling policy
 */
export interface ContainerScalingPolicy {
  /** Policy name */
  name: string;
  
  /** Policy type */
  type: "target-tracking" | "step" | "simple";
  
  /** Target value (for target tracking) */
  targetValue?: number;
  
  /** Metric type */
  metricType?: "cpu" | "memory" | "custom";
  
  /** Scale out cooldown */
  scaleOutCooldown?: number;
  
  /** Scale in cooldown */
  scaleInCooldown?: number;
}

/**
 * Load balancer configuration
 */
export interface LoadBalancerConfig {
  /** Load balancer type */
  type: "application" | "network" | "classic";
  
  /** Target group ARN */
  targetGroupArn?: string;
  
  /** Container name */
  containerName: string;
  
  /** Container port */
  containerPort: number;
  
  /** Health check path */
  healthCheckPath?: string;
}

/**
 * Container networking configuration
 */
export interface ContainerNetworkingConfig {
  /** VPC ID */
  vpcId?: string;
  
  /** Subnet IDs */
  subnetIds?: string[];
  
  /** Security group IDs */
  securityGroupIds?: string[];
  
  /** Assign public IP */
  assignPublicIp?: boolean;
}

/**
 * Container logging configuration
 */
export interface ContainerLoggingConfig {
  /** Log driver */
  logDriver: "awslogs" | "fluentd" | "gelf" | "json-file" | "journald" | "logentries" | "splunk" | "syslog";
  
  /** Log group name */
  logGroup?: string;
  
  /** Log stream prefix */
  logStreamPrefix?: string;
  
  /** Log retention days */
  retentionDays?: number;
}

/**
 * Container security configuration
 */
export interface ContainerSecurityConfig {
  /** Task role ARN */
  taskRoleArn?: string;
  
  /** Execution role ARN */
  executionRoleArn?: string;
  
  /** Security groups */
  securityGroups?: string[];
  
  /** Enable execute command */
  enableExecuteCommand?: boolean;
}

/**
 * Container service output information
 */
export interface ContainerServiceOutput {
  /** Service name */
  serviceName: string;
  
  /** Service ARN */
  serviceArn: string;
  
  /** Cluster name */
  clusterName: string;
  
  /** Cluster ARN */
  clusterArn: string;
  
  /** Task definition ARN */
  taskDefinitionArn: string;
  
  /** Service URL (if load balancer configured) */
  serviceUrl?: string;
  
  /** Load balancer DNS name */
  loadBalancerDnsName?: string;
  
  /** Running count */
  runningCount: number;
  
  /** Pending count */
  pendingCount: number;
  
  /** Desired count */
  desiredCount: number;
  
  /** Service status */
  status: string;
}

/**
 * Default container service configuration
 */
export const DEFAULT_CONTAINER_SERVICE_CONFIG: Partial<ContainerServiceConfig> = {
  orchestrator: ContainerOrchestrator.ECS,
  service: {
    desiredCount: 1,
    launchType: "FARGATE"
  },
  logging: {
    logDriver: "awslogs",
    retentionDays: 7
  }
};
