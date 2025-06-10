/**
 * Multi-Cloud CDK Library - Load Balancer
 *
 * This file contains the main LoadBalancer class that abstracts
 * load balancers across AWS ALB, Azure Load Balancer, and GCP Cloud Load Balancing.
 */

import { Construct } from 'constructs';
import { BaseResource } from '../core/base-resource';
import { CloudProvider } from '../core/types';
import {
  LoadBalancerConfig,
  LoadBalancerOutput,
  LoadBalancerType,
  LoadBalancerScheme,
  DEFAULT_LOAD_BALANCER_CONFIG,
} from './loadbalancer-config';
import { DEFAULT_REGIONS } from '../core/instance-mappings';

// Provider-specific implementations
import { AwsLoadBalancer } from './providers/aws-loadbalancer';
import { AzureLoadBalancer } from './providers/azure-loadbalancer';
import { GcpLoadBalancer } from './providers/gcp-loadbalancer';

/**
 * Multi-cloud Load Balancer abstraction
 *
 * This class provides a unified interface for creating load balancers
 * across AWS ALB, Azure Load Balancer, and GCP Cloud Load Balancing.
 */
export class LoadBalancer extends BaseResource {
  private providerLoadBalancer!: AwsLoadBalancer | AzureLoadBalancer | GcpLoadBalancer;
  private loadBalancerOutput?: LoadBalancerOutput;

  constructor(scope: Construct, id: string, config: LoadBalancerConfig) {
    // Merge with defaults
    const mergedConfig = {
      ...DEFAULT_LOAD_BALANCER_CONFIG,
      ...config,
      // Ensure region is set
      region: config.region || DEFAULT_REGIONS[config.provider],
      // Merge health check configuration
      healthCheck: {
        ...DEFAULT_LOAD_BALANCER_CONFIG.healthCheck,
        ...config.healthCheck,
      },
      // Merge access logging configuration
      accessLogging: {
        ...DEFAULT_LOAD_BALANCER_CONFIG.accessLogging,
        ...config.accessLogging,
      },
      // Merge connection draining configuration
      connectionDraining: {
        ...DEFAULT_LOAD_BALANCER_CONFIG.connectionDraining,
        ...config.connectionDraining,
      },
    } as LoadBalancerConfig;

    super(scope, id, mergedConfig);
  }

  /**
   * Validates load balancer-specific configuration
   */
  protected validateConfig(): void {
    super.validateConfig();

    // Get the config from the base class
    const config = this.config as LoadBalancerConfig;

    // Validate load balancer name
    if (!config.loadBalancerName) {
      throw new Error('Load balancer name is required');
    }

    // Validate load balancer name format
    this.validateLoadBalancerName(config);

    // Validate load balancer type
    if (!Object.values(LoadBalancerType).includes(config.loadBalancerType)) {
      throw new Error(`Invalid load balancer type: ${config.loadBalancerType}`);
    }

    // Validate provider-specific load balancer types
    this.validateProviderLoadBalancerType(config);

    // Validate subnet IDs
    if (!config.subnetIds || config.subnetIds.length === 0) {
      throw new Error('At least one subnet ID is required');
    }

    // Validate subnet count for internet-facing load balancers
    if (config.scheme === LoadBalancerScheme.INTERNET_FACING && config.subnetIds.length < 2) {
      throw new Error(
        'Internet-facing load balancers require at least 2 subnets in different availability zones'
      );
    }

    // Validate listeners
    if (!config.listeners || config.listeners.length === 0) {
      throw new Error('At least one listener is required');
    }

    // Validate listener ports
    config.listeners.forEach((listener, index) => {
      if (!listener.port || listener.port < 1 || listener.port > 65535) {
        throw new Error(`Invalid port ${listener.port} for listener ${index}`);
      }

      if (!listener.defaultActions || listener.defaultActions.length === 0) {
        throw new Error(`At least one default action is required for listener ${index}`);
      }
    });

    // Validate target groups
    if (!config.targetGroups || config.targetGroups.length === 0) {
      throw new Error('At least one target group is required');
    }

    // Validate target group configuration
    config.targetGroups.forEach((targetGroup, index) => {
      if (!targetGroup.name) {
        throw new Error(`Target group name is required for target group ${index}`);
      }

      if (!targetGroup.port || targetGroup.port < 1 || targetGroup.port > 65535) {
        throw new Error(`Invalid port ${targetGroup.port} for target group ${index}`);
      }

      if (!targetGroup.vpcId) {
        throw new Error(`VPC ID is required for target group ${index}`);
      }

      // Validate health check configuration
      if (targetGroup.healthCheck) {
        this.validateHealthCheck(targetGroup.healthCheck, index);
      }
    });

    // Validate idle timeout
    if (
      config.idleTimeoutSeconds &&
      (config.idleTimeoutSeconds < 1 || config.idleTimeoutSeconds > 4000)
    ) {
      throw new Error('Idle timeout must be between 1 and 4000 seconds');
    }
  }

