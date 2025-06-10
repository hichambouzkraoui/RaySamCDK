/**
 * Multi-Cloud CDK Library - DNS Deployment Example
 * 
 * This file demonstrates how to use the multi-cloud CDK library
 * to deploy DNS zones and records across AWS Route 53, Azure DNS, and GCP Cloud DNS.
 */

import { Construct } from "constructs";
import { App, TerraformStack } from "cdktf";
import { 
  // Core types
  CloudProvider,
  
  // DNS services
  DnsZone,
  DnsZoneType,
  DnsRecordType,
  RoutingPolicyType,
  HealthCheckType,
  
  // DNS configurations
  DnsZoneConfig,
  DnsRecordConfig,
  DnsHealthCheckConfig
} from "../src";

class DnsStack extends TerraformStack {
  constructor(scope: Construct, id: string) {
    super(scope, id);

    // Deploy DNS infrastructure across all three cloud providers
    this.deployAwsDns();
    this.deployAzureDns();
    this.deployGcpDns();
  }

  /**
   * Deploy DNS infrastructure to AWS Route 53
   */
  private deployAwsDns(): void {
    console.log("=== Deploying to AWS Route 53 ===");

    // 1. Create public DNS zone
    const awsPublicZone = new DnsZone(this, "aws-public-zone", {
      provider: CloudProvider.AWS,
      region: "us-east-1",
      name: "aws-public-dns-zone",
      domainName: "example-aws.com",
      zoneType: DnsZoneType.PUBLIC,
      comment: "Public DNS zone for AWS infrastructure",
      dnssec: {
        enabled: true
      },
      records: [
        {
          name: "www",
          type: DnsRecordType.A,
          values: ["1.2.3.4", "5.6.7.8"],
          ttl: 300,
          routingPolicy: {
            type: RoutingPolicyType.WEIGHTED,
            weight: 50
          },
          setIdentifier: "primary"
        },
        {
          name: "www",
          type: DnsRecordType.A,
          values: ["9.10.11.12"],
          ttl: 300,
          routingPolicy: {
            type: RoutingPolicyType.WEIGHTED,
            weight: 50
          },
          setIdentifier: "secondary"
        },
        {
          name: "api",
          type: DnsRecordType.A,
          values: ["13.14.15.16"],
          ttl: 300,
          routingPolicy: {
            type: RoutingPolicyType.LATENCY,
            region: "us-east-1"
          },
          setIdentifier: "us-east-1"
        },
        {
          name: "mail",
          type: DnsRecordType.MX,
          values: ["10 mail.example-aws.com"],
          ttl: 3600
        },
        {
          name: "@",
          type: DnsRecordType.TXT,
          values: ['"v=spf1 include:_spf.google.com ~all"'],
          ttl: 3600
        },
        {
          name: "cdn",
          type: DnsRecordType.CNAME,
          values: ["d123456.cloudfront.net"],
          ttl: 300
        }
      ],
      healthChecks: [
        {
          id: "www-health-check",
          type: HealthCheckType.HTTP,
          target: {
            fullyQualifiedDomainName: "www.example-aws.com",
            port: 80,
            resourcePath: "/health"
          },
          requestInterval: 30,
          failureThreshold: 3,
          measureLatency: true
        }
      ],
      tags: {
        Environment: "production",
        Service: "dns",
        Provider: "aws"
      }
    });

    // 2. Create private DNS zone
    const awsPrivateZone = new DnsZone(this, "aws-private-zone", {
      provider: CloudProvider.AWS,
      region: "us-east-1",
      name: "aws-private-dns-zone",
      domainName: "internal.example-aws.com",
      zoneType: DnsZoneType.PRIVATE,
      comment: "Private DNS zone for internal AWS resources",
      vpcAssociations: [
        {
          vpcId: "vpc-12345678",
          vpcRegion: "us-east-1",
          comment: "Main VPC association"
        }
      ],
      records: [
        {
          name: "database",
          type: DnsRecordType.A,
          values: ["10.0.1.100"],
          ttl: 300
        },
        {
          name: "cache",
          type: DnsRecordType.A,
          values: ["10.0.1.200"],
          ttl: 300
        },
        {
          name: "internal-api",
          type: DnsRecordType.A,
          values: ["10.0.1.50"],
          ttl: 300
        }
      ],
      tags: {
        Environment: "production",
        Service: "internal-dns",
        Provider: "aws"
      }
    });

    console.log(`✅ AWS Public Zone: ${awsPublicZone.getZoneId()}`);
    console.log(`✅ AWS Private Zone: ${awsPrivateZone.getZoneId()}`);
    console.log(`✅ AWS Name Servers: ${awsPublicZone.getNameServers().join(', ')}`);
  }

