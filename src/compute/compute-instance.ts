/**
 * Multi-Cloud CDK Library - Compute Instance
 *
 * This file contains the main ComputeInstance class that abstracts
 * compute instances across AWS EC2, Azure VMs, and GCP Compute Engine.
 */

import { Construct } from 'constructs';
import { BaseResource } from '../core/base-resource';
import { CloudProvider } from '../core/types';
import {
  ComputeInstanceConfig,
  ComputeInstanceOutput,
  DEFAULT_COMPUTE_CONFIG,
} from './compute-config';
import {
  getInstanceType,
  getOSImage,
  isRegionSupported,
  DEFAULT_REGIONS,
} from '../core/instance-mappings';

// Provider-specific implementations
import { AwsComputeInstance } from './providers/aws-compute';
import { AzureComputeInstance } from './providers/azure-compute';
import { GcpComputeInstance } from './providers/gcp-compute';

/**
 * Multi-cloud compute instance abstraction
 *
 * This class provides a unified interface for creating compute instances
 * across AWS EC2, Azure Virtual Machines, and GCP Compute Engine.
 */
export class ComputeInstance extends BaseResource {
  private providerInstance!: AwsComputeInstance | AzureComputeInstance | GcpComputeInstance;
  private instanceOutput?: ComputeInstanceOutput;

  constructor(scope: Construct, id: string, config: ComputeInstanceConfig) {
    // Merge with defaults
    const mergedConfig = {
      ...DEFAULT_COMPUTE_CONFIG,
      ...config,
      // Ensure region is set
      region: config.region || DEFAULT_REGIONS[config.provider],
    } as ComputeInstanceConfig;

    super(scope, id, mergedConfig);
  }

  /**
   * Validates compute-specific configuration
   */
  protected validateConfig(): void {
    super.validateConfig();

    // Get the config from the base class since computeConfig might not be set yet
    const config = this.config as ComputeInstanceConfig;

    // Validate region support
    if (!isRegionSupported(this.provider, this.region)) {
      throw new Error(`Region ${this.region} is not supported for provider ${this.provider}`);
    }

    // Validate instance type
    if (!config.instanceType) {
      throw new Error('Instance type is required');
    }

    // Validate image configuration
    if (!config.imageId && !config.operatingSystem) {
      throw new Error('Either imageId or operatingSystem must be specified');
    }

    // Validate auth configuration for Linux instances
    if (
      config.operatingSystem !== 'windows-server' &&
      !config.auth?.sshKeyName &&
      !config.auth?.sshPublicKey
    ) {
      console.warn('No SSH key specified for Linux instance. You may not be able to connect.');
    }
  }

  /**
   * Creates the provider-specific compute instance
   */
  protected createResource(): void {
    // Get the config from the base class since computeConfig might not be set yet
    const config = this.config as ComputeInstanceConfig;

    // Resolve instance type
    const instanceType = getInstanceType(this.provider, config.instanceType);

    // Resolve image ID if not provided
    let imageId = config.imageId;
    if (!imageId && config.operatingSystem) {
      imageId = getOSImage(this.provider, config.operatingSystem, this.region);
    }

    // Update config with resolved values
    const resolvedConfig = {
      ...config,
      instanceType,
      imageId: imageId!,
    };

    // Create provider-specific instance
    switch (this.provider) {
      case CloudProvider.AWS:
        this.providerInstance = new AwsComputeInstance(this, 'aws-instance', resolvedConfig);
        break;

      case CloudProvider.AZURE:
        this.providerInstance = new AzureComputeInstance(this, 'azure-instance', resolvedConfig);
        break;

      case CloudProvider.GCP:
        this.providerInstance = new GcpComputeInstance(this, 'gcp-instance', resolvedConfig);
        break;

      default:
        throw new Error(`Unsupported provider: ${this.provider}`);
    }
  }

  /**
   * Get the provider-specific resource ID
   */
  public getResourceId(): string {
    return this.providerInstance.getResourceId();
  }

  /**
   * Get the provider-specific resource ARN/URI
   */
  public getResourceArn(): string {
    return this.providerInstance.getResourceArn();
  }

  /**
   * Get instance output information
   */
  public getInstanceOutput(): ComputeInstanceOutput {
    if (!this.instanceOutput) {
      this.instanceOutput = this.providerInstance.getInstanceOutput();
    }
    return this.instanceOutput;
  }

  /**
   * Get the public IP address of the instance
   */
  public getPublicIp(): string | undefined {
    return this.getInstanceOutput().publicIp;
  }

  /**
   * Get the private IP address of the instance
   */
  public getPrivateIp(): string {
    return this.getInstanceOutput().privateIp;
  }

  /**
   * Get the instance ID
   */
  public getInstanceId(): string {
    return this.getInstanceOutput().instanceId;
  }

  /**
   * Get the instance state
   */
  public getInstanceState(): string {
    return this.getInstanceOutput().state;
  }

  /**
   * Get the instance type
   */
  public getInstanceType(): string {
    return this.getInstanceOutput().instanceType;
  }

  /**
   * Get the image ID used
   */
  public getImageId(): string {
    return this.getInstanceOutput().imageId;
  }

  /**
   * Get security group IDs
   */
  public getSecurityGroups(): string[] {
    return this.getInstanceOutput().securityGroups;
  }

  /**
   * Get the subnet ID
   */
  public getSubnetId(): string | undefined {
    return this.getInstanceOutput().subnetId;
  }

  /**
   * Get the VPC ID
   */
  public getVpcId(): string | undefined {
    return this.getInstanceOutput().vpcId;
  }

  /**
   * Start the instance (if supported by provider)
   */
  public start(): void {
    if ('start' in this.providerInstance) {
      (this.providerInstance as any).start();
    } else {
      throw new Error(`Start operation not supported for provider ${this.provider}`);
    }
  }

  /**
   * Stop the instance (if supported by provider)
   */
  public stop(): void {
    if ('stop' in this.providerInstance) {
      (this.providerInstance as any).stop();
    } else {
      throw new Error(`Stop operation not supported for provider ${this.provider}`);
    }
  }

  /**
   * Restart the instance (if supported by provider)
   */
  public restart(): void {
    if ('restart' in this.providerInstance) {
      (this.providerInstance as any).restart();
    } else {
      throw new Error(`Restart operation not supported for provider ${this.provider}`);
    }
  }
}

// Re-export types for convenience
export { CloudProvider } from '../core/types';
export { ComputeInstanceConfig, ComputeInstanceOutput } from './compute-config';
export { StandardInstanceSize, OperatingSystem } from '../core/types';