  /**
   * Validates load balancer name based on provider
   */
  private validateLoadBalancerName(config: LoadBalancerConfig): void {
    const name = config.loadBalancerName;

    switch (config.provider) {
      case CloudProvider.AWS:
        // AWS ALB name validation
        if (name.length < 1 || name.length > 32) {
          throw new Error('AWS ALB name must be between 1 and 32 characters');
        }
        if (!/^[a-zA-Z0-9-]+$/.test(name)) {
          throw new Error('AWS ALB name can only contain alphanumeric characters and hyphens');
        }
        if (name.startsWith('-') || name.endsWith('-')) {
          throw new Error('AWS ALB name cannot start or end with a hyphen');
        }
        break;

      case CloudProvider.AZURE:
        // Azure Load Balancer name validation
        if (name.length < 1 || name.length > 80) {
          throw new Error('Azure Load Balancer name must be between 1 and 80 characters');
        }
        if (!/^[a-zA-Z0-9._-]+$/.test(name)) {
          throw new Error(
            'Azure Load Balancer name can only contain alphanumeric characters, periods, underscores, and hyphens'
          );
        }
        break;

      case CloudProvider.GCP:
        // GCP Load Balancer name validation
        if (name.length < 1 || name.length > 63) {
          throw new Error('GCP Load Balancer name must be between 1 and 63 characters');
        }
        if (!/^[a-z0-9-]+$/.test(name)) {
          throw new Error(
            'GCP Load Balancer name can only contain lowercase letters, numbers, and hyphens'
          );
        }
        if (name.startsWith('-') || name.endsWith('-')) {
          throw new Error('GCP Load Balancer name cannot start or end with a hyphen');
        }
        break;

      default:
        throw new Error(`Unsupported provider: ${config.provider}`);
    }
  }

  /**
   * Validates provider-specific load balancer types
   */
  private validateProviderLoadBalancerType(config: LoadBalancerConfig): void {
    const validTypes: Record<CloudProvider, LoadBalancerType[]> = {
      [CloudProvider.AWS]: [
        LoadBalancerType.APPLICATION,
        LoadBalancerType.NETWORK,
        LoadBalancerType.CLASSIC,
        LoadBalancerType.GATEWAY,
      ],
      [CloudProvider.AZURE]: [
        LoadBalancerType.AZURE_LOAD_BALANCER,
        LoadBalancerType.AZURE_APPLICATION_GATEWAY,
      ],
      [CloudProvider.GCP]: [
        LoadBalancerType.GCP_HTTP_LOAD_BALANCER,
        LoadBalancerType.GCP_NETWORK_LOAD_BALANCER,
        LoadBalancerType.GCP_INTERNAL_LOAD_BALANCER,
      ],
    };

    const providerTypes = validTypes[config.provider];
    if (!providerTypes.includes(config.loadBalancerType)) {
      throw new Error(
        `Load balancer type ${config.loadBalancerType} is not supported for provider ${config.provider}. Supported types: ${providerTypes.join(', ')}`
      );
    }
  }

