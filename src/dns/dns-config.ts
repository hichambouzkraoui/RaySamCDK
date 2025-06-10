/**
 * Multi-Cloud CDK Library - DNS Configuration
 * 
 * This file defines the configuration interfaces and types
 * for DNS abstractions across cloud providers.
 */

import { BaseResourceConfig } from "../core/types";

/**
 * Configuration for DNS Zones (Route 53, Azure DNS, Cloud DNS)
 */
export interface DnsZoneConfig extends BaseResourceConfig {
  /** Domain name for the DNS zone */
  domainName: string;
  
  /** Zone type */
  zoneType?: DnsZoneType;
  
  /** Comment/description for the zone */
  comment?: string;
  
  /** DNS records to create */
  records?: DnsRecordConfig[];
  
  /** DNSSEC configuration */
  dnssec?: DnssecConfig;
  
  /** Health check configuration */
  healthChecks?: HealthCheckConfig[];
  
  /** Traffic policy configuration */
  trafficPolicy?: TrafficPolicyConfig;
  
  /** Delegation set ID (for Route 53) */
  delegationSetId?: string;
  
  /** VPC associations (for private zones) */
  vpcAssociations?: VpcAssociationConfig[];
}

/**
 * DNS zone types
 */
export enum DnsZoneType {
  PUBLIC = "public",
  PRIVATE = "private"
}

/**
 * DNS record configuration
 */
export interface DnsRecordConfig {
  /** Record name */
  name: string;
  
  /** Record type */
  type: DnsRecordType;
  
  /** Record values */
  values: string[];
  
  /** TTL in seconds */
  ttl?: number;
  
  /** Routing policy */
  routingPolicy?: RoutingPolicyConfig;
  
  /** Health check ID */
  healthCheckId?: string;
  
  /** Set identifier (for weighted/latency routing) */
  setIdentifier?: string;
  
  /** Alias configuration */
  alias?: AliasConfig;
}

/**
 * DNS record types
 */
export enum DnsRecordType {
  A = "A",
  AAAA = "AAAA",
  CNAME = "CNAME",
  MX = "MX",
  NS = "NS",
  PTR = "PTR",
  SOA = "SOA",
  SRV = "SRV",
  TXT = "TXT",
  CAA = "CAA"
}

/**
 * Routing policy configuration
 */
export interface RoutingPolicyConfig {
  /** Routing policy type */
  type: RoutingPolicyType;
  
  /** Weight (for weighted routing) */
  weight?: number;
  
  /** Region (for latency-based routing) */
  region?: string;
  
  /** Geolocation configuration */
  geolocation?: GeolocationConfig;
  
  /** Failover configuration */
  failover?: FailoverConfig;
  
  /** Multi-value answer configuration */
  multiValueAnswer?: boolean;
}

/**
 * Routing policy types
 */
export enum RoutingPolicyType {
  SIMPLE = "simple",
  WEIGHTED = "weighted",
  LATENCY = "latency",
  FAILOVER = "failover",
  GEOLOCATION = "geolocation",
  GEOPROXIMITY = "geoproximity",
  MULTIVALUE = "multivalue"
}

/**
 * Geolocation configuration
 */
export interface GeolocationConfig {
  /** Continent code */
  continentCode?: string;
  
  /** Country code */
  countryCode?: string;
  
  /** Subdivision code */
  subdivisionCode?: string;
}

/**
 * Failover configuration
 */
export interface FailoverConfig {
  /** Failover type */
  type: "PRIMARY" | "SECONDARY";
}

/**
 * Alias configuration
 */
export interface AliasConfig {
  /** Target DNS name */
  dnsName: string;
  
  /** Target zone ID */
  zoneId: string;
  
  /** Evaluate target health */
  evaluateTargetHealth?: boolean;
}

/**
 * DNSSEC configuration
 */
export interface DnssecConfig {
  /** Enable DNSSEC */
  enabled: boolean;
  
  /** Key signing key configuration */
  kskConfig?: KskConfig;
  
  /** Zone signing key configuration */
  zskConfig?: ZskConfig;
}

/**
 * Key signing key configuration
 */
