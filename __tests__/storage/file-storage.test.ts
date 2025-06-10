// Copyright (c) HashiCorp, Inc
// SPDX-License-Identifier: MPL-2.0

import { Testing } from "cdktf";
import "cdktf/lib/testing/adapters/jest";
import {
  FileStorage,
  CloudProvider,
} from "../../src";

describe("FileStorage", () => {
  describe("AWS EFS", () => {
    it("should create basic AWS EFS file system", () => {
      const synth = Testing.synthScope((scope) => {
        new FileStorage(scope, "test-aws-efs", {
          provider: CloudProvider.AWS,
          region: "us-east-1",
          fileSystemName: "test-efs",
          performanceMode: "generalPurpose",
          throughputMode: "bursting",
        });
      });

      expect(synth).toBeDefined();
    });

    it("should create AWS EFS with advanced configuration", () => {
      const synth = Testing.synthScope((scope) => {
        new FileStorage(scope, "test-aws-efs-advanced", {
          provider: CloudProvider.AWS,
          region: "us-west-2",
          fileSystemName: "prod-efs",
          performanceMode: "maxIO",
          throughputMode: "provisioned",
          provisionedThroughputInMibps: 500,
          encrypted: true,
          kmsKeyId: "arn:aws:kms:us-west-2:123456789012:key/12345678-1234-1234-1234-123456789012",
          lifecyclePolicy: {
            transitionToIA: "AFTER_30_DAYS",
            transitionToPrimaryStorageClass: "AFTER_1_ACCESS",
          },
          backupPolicy: {
            status: "ENABLED",
          },
          fileSystemPolicy: {
            preventRootAccess: true,
            enforceSSL: true,
          },
          tags: {
            Environment: "production",
            Application: "shared-storage",
          },
        });
      });

      expect(synth).toBeDefined();
    });

    it("should create AWS EFS with mount targets", () => {
      const synth = Testing.synthScope((scope) => {
        new FileStorage(scope, "test-aws-efs-mounts", {
          provider: CloudProvider.AWS,
          region: "us-east-1",
          fileSystemName: "multi-az-efs",
          performanceMode: "generalPurpose",
          throughputMode: "bursting",
          mountTargets: [
            {
              subnetId: "subnet-12345678",
              securityGroups: ["sg-12345678"],
              availabilityZone: "us-east-1a",
            },
            {
              subnetId: "subnet-87654321",
              securityGroups: ["sg-87654321"],
              availabilityZone: "us-east-1b",
            },
          ],
        });
      });

      expect(synth).toBeDefined();
    });
  });

  describe("Azure Files", () => {
    it("should create basic Azure File Share", () => {
      const synth = Testing.synthScope((scope) => {
        new FileStorage(scope, "test-azure-files", {
          provider: CloudProvider.AZURE,
          region: "East US",
          fileSystemName: "test-fileshare",
          storageAccountName: "teststorageaccount",
          quota: 100,
          accessTier: "Hot",
        });
      });

      expect(synth).toBeDefined();
    });

    it("should create Azure File Share with advanced configuration", () => {
      const synth = Testing.synthScope((scope) => {
        new FileStorage(scope, "test-azure-files-advanced", {
          provider: CloudProvider.AZURE,
          region: "West Europe",
          fileSystemName: "prod-fileshare",
          storageAccountName: "prodstorageaccount",
          quota: 5120,
          accessTier: "Premium",
          enabledProtocols: ["SMB", "NFS"],
          authentication: {
            directoryServiceOptions: "AADDS",
            activeDirectoryProperties: {
              domainName: "contoso.com",
              netBiosDomainName: "CONTOSO",
              forestName: "contoso.com",
              domainGuid: "12345678-1234-1234-1234-123456789012",
              domainSid: "S-1-5-21-123456789-123456789-123456789",
              azureStorageSid: "S-1-5-21-987654321-987654321-987654321-1001",
            },
          },
          networkRules: {
            defaultAction: "Deny",
            virtualNetworkRules: [
              {
                virtualNetworkResourceId: "/subscriptions/sub-id/resourceGroups/rg/providers/Microsoft.Network/virtualNetworks/vnet",
                action: "Allow",
              },
            ],
            ipRules: [
              {
                ipAddressOrRange: "203.0.113.0/24",
                action: "Allow",
              },
            ],
          },
          tags: {
            environment: "production",
            team: "infrastructure",
          },
        });
      });

      expect(synth).toBeDefined();
    });

    it("should create Azure NetApp Files", () => {
      const synth = Testing.synthScope((scope) => {
        new FileStorage(scope, "test-azure-netapp", {
          provider: CloudProvider.AZURE,
          region: "East US",
          fileSystemName: "netapp-volume",
          netAppAccount: "netapp-account",
          capacityPool: "premium-pool",
          quota: 4398046511104, // 4 TiB
          serviceLevel: "Premium",
          subnetId: "/subscriptions/sub-id/resourceGroups/rg/providers/Microsoft.Network/virtualNetworks/vnet/subnets/netapp-subnet",
          protocolTypes: ["NFSv3"],
          snapshotPolicy: {
            enabled: true,
            hourlySnapshots: 24,
            dailySnapshots: 7,
            weeklySnapshots: 4,
            monthlySnapshots: 12,
          },
        });
      });

      expect(synth).toBeDefined();
    });
  });

  describe("GCP Filestore", () => {
    it("should create basic GCP Filestore instance", () => {
      const synth = Testing.synthScope((scope) => {
        new FileStorage(scope, "test-gcp-filestore", {
          provider: CloudProvider.GCP,
          region: "us-central1",
          fileSystemName: "test-filestore",
          tier: "STANDARD",
          capacityGb: 1024,
          zone: "us-central1-a",
          network: "default",
        });
      });

      expect(synth).toBeDefined();
    });

    it("should create GCP Filestore with advanced configuration", () => {
      const synth = Testing.synthScope((scope) => {
        new FileStorage(scope, "test-gcp-filestore-advanced", {
          provider: CloudProvider.GCP,
          region: "europe-west1",
          fileSystemName: "prod-filestore",
          tier: "PREMIUM",
          capacityGb: 2560,
          zone: "europe-west1-b",
          network: "projects/my-project/global/networks/custom-network",
          reservedIpRange: "10.0.0.0/29",
          fileShares: [
            {
              name: "share1",
              capacityGb: 1024,
              nfsExportOptions: [
                {
                  ipRanges: ["10.0.0.0/24"],
                  accessMode: "READ_WRITE",
                  squashMode: "NO_ROOT_SQUASH",
                  anonUid: 65534,
                  anonGid: 65534,
                },
              ],
            },
          ],
          backups: {
            enabled: true,
            sourceFileShare: "share1",
            description: "Daily backup",
          },
          labels: {
            environment: "production",
            application: "shared-storage",
            team: "platform",
          },
        });
      });

      expect(synth).toBeDefined();
    });

    it("should create GCP Filestore High Scale instance", () => {
      const synth = Testing.synthScope((scope) => {
        new FileStorage(scope, "test-gcp-filestore-highscale", {
          provider: CloudProvider.GCP,
          region: "us-central1",
          fileSystemName: "highscale-filestore",
          tier: "HIGH_SCALE_SSD",
          capacityGb: 61440, // 60 TiB
          zone: "us-central1-c",
          network: "projects/my-project/global/networks/high-performance-network",
          connectMode: "DIRECT_PEERING",
          maxShareCount: 10,
        });
      });

      expect(synth).toBeDefined();
    });
  });

  describe("Validation", () => {
    it("should throw error for invalid file system name", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new FileStorage(scope, "test-invalid-name", {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            fileSystemName: "invalid..name",
            performanceMode: "generalPurpose",
            throughputMode: "bursting",
          });
        });
      }).toThrow("File system name must contain only alphanumeric characters, hyphens, and underscores");
    });

    it("should throw error for missing file system name", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new FileStorage(scope, "test-missing-name", {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            fileSystemName: "",
            performanceMode: "generalPurpose",
            throughputMode: "bursting",
          });
        });
      }).toThrow("File system name is required");
    });

    it("should throw error for invalid capacity", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new FileStorage(scope, "test-invalid-capacity", {
            provider: CloudProvider.GCP,
            region: "us-central1",
            fileSystemName: "test-filestore",
            tier: "STANDARD",
            capacityGb: 500, // Below minimum
            zone: "us-central1-a",
            network: "default",
          });
        });
      }).toThrow("Capacity must be at least 1024 GB for STANDARD tier");
    });

    it("should validate provisioned throughput requirements", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new FileStorage(scope, "test-invalid-throughput", {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            fileSystemName: "test-efs",
            performanceMode: "generalPurpose",
            throughputMode: "provisioned",
            // Missing provisionedThroughputInMibps
          });
        });
      }).toThrow("Provisioned throughput value is required when throughput mode is provisioned");
    });

    it("should validate Azure storage account name", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new FileStorage(scope, "test-invalid-storage-account", {
            provider: CloudProvider.AZURE,
            region: "East US",
            fileSystemName: "test-fileshare",
            storageAccountName: "Invalid-Storage-Account", // Invalid format
            quota: 100,
            accessTier: "Hot",
          });
        });
      }).toThrow("Storage account name must be lowercase and contain only letters and numbers");
    });

    it("should validate GCP network format", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new FileStorage(scope, "test-invalid-network", {
            provider: CloudProvider.GCP,
            region: "us-central1",
            fileSystemName: "test-filestore",
            tier: "STANDARD",
            capacityGb: 1024,
            zone: "us-central1-a",
            network: "invalid-network-format",
          });
        });
      }).toThrow("Network must be either 'default' or a full resource path");
    });
  });

  describe("Cross-Provider Consistency", () => {
    it("should maintain consistent interface across providers", () => {
      const configs = [
        {
          provider: CloudProvider.AWS,
          region: "us-east-1",
          fileSystemName: "aws-efs",
          performanceMode: "generalPurpose",
          throughputMode: "bursting",
        },
        {
          provider: CloudProvider.AZURE,
          region: "East US",
          fileSystemName: "azure-fileshare",
          storageAccountName: "azurestorageacct",
          quota: 100,
          accessTier: "Hot",
        },
        {
          provider: CloudProvider.GCP,
          region: "us-central1",
          fileSystemName: "gcp-filestore",
          tier: "STANDARD",
          capacityGb: 1024,
          zone: "us-central1-a",
          network: "default",
        },
      ];

      configs.forEach((config, index) => {
        const synth = Testing.synthScope((scope) => {
          return new FileStorage(scope, `test-file-storage-${index}`, config);
        });

        expect(synth).toBeDefined();
      });
    });

    it("should handle performance tiers consistently", () => {
      const performanceTiers = {
        [CloudProvider.AWS]: [
          { performanceMode: "generalPurpose", throughputMode: "bursting" },
          { performanceMode: "maxIO", throughputMode: "provisioned", provisionedThroughputInMibps: 100 },
        ],
        [CloudProvider.AZURE]: [
          { accessTier: "Hot", quota: 100 },
          { accessTier: "Premium", quota: 100 },
        ],
        [CloudProvider.GCP]: [
          { tier: "STANDARD", capacityGb: 1024 },
          { tier: "PREMIUM", capacityGb: 2560 },
        ],
      };

      Object.entries(performanceTiers).forEach(([provider, configs]) => {
        configs.forEach((config, index) => {
          const synth = Testing.synthScope((scope) => {
            const baseConfig = {
              provider: provider as CloudProvider,
              region: provider === CloudProvider.AZURE ? "East US" : 
                     provider === CloudProvider.GCP ? "us-central1" : "us-east-1",
              fileSystemName: `test-${provider}-${index}`,
            };

            const fullConfig = {
              ...baseConfig,
              ...config,
              ...(provider === CloudProvider.AZURE && { storageAccountName: "teststorageacct" }),
              ...(provider === CloudProvider.GCP && { zone: "us-central1-a", network: "default" }),
            };

            return new FileStorage(scope, `test-${provider}-${index}`, fullConfig);
          });

          expect(synth).toBeDefined();
        });
      });
    });
  });
});
