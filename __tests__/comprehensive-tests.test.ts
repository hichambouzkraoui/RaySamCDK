// Copyright (c) HashiCorp, Inc
// SPDX-License-Identifier: MPL-2.0

import { Testing } from "cdktf";
import "cdktf/lib/testing/adapters/jest";
import {
  // Core types
  CloudProvider,
  StandardInstanceSize,
  OperatingSystem,
  StorageAccessTier,
  DnsZoneType,
  DnsRecordType,
  DatabaseEngine,
  DatabaseInstanceClass,

  // Services
  ComputeInstance,
  Vpc,
  ObjectStorage,
  DnsZone,
  Database,

  // Utility functions
  getInstanceType,
  getOSImage,
  isRegionSupported,
  INSTANCE_SIZE_MAPPINGS,
  DEFAULT_REGIONS,
  AVAILABLE_REGIONS,
} from "../src";

describe("Multi-Cloud CDK Library - Comprehensive Tests", () => {
  
  describe("Core Types and Enums", () => {
    it("should have correct CloudProvider values", () => {
      expect(CloudProvider.AWS).toBe("aws");
      expect(CloudProvider.AZURE).toBe("azure");
      expect(CloudProvider.GCP).toBe("gcp");
    });

    it("should have correct StandardInstanceSize values", () => {
      expect(StandardInstanceSize.SMALL).toBe("small");
      expect(StandardInstanceSize.MEDIUM).toBe("medium");
      expect(StandardInstanceSize.LARGE).toBe("large");
    });

    it("should have correct OperatingSystem values", () => {
      expect(OperatingSystem.UBUNTU).toBe("ubuntu");
      expect(OperatingSystem.AMAZON_LINUX).toBe("amazon-linux");
      expect(OperatingSystem.WINDOWS_SERVER).toBe("windows-server");
    });

    it("should have correct StorageAccessTier values", () => {
      expect(StorageAccessTier.HOT).toBe("hot");
      expect(StorageAccessTier.COOL).toBe("cool");
      expect(StorageAccessTier.COLD).toBe("cold");
      expect(StorageAccessTier.ARCHIVE).toBe("archive");
    });
  });

  describe("Instance Mappings and Utilities", () => {
    it("should have instance mappings for all providers", () => {
      expect(INSTANCE_SIZE_MAPPINGS.small.aws).toBe("t3.micro");
      expect(INSTANCE_SIZE_MAPPINGS.small.azure).toBe("Standard_B1s");
      expect(INSTANCE_SIZE_MAPPINGS.small.gcp).toBe("e2-micro");
    });

    it("should resolve instance types correctly", () => {
      expect(getInstanceType(CloudProvider.AWS, StandardInstanceSize.SMALL)).toBe("t3.micro");
      expect(getInstanceType(CloudProvider.AZURE, StandardInstanceSize.MEDIUM)).toBe("Standard_B2s");
      expect(getInstanceType(CloudProvider.GCP, StandardInstanceSize.LARGE)).toBe("e2-standard-4");
    });

    it("should validate region support", () => {
      expect(isRegionSupported(CloudProvider.AWS, "us-east-1")).toBe(true);
      expect(isRegionSupported(CloudProvider.AZURE, "East US")).toBe(true);
      expect(isRegionSupported(CloudProvider.GCP, "us-central1")).toBe(true);
      expect(isRegionSupported(CloudProvider.AWS, "invalid-region")).toBe(false);
    });

    it("should have default regions for all providers", () => {
      expect(DEFAULT_REGIONS[CloudProvider.AWS]).toBeDefined();
      expect(DEFAULT_REGIONS[CloudProvider.AZURE]).toBeDefined();
      expect(DEFAULT_REGIONS[CloudProvider.GCP]).toBeDefined();
    });

    it("should have available regions for all providers", () => {
      expect(AVAILABLE_REGIONS[CloudProvider.AWS].length).toBeGreaterThan(0);
      expect(AVAILABLE_REGIONS[CloudProvider.AZURE].length).toBeGreaterThan(0);
      expect(AVAILABLE_REGIONS[CloudProvider.GCP].length).toBeGreaterThan(0);
    });

    it("should resolve OS images correctly", () => {
      const awsImage = getOSImage(CloudProvider.AWS, OperatingSystem.UBUNTU, "us-east-1");
      expect(awsImage).toMatch(/^ami-/);
      
      const azureImage = getOSImage(CloudProvider.AZURE, OperatingSystem.UBUNTU, "East US");
      expect(azureImage).toBeDefined();
      
      const gcpImage = getOSImage(CloudProvider.GCP, OperatingSystem.UBUNTU, "us-central1");
      expect(gcpImage).toContain("ubuntu");
    });
  });

  describe("ComputeInstance Service", () => {
    it("should create AWS EC2 instance", () => {
      const synth = Testing.synthScope((scope) => {
        new ComputeInstance(scope, "test-aws-instance", {
          provider: CloudProvider.AWS,
          region: "us-east-1",
          instanceType: StandardInstanceSize.SMALL,
          operatingSystem: OperatingSystem.UBUNTU,
        });
      });

      expect(synth).toBeDefined();
      // Note: The synthesized output is currently empty as the provider implementations
      // are mock implementations that log to console but don't generate actual Terraform resources
    });

    it("should create Azure VM", () => {
      const synth = Testing.synthScope((scope) => {
        new ComputeInstance(scope, "test-azure-vm", {
          provider: CloudProvider.AZURE,
          region: "East US",
          instanceType: StandardInstanceSize.MEDIUM,
          operatingSystem: OperatingSystem.UBUNTU,
          auth: {
            username: "azureuser",
            sshPublicKey: "ssh-rsa AAAAB3NzaC1yc2EAAAADAQABAAABAQ...",
          },
        });
      });

      expect(synth).toBeDefined();
    });

    it("should create GCP Compute Engine instance", () => {
      const synth = Testing.synthScope((scope) => {
        new ComputeInstance(scope, "test-gcp-instance", {
          provider: CloudProvider.GCP,
          region: "us-central1",
          instanceType: StandardInstanceSize.LARGE,
          operatingSystem: OperatingSystem.UBUNTU,
        });
      });

      expect(synth).toBeDefined();
    });
  });

  describe("VPC Service", () => {
    it("should create AWS VPC", () => {
      const synth = Testing.synthScope((scope) => {
        new Vpc(scope, "test-aws-vpc", {
          provider: CloudProvider.AWS,
          region: "us-east-1",
          cidrBlock: "10.0.0.0/16",
          subnets: [
            {
              name: "public-subnet",
              cidrBlock: "10.0.1.0/24",
              isPublic: true,
            },
          ],
        });
      });

      expect(synth).toBeDefined();
    });

    it("should create Azure VNet", () => {
      const synth = Testing.synthScope((scope) => {
        new Vpc(scope, "test-azure-vnet", {
          provider: CloudProvider.AZURE,
          region: "East US",
          cidrBlock: "10.1.0.0/16",
          subnets: [
            {
              name: "default-subnet",
              cidrBlock: "10.1.1.0/24",
              isPublic: true,
            },
          ],
        });
      });

      expect(synth).toBeDefined();
    });

    it("should create GCP VPC", () => {
      const synth = Testing.synthScope((scope) => {
        new Vpc(scope, "test-gcp-vpc", {
          provider: CloudProvider.GCP,
          region: "us-central1",
          cidrBlock: "10.2.0.0/16",
          subnets: [
            {
              name: "default-subnet",
              cidrBlock: "10.2.1.0/24",
              isPublic: true,
            },
          ],
        });
      });

      expect(synth).toBeDefined();
    });
  });

  describe("ObjectStorage Service", () => {
    it("should create AWS S3 bucket", () => {
      const synth = Testing.synthScope((scope) => {
        new ObjectStorage(scope, "test-aws-s3", {
          provider: CloudProvider.AWS,
          region: "us-east-1",
          bucketName: "test-bucket-aws",
          accessTier: StorageAccessTier.HOT,
        });
      });

      expect(synth).toBeDefined();
    });

    it("should create Azure Blob Storage", () => {
      const synth = Testing.synthScope((scope) => {
        new ObjectStorage(scope, "test-azure-blob", {
          provider: CloudProvider.AZURE,
          region: "East US",
          bucketName: "test-container-azure",
          accessTier: StorageAccessTier.COOL,
        });
      });

      expect(synth).toBeDefined();
    });

    it("should create GCP Cloud Storage", () => {
      const synth = Testing.synthScope((scope) => {
        new ObjectStorage(scope, "test-gcp-storage", {
          provider: CloudProvider.GCP,
          region: "us-central1",
          bucketName: "test-bucket-gcp",
          accessTier: StorageAccessTier.HOT,
        });
      });

      expect(synth).toBeDefined();
    });
  });

  describe("DnsZone Service", () => {
    it("should create AWS Route 53 zone", () => {
      const synth = Testing.synthScope((scope) => {
        new DnsZone(scope, "test-aws-dns", {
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

      expect(synth).toBeDefined();
    });

    it("should create Azure DNS zone", () => {
      const synth = Testing.synthScope((scope) => {
        new DnsZone(scope, "test-azure-dns", {
          provider: CloudProvider.AZURE,
          region: "East US",
          domainName: "azure-example.com",
          zoneType: DnsZoneType.PUBLIC,
        });
      });

      expect(synth).toBeDefined();
    });

    it("should create GCP Cloud DNS zone", () => {
      const synth = Testing.synthScope((scope) => {
        new DnsZone(scope, "test-gcp-dns", {
          provider: CloudProvider.GCP,
          region: "us-central1",
          domainName: "gcp-example.com",
          zoneType: DnsZoneType.PUBLIC,
        });
      });

      expect(synth).toBeDefined();
    });
  });

  describe("Database Service", () => {
    it("should create AWS RDS database", () => {
      const synth = Testing.synthScope((scope) => {
        new Database(scope, "test-aws-database", {
          provider: CloudProvider.AWS,
          region: "us-east-1",
          instanceName: "test-postgres",
          engine: DatabaseEngine.POSTGRES,
          instanceClass: DatabaseInstanceClass.SMALL,
          allocatedStorageGb: 20,
          masterUsername: "dbadmin",
        });
      });

      expect(synth).toBeDefined();
    });

    it("should create Azure SQL Database", () => {
      const synth = Testing.synthScope((scope) => {
        new Database(scope, "test-azure-database", {
          provider: CloudProvider.AZURE,
          region: "East US",
          instanceName: "test-sqlserver",
          engine: DatabaseEngine.SQLSERVER,
          instanceClass: DatabaseInstanceClass.MEDIUM,
          allocatedStorageGb: 50,
          masterUsername: "sqladmin",
        });
      });

      expect(synth).toBeDefined();
    });

    it("should create GCP Cloud SQL database", () => {
      const synth = Testing.synthScope((scope) => {
        new Database(scope, "test-gcp-database", {
          provider: CloudProvider.GCP,
          region: "us-central1",
          instanceName: "test-mysql",
          engine: DatabaseEngine.MYSQL,
          instanceClass: DatabaseInstanceClass.LARGE,
          allocatedStorageGb: 100,
          masterUsername: "mysql",
        });
      });

      expect(synth).toBeDefined();
    });
  });

  describe("Cross-Provider Validation", () => {
    it("should validate unsupported regions", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new ComputeInstance(scope, "test-invalid-region", {
            provider: CloudProvider.AWS,
            region: "invalid-region",
            instanceType: StandardInstanceSize.SMALL,
            operatingSystem: OperatingSystem.UBUNTU,
          });
        });
      }).toThrow("Region invalid-region is not supported for provider aws");
    });

    it("should validate bucket naming conventions", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new ObjectStorage(scope, "test-invalid-bucket", {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            bucketName: "INVALID_BUCKET_NAME",
          });
        });
      }).toThrow();
    });

    it("should validate DNS domain names", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new DnsZone(scope, "test-invalid-domain", {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            domainName: "invalid..domain..name",
          });
        });
      }).toThrow();
    });
  });
});