export interface KskConfig {
  /** Algorithm */
  algorithm: number;
  
  /** Key length */
  keyLength: number;
  
  /** Key type */
  keyType: "KSK" | "ZSK";
}

/**
 * Zone signing key configuration
 */
export interface ZskConfig {
  /** Algorithm */
  algorithm: number;
  
  /** Key length */
  keyLength: number;
  
  /** Key type */
  keyType: "KSK" | "ZSK";
}

/**
 * Health check configuration
 */
export interface HealthCheckConfig {
  /** Health check ID */
  id: string;
  
  /** Health check type */
  type: HealthCheckType;
  
  /** Target configuration */
  target: HealthCheckTarget;
  
  /** Request interval in seconds */
  requestInterval?: number;
  
  /** Failure threshold */
  failureThreshold?: number;
  
  /** Measure latency */
  measureLatency?: boolean;
  
  /** Inverted health check */
  inverted?: boolean;
  
  /** Disabled */
  disabled?: boolean;
  
  /** Health checker regions */
  regions?: string[];
  
  /** Alarm identifier */
  alarmIdentifier?: AlarmIdentifier;
  
  /** Child health checks */
  childHealthChecks?: string[];
  
  /** CloudWatch alarm region */
  cloudWatchAlarmRegion?: string;
  
  /** Insufficient data health status */
  insufficientDataHealthStatus?: "Failure" | "LastKnownStatus" | "Success";
}

/**
 * Health check types
 */
export enum HealthCheckType {
  HTTP = "HTTP",
  HTTPS = "HTTPS",
  HTTP_STR_MATCH = "HTTP_STR_MATCH",
  HTTPS_STR_MATCH = "HTTPS_STR_MATCH",
  TCP = "TCP",
  CALCULATED = "CALCULATED",
  CLOUDWATCH_METRIC = "CLOUDWATCH_METRIC"
}

/**
 * Health check target
 */
export interface HealthCheckTarget {
  /** IP address or FQDN */
  ipAddress?: string;
  
  /** FQDN */
  fullyQualifiedDomainName?: string;
  
  /** Port */
  port?: number;
  
  /** Resource path */
  resourcePath?: string;
  
  /** Search string */
  searchString?: string;
}

/**
 * Alarm identifier
 */
export interface AlarmIdentifier {
  /** Alarm name */
  name: string;
  
  /** Region */
  region: string;
}

/**
 * Traffic policy configuration
 */
export interface TrafficPolicyConfig {
  /** Policy ID */
  id: string;
  
  /** Policy version */
  version: number;
  
  /** Policy document */
  document: string;
  
  /** Policy name */
  name: string;
  
  /** Policy type */
  type: string;
}

/**
 * VPC association configuration
 */
export interface VpcAssociationConfig {
  /** VPC ID */
  vpcId: string;
  
  /** VPC region */
  vpcRegion: string;
  
  /** Comment */
  comment?: string;
}

/**
 * DNS zone output information
 */
export interface DnsZoneOutput {
  /** Zone ID */
  zoneId: string;
  
  /** Domain name */
  domainName: string;
  
  /** Name servers */
  nameServers: string[];
  
  /** Zone ARN/URI */
  arn: string;
  
  /** Zone type */
  zoneType: string;
  
  /** Record count */
  recordCount: number;
  
  /** DNSSEC status */
  dnssecStatus?: string;
  
  /** Creation time */
  creationTime: string;
  
  /** Comment */
  comment?: string;
}

/**
 * DNS record output information
 */
export interface DnsRecordOutput {
  /** Record ID */
  recordId: string;
  
  /** Record name */
  name: string;
  
  /** Record type */
  type: string;
  
  /** Record values */
  values: string[];
  
  /** TTL */
  ttl: number;
  
  /** Zone ID */
  zoneId: string;
  
  /** FQDN */
  fqdn: string;
}

/**
 * Default DNS zone configuration
 */
export const DEFAULT_DNS_ZONE_CONFIG: Partial<DnsZoneConfig> = {
  zoneType: DnsZoneType.PUBLIC,
  dnssec: {
    enabled: false
  }
};
