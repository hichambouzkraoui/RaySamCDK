/**
 * Multi-Cloud CDK Library - DNS Zone
 * 
 * This file contains the main DnsZone class that abstracts
 * DNS zones across AWS Route 53, Azure DNS, and GCP Cloud DNS.
 */

import { Construct } from "constructs";
import { BaseResource } from "../core/base-resource";
import { CloudProvider } from "../core/types";
import { 
  DnsZoneConfig, 
  DnsZoneOutput,
  DnsRecordConfig,
  DnsRecordOutput,
  DEFAULT_DNS_ZONE_CONFIG 
} from "./dns-config";
import { DEFAULT_REGIONS } from "../core/instance-mappings";

// Provider-specific implementations
import { AwsDnsZone } from "./providers/aws-dns";
import { AzureDnsZone } from "./providers/azure-dns";
import { GcpDnsZone } from "./providers/gcp-dns";

/**
 * Multi-cloud DNS zone abstraction
 * 
 * This class provides a unified interface for creating DNS zones
 * across AWS Route 53, Azure DNS, and GCP Cloud DNS.
 */
export class DnsZone extends BaseResource {
  private providerDns!: AwsDnsZone | AzureDnsZone | GcpDnsZone;
  private zoneOutput?: DnsZoneOutput;

  constructor(scope: Construct, id: string, config: DnsZoneConfig) {
    // Merge with defaults
    const mergedConfig = {
      ...DEFAULT_DNS_ZONE_CONFIG,
      ...config,
      // Ensure region is set
      region: config.region || DEFAULT_REGIONS[config.provider]
    } as DnsZoneConfig;

    super(scope, id, mergedConfig);
  }

  /**
   * Validates DNS zone-specific configuration
   */
  protected validateConfig(): void {
    super.validateConfig();
    
    // Get the config from the base class
    const config = this.config as DnsZoneConfig;
    
    // Validate domain name
    if (!config.domainName) {
      throw new Error("Domain name is required for DNS zone");
    }
    
    // Validate domain name format (basic validation)
    const domainRegex = /^[a-zA-Z0-9]([a-zA-Z0-9\-]{0,61}[a-zA-Z0-9])?(\.[a-zA-Z0-9]([a-zA-Z0-9\-]{0,61}[a-zA-Z0-9])?)*$/;
    if (!domainRegex.test(config.domainName)) {
      throw new Error(`Invalid domain name format: ${config.domainName}`);
    }
    
    // Validate DNS records
    if (config.records) {
      config.records.forEach((record, index) => {
        if (!record.name) {
          throw new Error(`DNS record ${index} must have a name`);
        }
        if (!record.type) {
          throw new Error(`DNS record ${record.name} must have a type`);
        }
        if (!record.values || record.values.length === 0) {
          throw new Error(`DNS record ${record.name} must have at least one value`);
        }
        
        // Validate TTL
        if (record.ttl !== undefined && (record.ttl < 0 || record.ttl > 2147483647)) {
          throw new Error(`DNS record ${record.name} TTL must be between 0 and 2147483647`);
        }
        
        // Validate record values based on type
        this.validateRecordValues(record);
      });
    }
    
    // Validate health checks
    if (config.healthChecks) {
      config.healthChecks.forEach((healthCheck, index) => {
        if (!healthCheck.id) {
          throw new Error(`Health check ${index} must have an ID`);
        }
        if (!healthCheck.type) {
          throw new Error(`Health check ${healthCheck.id} must have a type`);
        }
        if (!healthCheck.target) {
          throw new Error(`Health check ${healthCheck.id} must have a target`);
        }
      });
    }
    
    // Validate VPC associations for private zones
    if (config.zoneType === "private" && (!config.vpcAssociations || config.vpcAssociations.length === 0)) {
      console.warn("Private DNS zone should have at least one VPC association");
    }
  }

