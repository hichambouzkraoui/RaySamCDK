// Copyright (c) HashiCorp, Inc
// SPDX-License-Identifier: MPL-2.0

import { Testing } from "cdktf";
import "cdktf/lib/testing/adapters/jest";
import {
  BlockStorage,
  CloudProvider,
} from "../../src";

describe("BlockStorage", () => {
  describe("AWS EBS", () => {
    it("should create basic AWS EBS volume", () => {
      const synth = Testing.synthScope((scope) => {
        new BlockStorage(scope, "test-aws-ebs", {
          provider: CloudProvider.AWS,
          region: "us-east-1",
          volumeName: "test-ebs-volume",
          sizeGb: 100,
          volumeType: "gp3",
          availabilityZone: "us-east-1a",
        });
      });

      expect(synth).toBeDefined();
    });

    it("should create AWS EBS volume with advanced configuration", () => {
      const synth = Testing.synthScope((scope) => {
        new BlockStorage(scope, "test-aws-ebs-advanced", {
          provider: CloudProvider.AWS,
          region: "us-west-2",
          volumeName: "prod-ebs-volume",
          sizeGb: 1000,
          volumeType: "io2",
          iops: 3000,
          throughput: 250,
          availabilityZone: "us-west-2b",
          encrypted: true,
          kmsKeyId: "arn:aws:kms:us-west-2:123456789012:key/12345678-1234-1234-1234-123456789012",
          snapshotId: "snap-12345678",
          multiAttachEnabled: false,
          tags: {
            Environment: "production",
            Application: "database",
          },
        });
      });

      expect(synth).toBeDefined();
    });

    it("should create AWS EBS volume from snapshot", () => {
      const synth = Testing.synthScope((scope) => {
        new BlockStorage(scope, "test-aws-ebs-snapshot", {
          provider: CloudProvider.AWS,
          region: "us-east-1",
          volumeName: "restored-volume",
          snapshotId: "snap-87654321",
          volumeType: "gp3",
          availabilityZone: "us-east-1c",
          encrypted: true,
        });
      });

      expect(synth).toBeDefined();
    });
  });

  describe("Azure Managed Disks", () => {
    it("should create basic Azure Managed Disk", () => {
      const synth = Testing.synthScope((scope) => {
        new BlockStorage(scope, "test-azure-disk", {
          provider: CloudProvider.AZURE,
          region: "East US",
          volumeName: "test-managed-disk",
          sizeGb: 128,
          volumeType: "Premium_LRS",
          availabilityZone: "1",
        });
      });

      expect(synth).toBeDefined();
    });

    it("should create Azure Managed Disk with advanced configuration", () => {
      const synth = Testing.synthScope((scope) => {
        new BlockStorage(scope, "test-azure-disk-advanced", {
          provider: CloudProvider.AZURE,
          region: "West Europe",
          volumeName: "prod-managed-disk",
          sizeGb: 2048,
          volumeType: "Premium_LRS",
          availabilityZone: "2",
          diskTier: "P30",
          encrypted: true,
          encryptionSetId: "/subscriptions/sub-id/resourceGroups/rg/providers/Microsoft.Compute/diskEncryptionSets/des",
          networkAccessPolicy: "AllowPrivate",
          publicNetworkAccess: "Disabled",
          hyperVGeneration: "V2",
          osType: "Linux",
          tags: {
            environment: "production",
            team: "infrastructure",
          },
        });
      });

      expect(synth).toBeDefined();
    });

    it("should create Azure Ultra Disk", () => {
      const synth = Testing.synthScope((scope) => {
        new BlockStorage(scope, "test-azure-ultra-disk", {
          provider: CloudProvider.AZURE,
          region: "East US 2",
          volumeName: "ultra-performance-disk",
          sizeGb: 4096,
          volumeType: "UltraSSD_LRS",
          availabilityZone: "1",
          diskIopsReadWrite: 80000,
          diskMbpsReadWrite: 2000,
          logicalSectorSize: 4096,
        });
      });

      expect(synth).toBeDefined();
    });
  });

  describe("GCP Persistent Disk", () => {
    it("should create basic GCP Persistent Disk", () => {
      const synth = Testing.synthScope((scope) => {
        new BlockStorage(scope, "test-gcp-disk", {
          provider: CloudProvider.GCP,
          region: "us-central1",
          volumeName: "test-persistent-disk",
          sizeGb: 200,
          volumeType: "pd-standard",
          zone: "us-central1-a",
        });
      });

      expect(synth).toBeDefined();
    });

    it("should create GCP SSD Persistent Disk with advanced configuration", () => {
      const synth = Testing.synthScope((scope) => {
        new BlockStorage(scope, "test-gcp-ssd-disk", {
          provider: CloudProvider.GCP,
          region: "europe-west1",
          volumeName: "prod-ssd-disk",
          sizeGb: 1024,
          volumeType: "pd-ssd",
          zone: "europe-west1-b",
          provisionedIops: 30000,
          provisionedThroughput: 1200,
          diskEncryptionKey: {
            kmsKeyName: "projects/my-project/locations/europe-west1/keyRings/my-ring/cryptoKeys/my-key",
          },
          sourceSnapshot: "projects/my-project/global/snapshots/my-snapshot",
          labels: {
            environment: "production",
            application: "database",
            team: "backend",
          },
        });
      });

      expect(synth).toBeDefined();
    });

    it("should create GCP Regional Persistent Disk", () => {
      const synth = Testing.synthScope((scope) => {
        new BlockStorage(scope, "test-gcp-regional-disk", {
          provider: CloudProvider.GCP,
          region: "us-central1",
          volumeName: "regional-disk",
          sizeGb: 500,
          volumeType: "pd-standard",
          replicaZones: ["us-central1-a", "us-central1-b"],
          physicalBlockSizeBytes: 4096,
        });
      });

      expect(synth).toBeDefined();
    });
  });

  describe("Validation", () => {
    it("should throw error for invalid volume size", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new BlockStorage(scope, "test-invalid-size", {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            volumeName: "invalid-volume",
            sizeGb: 0, // Invalid size
            volumeType: "gp3",
            availabilityZone: "us-east-1a",
          });
        });
      }).toThrow("Volume size must be greater than 0");
    });

    it("should throw error for missing volume name", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new BlockStorage(scope, "test-missing-name", {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            volumeName: "",
            sizeGb: 100,
            volumeType: "gp3",
            availabilityZone: "us-east-1a",
          });
        });
      }).toThrow("Volume name is required");
    });

    it("should throw error for invalid volume type", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new BlockStorage(scope, "test-invalid-type", {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            volumeName: "test-volume",
            sizeGb: 100,
            volumeType: "invalid-type",
            availabilityZone: "us-east-1a",
          });
        });
      }).toThrow("Unsupported volume type");
    });

    it("should throw error for missing availability zone", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new BlockStorage(scope, "test-missing-az", {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            volumeName: "test-volume",
            sizeGb: 100,
            volumeType: "gp3",
            availabilityZone: "",
          });
        });
      }).toThrow("Availability zone is required");
    });

    it("should validate IOPS for io1/io2 volumes", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new BlockStorage(scope, "test-invalid-iops", {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            volumeName: "test-volume",
            sizeGb: 100,
            volumeType: "io2",
            iops: 50000, // Too high for volume size
            availabilityZone: "us-east-1a",
          });
        });
      }).toThrow("IOPS value exceeds maximum for volume size");
    });

    it("should validate throughput for gp3 volumes", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new BlockStorage(scope, "test-invalid-throughput", {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            volumeName: "test-volume",
            sizeGb: 100,
            volumeType: "gp3",
            throughput: 2000, // Too high
            availabilityZone: "us-east-1a",
          });
        });
      }).toThrow("Throughput value exceeds maximum");
    });
  });

  describe("Cross-Provider Consistency", () => {
    it("should maintain consistent interface across providers", () => {
      const configs = [
        {
          provider: CloudProvider.AWS,
          region: "us-east-1",
          volumeName: "aws-volume",
          availabilityZone: "us-east-1a",
        },
        {
          provider: CloudProvider.AZURE,
          region: "East US",
          volumeName: "azure-volume",
          availabilityZone: "1",
        },
        {
          provider: CloudProvider.GCP,
          region: "us-central1",
          volumeName: "gcp-volume",
          zone: "us-central1-a",
        },
      ];

      configs.forEach((config, index) => {
        const synth = Testing.synthScope((scope) => {
          return new BlockStorage(scope, `test-volume-${index}`, {
            provider: config.provider,
            region: config.region,
            volumeName: config.volumeName,
            sizeGb: 100,
            volumeType: config.provider === CloudProvider.AWS ? "gp3" : 
                       config.provider === CloudProvider.AZURE ? "Premium_LRS" : "pd-standard",
            availabilityZone: config.availabilityZone,
            zone: config.provider === CloudProvider.GCP ? config.zone : undefined,
          });
        });

        expect(synth).toBeDefined();
      });
    });

    it("should handle volume types consistently", () => {
      const volumeTypes = {
        [CloudProvider.AWS]: ["gp3", "gp2", "io1", "io2", "st1", "sc1"],
        [CloudProvider.AZURE]: ["Premium_LRS", "Standard_LRS", "StandardSSD_LRS", "UltraSSD_LRS"],
        [CloudProvider.GCP]: ["pd-standard", "pd-ssd", "pd-balanced", "pd-extreme"],
      };

      Object.entries(volumeTypes).forEach(([provider, types]) => {
        types.forEach((volumeType, index) => {
          const synth = Testing.synthScope((scope) => {
            return new BlockStorage(scope, `test-${provider}-${index}`, {
              provider: provider as CloudProvider,
              region: provider === CloudProvider.AZURE ? "East US" : 
                     provider === CloudProvider.GCP ? "us-central1" : "us-east-1",
              volumeName: `test-${volumeType}-volume`,
              sizeGb: 100,
              volumeType,
              availabilityZone: provider === CloudProvider.AZURE ? "1" : "us-east-1a",
              zone: provider === CloudProvider.GCP ? "us-central1-a" : undefined,
            });
          });

          expect(synth).toBeDefined();
        });
      });
    });
  });
});
