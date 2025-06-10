// Copyright (c) HashiCorp, Inc
// SPDX-License-Identifier: MPL-2.0

import { Testing } from "cdktf";
import "cdktf/lib/testing/adapters/jest";
import {
  DnsZone,
  CloudProvider,
  DnsZoneType,
  DnsRecordType,
} from "../../src";

describe("DnsZone", () => {
  describe("AWS Route 53", () => {
    it("should create basic AWS Route 53 zone", () => {
      const dnsZone = Testing.synthScope((scope) => {
        return new DnsZone(scope, "test-aws-dns", {
          provider: CloudProvider.AWS,
          region: "us-east-1",
          domainName: "example.com",
          zoneType: DnsZoneType.PUBLIC,
          records: [
            {
              name: "www",
              type: DnsRecordType.A,
              values: ["1.2.3.4"],
              ttl: 300,
            },
          ],
        });
      });

      expect(dnsZone).toBeDefined();
      expect(dnsZone.getProvider()).toBe(CloudProvider.AWS);
      expect(dnsZone.getRegion()).toBe("us-east-1");
      expect(dnsZone.getDomainName()).toBe("example.com");
      expect(dnsZone.getZoneType()).toBe(DnsZoneType.PUBLIC);
    });

    it("should create AWS Route 53 zone with multiple record types", () => {
      const dnsZone = Testing.synthScope((scope) => {
        return new DnsZone(scope, "test-aws-dns-multi", {
          provider: CloudProvider.AWS,
          region: "us-east-1",
          domainName: "multi-example.com",
          zoneType: DnsZoneType.PUBLIC,
          records: [
            {
              name: "@",
              type: DnsRecordType.A,
              values: ["192.0.2.1"],
              ttl: 300,
            },
            {
              name: "www",
              type: DnsRecordType.CNAME,
              values: ["multi-example.com"],
              ttl: 300,
            },
            {
              name: "@",
              type: DnsRecordType.MX,
              values: ["10 mail.multi-example.com"],
              ttl: 3600,
            },
            {
              name: "@",
              type: DnsRecordType.TXT,
              values: ["v=spf1 include:_spf.google.com ~all"],
              ttl: 300,
            },
            {
              name: "api",
              type: DnsRecordType.AAAA,
              values: ["2001:db8::1"],
              ttl: 300,
            },
          ],
          tags: {
            Environment: "production",
            Team: "infrastructure",
          },
        });
      });

      expect(dnsZone).toBeDefined();
      const records = dnsZone.getRecords();
      expect(records).toHaveLength(5);
    });

    it("should create AWS Route 53 private zone", () => {
      const dnsZone = Testing.synthScope((scope) => {
        return new DnsZone(scope, "test-aws-private-dns", {
          provider: CloudProvider.AWS,
          region: "us-east-1",
          domainName: "internal.example.com",
          zoneType: DnsZoneType.PRIVATE,
          vpcAssociations: [
            {
              vpcId: "vpc-12345678",
              vpcRegion: "us-east-1",
            },
            {
              vpcId: "vpc-87654321",
              vpcRegion: "us-west-2",
            },
          ],
          records: [
            {
              name: "db",
              type: DnsRecordType.A,
              values: ["10.0.1.100"],
              ttl: 300,
            },
            {
              name: "cache",
              type: DnsRecordType.A,
              values: ["10.0.2.100"],
              ttl: 300,
            },
          ],
        });
      });

      expect(dnsZone).toBeDefined();
      expect(dnsZone.getZoneType()).toBe(DnsZoneType.PRIVATE);
    });

    it("should handle AWS Route 53 health checks", () => {
      const dnsZone = Testing.synthScope((scope) => {
        return new DnsZone(scope, "test-aws-health-checks", {
          provider: CloudProvider.AWS,
          region: "us-east-1",
          domainName: "health.example.com",
          zoneType: DnsZoneType.PUBLIC,
          records: [
            {
              name: "api",
              type: DnsRecordType.A,
              values: ["1.2.3.4"],
              ttl: 60,
              healthCheck: {
                enabled: true,
                type: "HTTP",
                resourcePath: "/health",
                port: 80,
                requestInterval: 30,
                failureThreshold: 3,
              },
            },
          ],
        });
      });

      expect(dnsZone).toBeDefined();
    });
  });

  describe("Azure DNS", () => {
    it("should create basic Azure DNS zone", () => {
      const dnsZone = Testing.synthScope((scope) => {
        return new DnsZone(scope, "test-azure-dns", {
          provider: CloudProvider.AZURE,
          region: "East US",
          domainName: "azure-example.com",
          zoneType: DnsZoneType.PUBLIC,
          metadata: {
            resourceGroupName: "rg-dns",
          },
        });
      });

      expect(dnsZone).toBeDefined();
      expect(dnsZone.getProvider()).toBe(CloudProvider.AZURE);
      expect(dnsZone.getRegion()).toBe("East US");
      expect(dnsZone.getDomainName()).toBe("azure-example.com");
    });

    it("should create Azure DNS zone with records", () => {
      const dnsZone = Testing.synthScope((scope) => {
        return new DnsZone(scope, "test-azure-dns-records", {
          provider: CloudProvider.AZURE,
          region: "West Europe",
          domainName: "azure-records.com",
          zoneType: DnsZoneType.PUBLIC,
          records: [
            {
              name: "@",
              type: DnsRecordType.A,
              values: ["203.0.113.1"],
              ttl: 3600,
            },
            {
              name: "www",
              type: DnsRecordType.CNAME,
              values: ["azure-records.com"],
              ttl: 3600,
            },
            {
              name: "@",
              type: DnsRecordType.MX,
              values: ["10 mail.azure-records.com"],
              ttl: 3600,
            },
          ],
          metadata: {
            resourceGroupName: "rg-dns-records",
          },
          tags: {
            environment: "production",
            service: "web",
          },
        });
      });

      expect(dnsZone).toBeDefined();
    });

    it("should create Azure Private DNS zone", () => {
      const dnsZone = Testing.synthScope((scope) => {
        return new DnsZone(scope, "test-azure-private-dns", {
          provider: CloudProvider.AZURE,
          region: "East US",
          domainName: "private.azure.local",
          zoneType: DnsZoneType.PRIVATE,
          vnetLinks: [
            {
              vnetId: "/subscriptions/sub-id/resourceGroups/rg-network/providers/Microsoft.Network/virtualNetworks/vnet-main",
              registrationEnabled: true,
            },
          ],
          records: [
            {
              name: "app",
              type: DnsRecordType.A,
              values: ["10.1.0.100"],
              ttl: 300,
            },
          ],
          metadata: {
            resourceGroupName: "rg-private-dns",
          },
        });
      });

      expect(dnsZone).toBeDefined();
      expect(dnsZone.getZoneType()).toBe(DnsZoneType.PRIVATE);
    });
  });

  describe("GCP Cloud DNS", () => {
    it("should create basic GCP Cloud DNS zone", () => {
      const dnsZone = Testing.synthScope((scope) => {
        return new DnsZone(scope, "test-gcp-dns", {
          provider: CloudProvider.GCP,
          region: "us-central1",
          domainName: "gcp-example.com",
          zoneType: DnsZoneType.PUBLIC,
          dnssec: { enabled: true },
          metadata: {
            projectId: "my-gcp-project",
          },
        });
      });

      expect(dnsZone).toBeDefined();
      expect(dnsZone.getProvider()).toBe(CloudProvider.GCP);
      expect(dnsZone.getRegion()).toBe("us-central1");
      expect(dnsZone.getDomainName()).toBe("gcp-example.com");
    });

    it("should create GCP Cloud DNS zone with records", () => {
      const dnsZone = Testing.synthScope((scope) => {
        return new DnsZone(scope, "test-gcp-dns-records", {
          provider: CloudProvider.GCP,
          region: "europe-west1",
          domainName: "gcp-records.com",
          zoneType: DnsZoneType.PUBLIC,
          records: [
            {
              name: "gcp-records.com.",
              type: DnsRecordType.A,
              values: ["198.51.100.1"],
              ttl: 300,
            },
            {
              name: "www.gcp-records.com.",
              type: DnsRecordType.CNAME,
              values: ["gcp-records.com."],
              ttl: 300,
            },
            {
              name: "gcp-records.com.",
              type: DnsRecordType.MX,
              values: ["10 mail.gcp-records.com."],
              ttl: 3600,
            },
            {
              name: "_dmarc.gcp-records.com.",
              type: DnsRecordType.TXT,
              values: ["v=DMARC1; p=quarantine; rua=mailto:dmarc@gcp-records.com"],
              ttl: 3600,
            },
          ],
          dnssec: {
            enabled: true,
            nonExistence: "nsec3",
          },
          metadata: {
            projectId: "my-gcp-project",
            description: "DNS zone for GCP records example",
            labels: {
              environment: "production",
              team: "platform",
            },
          },
        });
      });

      expect(dnsZone).toBeDefined();
    });

    it("should create GCP Private DNS zone", () => {
      const dnsZone = Testing.synthScope((scope) => {
        return new DnsZone(scope, "test-gcp-private-dns", {
          provider: CloudProvider.GCP,
          region: "us-central1",
          domainName: "private.gcp.local.",
          zoneType: DnsZoneType.PRIVATE,
          privateVisibilityConfig: {
            networks: [
              {
                networkUrl: "projects/my-project/global/networks/default",
              },
              {
                networkUrl: "projects/my-project/global/networks/private-network",
              },
            ],
          },
          records: [
            {
              name: "database.private.gcp.local.",
              type: DnsRecordType.A,
              values: ["10.128.0.100"],
              ttl: 300,
            },
            {
              name: "cache.private.gcp.local.",
              type: DnsRecordType.A,
              values: ["10.128.0.200"],
              ttl: 300,
            },
          ],
          metadata: {
            projectId: "my-gcp-project",
            description: "Private DNS zone for internal services",
          },
        });
      });

      expect(dnsZone).toBeDefined();
      expect(dnsZone.getZoneType()).toBe(DnsZoneType.PRIVATE);
    });
  });

  describe("Validation", () => {
    it("should throw error for invalid domain name", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new DnsZone(scope, "test-invalid-domain", {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            domainName: "invalid..domain..name",
          });
        });
      }).toThrow("Invalid domain name format");
    });

    it("should throw error for missing domain name", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new DnsZone(scope, "test-missing-domain", {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            domainName: "",
          });
        });
      }).toThrow("Domain name is required for DNS zone");
    });

    it("should throw error for invalid record name", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new DnsZone(scope, "test-invalid-record", {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            domainName: "example.com",
            records: [
              {
                name: "",
                type: DnsRecordType.A,
                values: ["1.2.3.4"],
                ttl: 300,
              },
            ],
          });
        });
      }).toThrow("Record name is required");
    });

    it("should throw error for invalid record values", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new DnsZone(scope, "test-invalid-values", {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            domainName: "example.com",
            records: [
              {
                name: "test",
                type: DnsRecordType.A,
                values: [],
                ttl: 300,
              },
            ],
          });
        });
      }).toThrow("At least one record value is required");
    });

    it("should throw error for invalid TTL", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new DnsZone(scope, "test-invalid-ttl", {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            domainName: "example.com",
            records: [
              {
                name: "test",
                type: DnsRecordType.A,
                values: ["1.2.3.4"],
                ttl: 0,
              },
            ],
          });
        });
      }).toThrow("TTL must be greater than 0");
    });

    it("should throw error for private zone without VPC associations", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new DnsZone(scope, "test-private-no-vpc", {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            domainName: "private.example.com",
            zoneType: DnsZoneType.PRIVATE,
            // Missing vpcAssociations
          });
        });
      }).toThrow("Private DNS zones require VPC associations");
    });

    it("should validate A record IP addresses", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new DnsZone(scope, "test-invalid-ip", {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            domainName: "example.com",
            records: [
              {
                name: "test",
                type: DnsRecordType.A,
                values: ["invalid-ip-address"],
                ttl: 300,
              },
            ],
          });
        });
      }).toThrow("Invalid IP address format for A record");
    });

    it("should validate AAAA record IPv6 addresses", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new DnsZone(scope, "test-invalid-ipv6", {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            domainName: "example.com",
            records: [
              {
                name: "test",
                type: DnsRecordType.AAAA,
                values: ["invalid-ipv6-address"],
                ttl: 300,
              },
            ],
          });
        });
      }).toThrow("Invalid IPv6 address format for AAAA record");
    });

    it("should validate MX record format", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new DnsZone(scope, "test-invalid-mx", {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            domainName: "example.com",
            records: [
              {
                name: "@",
                type: DnsRecordType.MX,
                values: ["invalid-mx-record"],
                ttl: 300,
              },
            ],
          });
        });
      }).toThrow("Invalid MX record format. Expected 'priority hostname'");
    });
  });

  describe("DNS Operations", () => {
    it("should support DNS zone lifecycle operations", () => {
      const dnsZone = Testing.synthScope((scope) => {
        return new DnsZone(scope, "test-operations", {
          provider: CloudProvider.AWS,
          region: "us-east-1",
          domainName: "operations.example.com",
          zoneType: DnsZoneType.PUBLIC,
          records: [
            {
              name: "www",
              type: DnsRecordType.A,
              values: ["1.2.3.4"],
              ttl: 300,
            },
          ],
        });
      });

      expect(dnsZone.getDomainName()).toBe("operations.example.com");
      expect(dnsZone.getZoneType()).toBe(DnsZoneType.PUBLIC);
      expect(dnsZone.getProvider()).toBe(CloudProvider.AWS);
      expect(dnsZone.getRegion()).toBe("us-east-1");
      expect(dnsZone.getZoneId()).toBeDefined();

      const records = dnsZone.getRecords();
      expect(records).toHaveLength(1);
      expect(records[0].name).toBe("www");
      expect(records[0].type).toBe(DnsRecordType.A);
      expect(records[0].values).toEqual(["1.2.3.4"]);
      expect(records[0].ttl).toBe(300);
    });

    it("should provide resource identifiers", () => {
      const dnsZone = Testing.synthScope((scope) => {
        return new DnsZone(scope, "test-identifiers", {
          provider: CloudProvider.AWS,
          region: "us-east-1",
          domainName: "identifiers.example.com",
          zoneType: DnsZoneType.PUBLIC,
        });
      });

      expect(dnsZone.getResourceId()).toBeDefined();
      expect(dnsZone.getResourceArn()).toBeDefined();
      expect(dnsZone.getZoneId()).toBeDefined();
    });
  });

  describe("Cross-Provider Consistency", () => {
    it("should maintain consistent interface across providers", () => {
      const configs = [
        {
          provider: CloudProvider.AWS,
          region: "us-east-1",
          domainName: "aws.example.com",
          metadata: undefined,
        },
        {
          provider: CloudProvider.AZURE,
          region: "East US",
          domainName: "azure.example.com",
          metadata: { resourceGroupName: "rg-dns" },
        },
        {
          provider: CloudProvider.GCP,
          region: "us-central1",
          domainName: "gcp.example.com",
          metadata: { projectId: "test-project" },
        },
      ];

      configs.forEach((config, index) => {
        const dnsZone = Testing.synthScope((scope) => {
          return new DnsZone(scope, `test-dns-${index}`, {
            provider: config.provider,
            region: config.region,
            domainName: config.domainName,
            zoneType: DnsZoneType.PUBLIC,
            metadata: config.metadata,
          });
        });

        expect(dnsZone.getProvider()).toBe(config.provider);
        expect(dnsZone.getRegion()).toBe(config.region);
        expect(dnsZone.getDomainName()).toBe(config.domainName);
        expect(dnsZone.getZoneType()).toBe(DnsZoneType.PUBLIC);
        expect(dnsZone.getResourceId()).toBeDefined();
        expect(dnsZone.getResourceArn()).toBeDefined();
      });
    });

    it("should handle record types consistently", () => {
      const recordTypes = [DnsRecordType.A, DnsRecordType.AAAA, DnsRecordType.CNAME, DnsRecordType.MX, DnsRecordType.TXT];
      const recordValues = {
        [DnsRecordType.A]: ["1.2.3.4"],
        [DnsRecordType.AAAA]: ["2001:db8::1"],
        [DnsRecordType.CNAME]: ["example.com"],
        [DnsRecordType.MX]: ["10 mail.example.com"],
        [DnsRecordType.TXT]: ["v=spf1 include:_spf.google.com ~all"],
      };

      recordTypes.forEach((recordType, index) => {
        const dnsZone = Testing.synthScope((scope) => {
          return new DnsZone(scope, `test-record-${index}`, {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            domainName: `record-${recordType}.example.com`,
            zoneType: DnsZoneType.PUBLIC,
            records: [
              {
                name: "test",
                type: recordType,
                values: recordValues[recordType],
                ttl: 300,
              },
            ],
          });
        });

        const records = dnsZone.getRecords();
        expect(records).toHaveLength(1);
        expect(records[0].type).toBe(recordType);
        expect(records[0].values).toEqual(recordValues[recordType]);
      });
    });
  });
});