  /**
   * Validates DNS record values based on record type
   */
  private validateRecordValues(record: DnsRecordConfig): void {
    const { type, values } = record;
    
    switch (type) {
      case "A":
        values.forEach(value => {
          if (!/^(\d{1,3}\.){3}\d{1,3}$/.test(value)) {
            throw new Error(`Invalid A record value: ${value}`);
          }
        });
        break;
        
      case "AAAA":
        values.forEach(value => {
          if (!/^([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}$/.test(value)) {
            throw new Error(`Invalid AAAA record value: ${value}`);
          }
        });
        break;
        
      case "CNAME":
        if (values.length > 1) {
          throw new Error("CNAME record can only have one value");
        }
        break;
        
      case "MX":
        values.forEach(value => {
          if (!/^\d+\s+\S+$/.test(value)) {
            throw new Error(`Invalid MX record value: ${value}`);
          }
        });
        break;
        
      case "SRV":
        values.forEach(value => {
          if (!/^\d+\s+\d+\s+\d+\s+\S+$/.test(value)) {
            throw new Error(`Invalid SRV record value: ${value}`);
          }
        });
        break;
    }
  }

  /**
   * Creates the provider-specific DNS zone
   */
  protected createResource(): void {
    // Get the config from the base class
    const config = this.config as DnsZoneConfig;

    // Create provider-specific DNS zone
    switch (this.provider) {
      case CloudProvider.AWS:
        this.providerDns = new AwsDnsZone(this, "aws-route53", config);
        break;
        
      case CloudProvider.AZURE:
        this.providerDns = new AzureDnsZone(this, "azure-dns", config);
        break;
        
      case CloudProvider.GCP:
        this.providerDns = new GcpDnsZone(this, "gcp-dns", config);
        break;
        
      default:
        throw new Error(`Unsupported provider: ${this.provider}`);
    }
  }

  /**
   * Get the provider-specific resource ID
   */
  public getResourceId(): string {
    return this.providerDns.getResourceId();
  }

  /**
   * Get the provider-specific resource ARN/URI
   */
  public getResourceArn(): string {
    return this.providerDns.getResourceArn();
  }

  /**
   * Get DNS zone output information
   */
  public getZoneOutput(): DnsZoneOutput {
    if (!this.zoneOutput) {
      this.zoneOutput = this.providerDns.getZoneOutput();
    }
    return this.zoneOutput;
  }

  /**
   * Get the zone ID
   */
  public getZoneId(): string {
    return this.getZoneOutput().zoneId;
  }

  /**
   * Get the domain name
   */
  public getDomainName(): string {
    return this.getZoneOutput().domainName;
  }

  /**
   * Get name servers
   */
  public getNameServers(): string[] {
    return this.getZoneOutput().nameServers;
  }

  /**
   * Get zone ARN
   */
  public getZoneArn(): string {
    return this.getZoneOutput().arn;
  }

  /**
   * Create a DNS record in this zone
   */
  public createRecord(recordConfig: DnsRecordConfig): DnsRecordOutput {
    if ('createRecord' in this.providerDns) {
      return (this.providerDns as any).createRecord(recordConfig);
    } else {
      throw new Error(`Create record operation not supported for provider ${this.provider}`);
    }
  }

  /**
   * Update a DNS record in this zone
   */
  public updateRecord(recordId: string, recordConfig: Partial<DnsRecordConfig>): DnsRecordOutput {
    if ('updateRecord' in this.providerDns) {
      return (this.providerDns as any).updateRecord(recordId, recordConfig);
    } else {
      throw new Error(`Update record operation not supported for provider ${this.provider}`);
    }
  }

  /**
   * Delete a DNS record from this zone
   */
  public deleteRecord(recordId: string): void {
    if ('deleteRecord' in this.providerDns) {
      (this.providerDns as any).deleteRecord(recordId);
    } else {
      throw new Error(`Delete record operation not supported for provider ${this.provider}`);
    }
  }

  /**
   * List all DNS records in this zone
   */
  public listRecords(): DnsRecordOutput[] {
    if ('listRecords' in this.providerDns) {
      return (this.providerDns as any).listRecords();
    } else {
      throw new Error(`List records operation not supported for provider ${this.provider}`);
    }
  }

  /**
   * Test DNS resolution for a record
   */
  public testResolution(recordName: string, recordType: string): Promise<string[]> {
    if ('testResolution' in this.providerDns) {
      return (this.providerDns as any).testResolution(recordName, recordType);
    } else {
      throw new Error(`Test resolution operation not supported for provider ${this.provider}`);
    }
  }
}

// Re-export types for convenience
export { CloudProvider } from "../core/types";
export { 
  DnsZoneConfig, 
  DnsZoneOutput, 
  DnsRecordConfig, 
  DnsRecordOutput,
  DnsRecordType,
  DnsZoneType,
  RoutingPolicyType,
  HealthCheckType
} from "./dns-config";
