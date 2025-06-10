/**
 * Multi-Cloud CDK Library - VPC/Virtual Network
 * 
 * This file contains the main VPC class that abstracts
 * Virtual Private Clouds across AWS VPC, Azure Virtual Networks, and GCP VPC.
 */

import { Construct } from "constructs";
import { BaseResource } from "../core/base-resource";
import { CloudProvider } from "../core/types";
import { 
  VpcConfig, 
  VpcOutput, 
  DEFAULT_VPC_CONFIG 
} from "./vpc-config";
import { DEFAULT_REGIONS } from "../core/instance-mappings";

// Provider-specific implementations
import { AwsVpc } from "./providers/aws-vpc";
import { AzureVpc } from "./providers/azure-vpc";
import { GcpVpc } from "./providers/gcp-vpc";

/**
 * Multi-cloud VPC/Virtual Network abstraction
 * 
 * This class provides a unified interface for creating VPCs/Virtual Networks
 * across AWS VPC, Azure Virtual Networks, and GCP VPC.
 */
export class Vpc extends BaseResource {
  private providerVpc!: AwsVpc | AzureVpc | GcpVpc;
  private vpcOutput?: VpcOutput;

  constructor(scope: Construct, id: string, config: VpcConfig) {
    // Merge with defaults
    const mergedConfig = {
      ...DEFAULT_VPC_CONFIG,
      ...config,
      // Ensure region is set
      region: config.region || DEFAULT_REGIONS[config.provider]
    } as VpcConfig;

    super(scope, id, mergedConfig);
  }

  /**
   * Validates VPC-specific configuration
   */
  protected validateConfig(): void {
    super.validateConfig();
    
    // Get the config from the base class
    const config = this.config as VpcConfig;
    
    // Validate CIDR block
    if (!config.cidrBlock) {
      throw new Error("CIDR block is required for VPC");
    }
    
    // Validate CIDR format (basic validation)
    const cidrRegex = /^(\d{1,3}\.){3}\d{1,3}\/\d{1,2}$/;
    if (!cidrRegex.test(config.cidrBlock)) {
      throw new Error(`Invalid CIDR block format: ${config.cidrBlock}`);
    }
    
    // Validate subnet configurations
    if (config.subnets) {
      config.subnets.forEach((subnet, index) => {
        if (!subnet.name) {
          throw new Error(`Subnet ${index} must have a name`);
        }
        if (!subnet.cidrBlock) {
          throw new Error(`Subnet ${subnet.name} must have a CIDR block`);
        }
        if (!cidrRegex.test(subnet.cidrBlock)) {
          throw new Error(`Invalid CIDR block format for subnet ${subnet.name}: ${subnet.cidrBlock}`);
        }
      });
    }
  }

  /**
   * Creates the provider-specific VPC
   */
  protected createResource(): void {
    // Get the config from the base class
    const config = this.config as VpcConfig;

    // Create provider-specific VPC
    switch (this.provider) {
      case CloudProvider.AWS:
        this.providerVpc = new AwsVpc(this, "aws-vpc", config);
        break;
        
      case CloudProvider.AZURE:
        this.providerVpc = new AzureVpc(this, "azure-vnet", config);
        break;
        
      case CloudProvider.GCP:
        this.providerVpc = new GcpVpc(this, "gcp-vpc", config);
        break;
        
      default:
        throw new Error(`Unsupported provider: ${this.provider}`);
    }
  }

  /**
   * Get the provider-specific resource ID
   */
  public getResourceId(): string {
    return this.providerVpc.getResourceId();
  }

  /**
   * Get the provider-specific resource ARN/URI
   */
  public getResourceArn(): string {
    return this.providerVpc.getResourceArn();
  }

  /**
   * Get VPC output information
   */
  public getVpcOutput(): VpcOutput {
    if (!this.vpcOutput) {
      this.vpcOutput = this.providerVpc.getVpcOutput();
    }
    return this.vpcOutput;
  }

  /**
   * Get the VPC ID
   */
  public getVpcId(): string {
    return this.getVpcOutput().vpcId;
  }

  /**
   * Get subnet IDs
   */
  public getSubnetIds(): Record<string, string> {
    return this.getVpcOutput().subnetIds;
  }

  /**
   * Get a specific subnet ID by name
   */
  public getSubnetId(subnetName: string): string {
    const subnetIds = this.getSubnetIds();
    const subnetId = subnetIds[subnetName];
    if (!subnetId) {
      throw new Error(`Subnet '${subnetName}' not found`);
    }
    return subnetId;
  }

  /**
   * Get the internet gateway ID
   */
  public getInternetGatewayId(): string | undefined {
    return this.getVpcOutput().internetGatewayId;
  }

  /**
   * Get NAT gateway IDs
   */
  public getNatGatewayIds(): string[] {
    return this.getVpcOutput().natGatewayIds || [];
  }

  /**
   * Get the default security group ID
   */
  public getDefaultSecurityGroupId(): string {
    return this.getVpcOutput().defaultSecurityGroupId;
  }

  /**
   * Get route table IDs
   */
  public getRouteTableIds(): Record<string, string> {
    return this.getVpcOutput().routeTableIds;
  }

  /**
   * Get CIDR block
   */
  public getCidrBlock(): string {
    return this.getVpcOutput().cidrBlock;
  }
}

// Re-export types for convenience
export { CloudProvider } from "../core/types";
export { VpcConfig, VpcOutput, SecurityGroupConfig, SubnetConfig } from "./vpc-config";