  /**
   * Deploy DNS infrastructure to Azure DNS
   */
  private deployAzureDns(): void {
    console.log("\n=== Deploying to Azure DNS ===");

    // 1. Create public DNS zone
    const azurePublicZone = new DnsZone(this, "azure-public-zone", {
      provider: CloudProvider.AZURE,
      region: "East US",
      name: "azure-public-dns-zone",
      domainName: "example-azure.com",
      zoneType: DnsZoneType.PUBLIC,
      comment: "Public DNS zone for Azure infrastructure",
      records: [
        {
          name: "www",
          type: DnsRecordType.A,
          values: ["20.1.2.3"],
          ttl: 3600
        },
        {
          name: "api",
          type: DnsRecordType.A,
          values: ["20.4.5.6"],
          ttl: 3600
        },
        {
          name: "mail",
          type: DnsRecordType.MX,
          values: ["10 mail.example-azure.com"],
          ttl: 3600
        },
        {
          name: "@",
          type: DnsRecordType.TXT,
          values: ['"MS=ms12345678"', '"v=spf1 include:spf.protection.outlook.com ~all"'],
          ttl: 3600
        },
        {
          name: "cdn",
          type: DnsRecordType.CNAME,
          values: ["example-azure.azureedge.net"],
          ttl: 3600
        }
      ],
      tags: {
        environment: "production",
        service: "dns",
        provider: "azure"
      }
    });

    // 2. Create private DNS zone
    const azurePrivateZone = new DnsZone(this, "azure-private-zone", {
      provider: CloudProvider.AZURE,
      region: "East US",
      name: "azure-private-dns-zone",
      domainName: "internal.example-azure.com",
      zoneType: DnsZoneType.PRIVATE,
      comment: "Private DNS zone for internal Azure resources",
      vpcAssociations: [
        {
          vpcId: "/subscriptions/sub-id/resourceGroups/rg/providers/Microsoft.Network/virtualNetworks/main-vnet",
          vpcRegion: "East US",
          comment: "Main VNet association"
        }
      ],
      records: [
        {
          name: "database",
          type: DnsRecordType.A,
          values: ["10.1.1.100"],
          ttl: 3600
        },
        {
          name: "storage",
          type: DnsRecordType.A,
          values: ["10.1.1.200"],
          ttl: 3600
        }
      ],
      tags: {
        environment: "production",
        service: "internal-dns",
        provider: "azure"
      }
    });

    console.log(`✅ Azure Public Zone: ${azurePublicZone.getZoneId()}`);
    console.log(`✅ Azure Private Zone: ${azurePrivateZone.getZoneId()}`);
    console.log(`✅ Azure Name Servers: ${azurePublicZone.getNameServers().join(', ')}`);
  }

  /**
   * Deploy DNS infrastructure to GCP Cloud DNS
   */
  private deployGcpDns(): void {
    console.log("\n=== Deploying to GCP Cloud DNS ===");

    // 1. Create public DNS zone
    const gcpPublicZone = new DnsZone(this, "gcp-public-zone", {
      provider: CloudProvider.GCP,
      region: "us-central1",
      name: "gcp-public-dns-zone",
      domainName: "example-gcp.com",
      zoneType: DnsZoneType.PUBLIC,
      comment: "Public DNS zone for GCP infrastructure",
      dnssec: {
        enabled: true
      },
      records: [
        {
          name: "www",
          type: DnsRecordType.A,
          values: ["35.1.2.3"],
          ttl: 300
        },
        {
          name: "api",
          type: DnsRecordType.A,
          values: ["35.4.5.6"],
          ttl: 300
        },
        {
          name: "mail",
          type: DnsRecordType.MX,
          values: ["10 mail.example-gcp.com"],
          ttl: 3600
        },
        {
          name: "@",
          type: DnsRecordType.TXT,
          values: ['"google-site-verification=abc123"', '"v=spf1 include:_spf.google.com ~all"'],
          ttl: 3600
        },
        {
          name: "cdn",
          type: DnsRecordType.CNAME,
          values: ["example-gcp.c.storage.googleapis.com"],
          ttl: 300
        }
      ],
      tags: {
        environment: "production",
        service: "dns",
        provider: "gcp"
      }
    });

    // 2. Create private DNS zone
    const gcpPrivateZone = new DnsZone(this, "gcp-private-zone", {
      provider: CloudProvider.GCP,
      region: "us-central1",
      name: "gcp-private-dns-zone",
      domainName: "internal.example-gcp.com",
      zoneType: DnsZoneType.PRIVATE,
      comment: "Private DNS zone for internal GCP resources",
      vpcAssociations: [
        {
          vpcId: "projects/project-id/global/networks/main-vpc",
          vpcRegion: "us-central1",
          comment: "Main VPC association"
        }
      ],
      records: [
        {
          name: "database",
          type: DnsRecordType.A,
          values: ["10.2.1.100"],
          ttl: 300
        },
        {
          name: "memcache",
          type: DnsRecordType.A,
          values: ["10.2.1.200"],
          ttl: 300
        }
      ],
      tags: {
        environment: "production",
        service: "internal-dns",
        provider: "gcp"
      }
    });

    console.log(`✅ GCP Public Zone: ${gcpPublicZone.getZoneId()}`);
    console.log(`✅ GCP Private Zone: ${gcpPrivateZone.getZoneId()}`);
    console.log(`✅ GCP Name Servers: ${gcpPublicZone.getNameServers().join(', ')}`);
  }
}

// Create and synthesize the stack
const app = new App();
new DnsStack(app, "dns-deployment");
app.synth();
