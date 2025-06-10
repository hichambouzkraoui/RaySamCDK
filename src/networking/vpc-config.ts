/**
 * Multi-Cloud CDK Library - VPC/Networking Configuration
 * 
 * This file defines the configuration interfaces and types
 * for VPC/Virtual Network abstractions across cloud providers.
 */

import { BaseResourceConfig } from "../core/types";

/**
 * Configuration for Virtual Private Cloud / Virtual Network
 */
export interface VpcConfig extends BaseResourceConfig {
  /** CIDR block for the VPC */
  cidrBlock: string;
  
  /** Enable DNS hostnames */
  enableDnsHostnames?: boolean;
  
  /** Enable DNS resolution */
  enableDnsSupport?: boolean;
  
  /** Subnets to create within the VPC */
  subnets?: SubnetConfig[];
  
  /** Internet gateway configuration */
  internetGateway?: InternetGatewayConfig;
  
  /** NAT gateway configuration */
  natGateway?: NatGatewayConfig;
  
  /** VPN gateway configuration */
  vpnGateway?: VpnGatewayConfig;
}

/**
 * Subnet configuration
 */
export interface SubnetConfig {
  /** Subnet name */
  name: string;
  
  /** CIDR block for the subnet */
  cidrBlock: string;
  
  /** Availability zone */
  availabilityZone?: string;
  
  /** Whether this is a public subnet */
  isPublic?: boolean;
  
  /** Route table configuration */
  routeTable?: RouteTableConfig;
}

/**
 * Internet Gateway configuration
 */
export interface InternetGatewayConfig {
  /** Whether to create an internet gateway */
  enabled: boolean;
  
  /** Custom name for the internet gateway */
  name?: string;
}

/**
 * NAT Gateway configuration
 */
export interface NatGatewayConfig {
  /** Whether to create NAT gateways */
  enabled: boolean;
  
  /** Number of NAT gateways (for high availability) */
  count?: number;
  
  /** Subnets to place NAT gateways in */
  subnetNames?: string[];
}

/**
 * VPN Gateway configuration
 */
export interface VpnGatewayConfig {
  /** Whether to create a VPN gateway */
  enabled: boolean;
  
  /** VPN type */
  type?: "ipsec" | "ssl";
  
  /** BGP ASN */
  bgpAsn?: number;
}

/**
 * Route table configuration
 */
export interface RouteTableConfig {
  /** Route table name */
  name: string;
  
  /** Routes to add */
  routes?: RouteConfig[];
}

/**
 * Route configuration
 */
export interface RouteConfig {
  /** Destination CIDR block */
  destinationCidrBlock: string;
  
  /** Target type */
  targetType: "internet-gateway" | "nat-gateway" | "vpc-peering" | "vpn-gateway";
  
  /** Target ID */
  targetId?: string;
}

/**
 * Security Group configuration
 */
export interface SecurityGroupConfig {
  /** Security group name */
  name: string;
  
  /** Description */
  description?: string;
  
  /** Ingress rules */
  ingressRules?: SecurityGroupRule[];
  
  /** Egress rules */
  egressRules?: SecurityGroupRule[];
}

/**
 * Security Group rule
 */
export interface SecurityGroupRule {
  /** Protocol */
  protocol: "tcp" | "udp" | "icmp" | "all";
  
  /** Port range start */
  fromPort?: number;
  
  /** Port range end */
  toPort?: number;
  
  /** Source/destination CIDR blocks */
  cidrBlocks?: string[];
  
  /** Source/destination security group IDs */
  securityGroupIds?: string[];
  
  /** Description */
  description?: string;
}

/**
 * VPC output information
 */
export interface VpcOutput {
  /** VPC ID */
  vpcId: string;
  
  /** VPC CIDR block */
  cidrBlock: string;
  
  /** Subnet IDs mapped by name */
  subnetIds: Record<string, string>;
  
  /** Internet gateway ID */
  internetGatewayId?: string;
  
  /** NAT gateway IDs */
  natGatewayIds?: string[];
  
  /** VPN gateway ID */
  vpnGatewayId?: string;
  
  /** Default security group ID */
  defaultSecurityGroupId: string;
  
  /** Route table IDs mapped by name */
  routeTableIds: Record<string, string>;
  
  /** VPC ARN/URI */
  arn: string;
}

/**
 * Default VPC configuration
 */
export const DEFAULT_VPC_CONFIG: Partial<VpcConfig> = {
  enableDnsHostnames: true,
  enableDnsSupport: true,
  internetGateway: {
    enabled: true
  },
  subnets: [
    {
      name: "public-subnet-1",
      cidrBlock: "10.0.1.0/24",
      isPublic: true
    },
    {
      name: "private-subnet-1", 
      cidrBlock: "10.0.2.0/24",
      isPublic: false
    }
  ]
};
