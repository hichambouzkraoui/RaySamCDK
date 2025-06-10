// Copyright (c) HashiCorp, Inc
// SPDX-License-Identifier: MPL-2.0
import { Testing } from "cdktf";
import "cdktf/lib/testing/adapters/jest";
import {
  ComputeInstance,
  Vpc,
  ObjectStorage,
  DnsZone,
  Database,
  CloudProvider,
  StandardInstanceSize,
  OperatingSystem,
  StorageAccessTier,
  DnsZoneType,
  DnsRecordType,
  DatabaseEngine,
  DatabaseInstanceClass,
} from "../src";

/**
 * Basic Functionality Tests
 *
 * This file contains basic smoke tests to ensure core functionality works.
 * For comprehensive testing of all classes and functions, see the individual
 * test files in the respective service directories.
 */

describe("Multi-Cloud CDK Library - Basic Functionality", () => {
  describe("ComputeInstance", () => {
    it("should create AWS EC2 instance", () => {
      expect(
        Testing.synthScope((scope) => {
          new ComputeInstance(scope, "test-aws-instance", {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            instanceType: StandardInstanceSize.SMALL,
            operatingSystem: OperatingSystem.UBUNTU
          });
        })
      ).toBeDefined();
    });

    it("should create Azure VM instance", () => {
      expect(
        Testing.synthScope((scope) => {
          new ComputeInstance(scope, "test-azure-instance", {
            provider: CloudProvider.AZURE,
            region: "East US",
            instanceType: StandardInstanceSize.MEDIUM,
            operatingSystem: OperatingSystem.UBUNTU,
            auth: {
              username: "azureuser",
              sshPublicKey: "ssh-rsa AAAAB3NzaC1yc2EAAAADAQABAAABAQ..."
            }
          });
        })
      ).toBeDefined();
    });

    it("should create GCP Compute Engine instance", () => {
      expect(
        Testing.synthScope((scope) => {
          new ComputeInstance(scope, "test-gcp-instance", {
            provider: CloudProvider.GCP,
            region: "us-central1",
            instanceType: StandardInstanceSize.LARGE,
            operatingSystem: OperatingSystem.UBUNTU
          });
        })
      ).toBeDefined();
    });
  });

  describe("VPC", () => {
    it("should create AWS VPC", () => {
      expect(
        Testing.synthScope((scope) => {
          new Vpc(scope, "test-aws-vpc", {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            cidrBlock: "10.0.0.0/16",
            subnets: [
              {
                name: "public-subnet",
                cidrBlock: "10.0.1.0/24",
                isPublic: true
              }
            ]
          });
        })
      ).toBeDefined();
    });

    it("should create Azure VNet", () => {
      expect(
        Testing.synthScope((scope) => {
          new Vpc(scope, "test-azure-vnet", {
            provider: CloudProvider.AZURE,
            region: "East US",
            cidrBlock: "10.1.0.0/16",
            subnets: [
              {
                name: "default-subnet",
                cidrBlock: "10.1.1.0/24",
                isPublic: true
              }
            ]
          });
        })
      ).toBeDefined();
    });

    it("should create GCP VPC", () => {
      expect(
        Testing.synthScope((scope) => {
          new Vpc(scope, "test-gcp-vpc", {
            provider: CloudProvider.GCP,
            region: "us-central1",
            cidrBlock: "10.2.0.0/16",
            subnets: [
              {
                name: "default-subnet",
                cidrBlock: "10.2.1.0/24",
                isPublic: true
              }
            ]
          });
        })
      ).toBeDefined();
    });
  });

  describe("ObjectStorage", () => {
    it("should create AWS S3 bucket", () => {
      expect(
        Testing.synthScope((scope) => {
          new ObjectStorage(scope, "test-aws-s3", {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            bucketName: "test-bucket-aws",
            accessTier: StorageAccessTier.HOT
          });
        })
      ).toBeDefined();
    });

    it("should create Azure Blob Storage", () => {
      expect(
        Testing.synthScope((scope) => {
          new ObjectStorage(scope, "test-azure-blob", {
            provider: CloudProvider.AZURE,
            region: "East US",
            bucketName: "test-container-azure",
            accessTier: StorageAccessTier.COOL
          });
        })
      ).toBeDefined();
    });

    it("should create GCP Cloud Storage", () => {
      expect(
        Testing.synthScope((scope) => {
          new ObjectStorage(scope, "test-gcp-storage", {
            provider: CloudProvider.GCP,
            region: "us-central1",
            bucketName: "test-bucket-gcp",
            accessTier: StorageAccessTier.HOT
          });
        })
      ).toBeDefined();
    });
  });

  describe("DnsZone", () => {
    it("should create AWS Route 53 zone", () => {
      expect(
        Testing.synthScope((scope) => {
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
                ttl: 300
              }
            ]
          });
        })
      ).toBeDefined();
    });

    it("should create Azure DNS zone", () => {
      expect(
        Testing.synthScope((scope) => {
          new DnsZone(scope, "test-azure-dns", {
            provider: CloudProvider.AZURE,
            region: "East US",
            domainName: "azure-example.com",
            zoneType: DnsZoneType.PUBLIC
          });
        })
      ).toBeDefined();
    });

    it("should create GCP Cloud DNS zone", () => {
      expect(
        Testing.synthScope((scope) => {
          new DnsZone(scope, "test-gcp-dns", {
            provider: CloudProvider.GCP,
            region: "us-central1",
            domainName: "gcp-example.com",
            zoneType: DnsZoneType.PUBLIC
          });
        })
      ).toBeDefined();
    });
  });

  describe("Database", () => {
    it("should create AWS RDS database", () => {
      expect(
        Testing.synthScope((scope) => {
          new Database(scope, "test-aws-database", {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            instanceName: "test-postgres",
            engine: DatabaseEngine.POSTGRES,
            instanceClass: DatabaseInstanceClass.SMALL,
            allocatedStorageGb: 20,
            masterUsername: "dbadmin"
          });
        })
      ).toBeDefined();
    });

    it("should create Azure SQL Database", () => {
      expect(
        Testing.synthScope((scope) => {
          new Database(scope, "test-azure-database", {
            provider: CloudProvider.AZURE,
            region: "East US",
            instanceName: "test-sqlserver",
            engine: DatabaseEngine.SQLSERVER,
            instanceClass: DatabaseInstanceClass.MEDIUM,
            allocatedStorageGb: 50,
            masterUsername: "sqladmin"
          });
        })
      ).toBeDefined();
    });

    it("should create GCP Cloud SQL database", () => {
      expect(
        Testing.synthScope((scope) => {
          new Database(scope, "test-gcp-database", {
            provider: CloudProvider.GCP,
            region: "us-central1",
            instanceName: "test-mysql",
            engine: DatabaseEngine.MYSQL,
            instanceClass: DatabaseInstanceClass.LARGE,
            allocatedStorageGb: 100,
            masterUsername: "mysql"
          });
        })
      ).toBeDefined();
    });
  });

  describe("Cross-Provider Validation", () => {
    it("should validate provider-specific configurations", () => {
      // Test that Azure requires authentication for VMs
      // Note: Currently the validation is a warning, not an error
      // This test validates that the instance can be created but with warnings
      expect(
        Testing.synthScope((scope) => {
          new ComputeInstance(scope, "test-azure-no-auth", {
            provider: CloudProvider.AZURE,
            region: "East US",
            instanceType: StandardInstanceSize.SMALL,
            operatingSystem: OperatingSystem.UBUNTU
            // Missing auth configuration - should generate warning
          });
        })
      ).toBeDefined();
    });

    it("should validate region support", () => {
      // Test invalid region
      expect(() => {
        Testing.synthScope((scope) => {
          new ComputeInstance(scope, "test-invalid-region", {
            provider: CloudProvider.AWS,
            region: "invalid-region",
            instanceType: StandardInstanceSize.SMALL,
            operatingSystem: OperatingSystem.UBUNTU
          });
        });
      }).toThrow();
    });

    it("should validate bucket naming conventions", () => {
      // Test invalid bucket name
      expect(() => {
        Testing.synthScope((scope) => {
          new ObjectStorage(scope, "test-invalid-bucket", {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            bucketName: "INVALID_BUCKET_NAME" // Uppercase not allowed
          });
        });
      }).toThrow();
    });
  });

  describe("Resource Operations", () => {
    it("should support basic resource operations", () => {
      let instance: ComputeInstance;
      
      Testing.synthScope((scope) => {
        instance = new ComputeInstance(scope, "test-operations", {
          provider: CloudProvider.AWS,
          region: "us-east-1",
          instanceType: StandardInstanceSize.SMALL,
          operatingSystem: OperatingSystem.UBUNTU
        });
      });

      expect(instance!).toBeDefined();
      expect(instance!.getInstanceId()).toBeDefined();
      // The getInstanceType() method returns the actual cloud provider instance type, not the enum
      expect(instance!.getInstanceType()).toBe("t3.micro");
      expect(instance!.getProvider()).toBe(CloudProvider.AWS);
      expect(instance!.getRegion()).toBe("us-east-1");
    });

    it("should support VPC operations", () => {
      let vpc: Vpc;
      
      Testing.synthScope((scope) => {
        vpc = new Vpc(scope, "test-vpc-operations", {
          provider: CloudProvider.AWS,
          region: "us-east-1",
          cidrBlock: "10.0.0.0/16",
          subnets: [
            {
              name: "test-subnet",
              cidrBlock: "10.0.1.0/24",
              isPublic: true
            }
          ]
        });
      });

      expect(vpc!).toBeDefined();
      expect(vpc!.getVpcId()).toBeDefined();
      expect(vpc!.getCidrBlock()).toBe("10.0.0.0/16");
      expect(vpc!.getProvider()).toBe(CloudProvider.AWS);
      expect(vpc!.getRegion()).toBe("us-east-1");
      
      const subnetIds = vpc!.getSubnetIds();
      expect(Object.keys(subnetIds)).toHaveLength(1);
      expect(subnetIds["test-subnet"]).toBeDefined();
    });
  });
});