  /**
   * Validates health check configuration
   */
  private validateHealthCheck(healthCheck: any, targetGroupIndex: number): void {
    if (healthCheck.intervalSeconds < 5 || healthCheck.intervalSeconds > 300) {
      throw new Error(
        `Health check interval must be between 5 and 300 seconds for target group ${targetGroupIndex}`
      );
    }

    if (healthCheck.timeoutSeconds < 2 || healthCheck.timeoutSeconds > 120) {
      throw new Error(
        `Health check timeout must be between 2 and 120 seconds for target group ${targetGroupIndex}`
      );
    }

    if (healthCheck.timeoutSeconds >= healthCheck.intervalSeconds) {
      throw new Error(
        `Health check timeout must be less than interval for target group ${targetGroupIndex}`
      );
    }

    if (healthCheck.healthyThresholdCount < 2 || healthCheck.healthyThresholdCount > 10) {
      throw new Error(
        `Healthy threshold count must be between 2 and 10 for target group ${targetGroupIndex}`
      );
    }

    if (healthCheck.unhealthyThresholdCount < 2 || healthCheck.unhealthyThresholdCount > 10) {
      throw new Error(
        `Unhealthy threshold count must be between 2 and 10 for target group ${targetGroupIndex}`
      );
    }
  }

  /**
   * Creates the provider-specific load balancer
   */
  protected createResource(): void {
    // Get the config from the base class
    const config = this.config as LoadBalancerConfig;

    // Create provider-specific load balancer
    switch (this.provider) {
      case CloudProvider.AWS:
        this.providerLoadBalancer = new AwsLoadBalancer(this, 'aws-alb', config);
        break;

      case CloudProvider.AZURE:
        this.providerLoadBalancer = new AzureLoadBalancer(this, 'azure-lb', config);
        break;

      case CloudProvider.GCP:
        this.providerLoadBalancer = new GcpLoadBalancer(this, 'gcp-lb', config);
        break;

      default:
        throw new Error(`Unsupported provider: ${this.provider}`);
    }
  }

  /**
   * Get the provider-specific resource ID
   */
  public getResourceId(): string {
    return this.providerLoadBalancer.getResourceId();
  }

  /**
   * Get the provider-specific resource ARN/URI
   */
  public getResourceArn(): string {
    return this.providerLoadBalancer.getResourceArn();
  }

  /**
   * Get load balancer output information
   */
  public getLoadBalancerOutput(): LoadBalancerOutput {
    if (!this.loadBalancerOutput) {
      this.loadBalancerOutput = this.providerLoadBalancer.getLoadBalancerOutput();
    }
    return this.loadBalancerOutput;
  }

  /**
   * Get the load balancer ARN/ID
   */
  public getLoadBalancerArn(): string {
    return this.getLoadBalancerOutput().loadBalancerArn;
  }

  /**
   * Get the load balancer name
   */
  public getLoadBalancerName(): string {
    return this.getLoadBalancerOutput().loadBalancerName;
  }

  /**
   * Get the load balancer DNS name
   */
  public getDnsName(): string {
    return this.getLoadBalancerOutput().dnsName;
  }

  /**
   * Get the load balancer type
   */
  public getLoadBalancerType(): string {
    return this.getLoadBalancerOutput().loadBalancerType;
  }

  /**
   * Get the load balancer scheme
   */
  public getScheme(): string {
    return this.getLoadBalancerOutput().scheme;
  }

  /**
   * Get the load balancer state
   */
  public getState(): string {
    return this.getLoadBalancerOutput().state;
  }

  /**
   * Get target groups
   */
  public getTargetGroups(): any[] {
    return this.getLoadBalancerOutput().targetGroups;
  }

  /**
   * Get listeners
   */
  public getListeners(): any[] {
    return this.getLoadBalancerOutput().listeners;
  }
}

// Re-export types for convenience
export { CloudProvider } from '../core/types';
export {
  LoadBalancerConfig,
  LoadBalancerOutput,
  LoadBalancerType,
  LoadBalancerScheme,
  ListenerConfig,
  TargetGroupConfig,
  HealthCheckConfig,
} from './loadbalancer-config';
