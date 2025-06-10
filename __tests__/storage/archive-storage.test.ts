// Copyright (c) HashiCorp, Inc
// SPDX-License-Identifier: MPL-2.0

import { Testing } from "cdktf";
import "cdktf/lib/testing/adapters/jest";
import {
  ArchiveStorage,
  CloudProvider,
} from "../../src";

describe("ArchiveStorage", () => {
  describe("AWS Glacier", () => {
    it("should create basic AWS Glacier vault", () => {
      const synth = Testing.synthScope((scope) => {
        new ArchiveStorage(scope, "test-aws-glacier", {
          provider: CloudProvider.AWS,
          region: "us-east-1",
          vaultName: "test-glacier-vault",
          storageClass: "GLACIER",
        });
      });

      expect(synth).toBeDefined();
    });

    it("should create AWS Glacier with advanced configuration", () => {
      const synth = Testing.synthScope((scope) => {
        new ArchiveStorage(scope, "test-aws-glacier-advanced", {
          provider: CloudProvider.AWS,
          region: "us-west-2",
          vaultName: "prod-glacier-vault",
          storageClass: "DEEP_ARCHIVE",
          accessPolicy: {
            policy: JSON.stringify({
              Version: "2012-10-17",
              Statement: [
                {
                  Effect: "Allow",
                  Principal: { AWS: "arn:aws:iam::123456789012:root" },
                  Action: "glacier:*",
                  Resource: "*",
                },
              ],
            }),
          },
          notifications: [
            {
              events: ["ArchiveRetrievalCompleted", "InventoryRetrievalCompleted"],
              snsTopic: "arn:aws:sns:us-west-2:123456789012:glacier-notifications",
            },
          ],
          vaultLock: {
            policy: JSON.stringify({
              Version: "2012-10-17",
              Statement: [
                {
                  Effect: "Deny",
                  Principal: "*",
                  Action: "glacier:DeleteArchive",
                  Resource: "*",
                  Condition: {
                    NumericLessThan: {
                      "glacier:ArchiveAgeInDays": "365",
                    },
                  },
                },
              ],
            }),
            completeLock: true,
          },
          tags: {
            Environment: "production",
            RetentionPolicy: "7-years",
          },
        });
      });

      expect(synth).toBeDefined();
    });

    it("should create AWS S3 Glacier Instant Retrieval", () => {
      const synth = Testing.synthScope((scope) => {
        new ArchiveStorage(scope, "test-aws-glacier-instant", {
          provider: CloudProvider.AWS,
          region: "us-east-1",
          vaultName: "instant-retrieval-storage",
          storageClass: "GLACIER_IR",
          lifecycleConfiguration: {
            rules: [
              {
                id: "transition-to-glacier-ir",
                status: "Enabled",
                transitions: [
                  {
                    days: 0,
                    storageClass: "GLACIER_IR",
                  },
                ],
              },
            ],
          },
          retrievalConfiguration: {
            retrievalTier: "Expedited",
            retrievalByteRange: {
              start: 0,
              end: 1048576, // 1MB
            },
          },
        });
      });

      expect(synth).toBeDefined();
    });
  });

  describe("Azure Archive Storage", () => {
    it("should create basic Azure Archive Storage", () => {
      const synth = Testing.synthScope((scope) => {
        new ArchiveStorage(scope, "test-azure-archive", {
          provider: CloudProvider.AZURE,
          region: "East US",
          vaultName: "test-archive-container",
          storageAccountName: "archivestorage",
          accessTier: "Archive",
        });
      });

      expect(synth).toBeDefined();
    });

    it("should create Azure Archive Storage with advanced configuration", () => {
      const synth = Testing.synthScope((scope) => {
        new ArchiveStorage(scope, "test-azure-archive-advanced", {
          provider: CloudProvider.AZURE,
          region: "West Europe",
          vaultName: "prod-archive-container",
          storageAccountName: "prodarchivestorage",
          accessTier: "Archive",
          replicationSettings: {
            type: "GRS",
            allowCrossTenantReplication: false,
            minimumTlsVersion: "TLS1_2",
          },
          blobProperties: {
            deleteRetentionPolicy: {
              enabled: true,
              days: 365,
            },
            containerDeleteRetentionPolicy: {
              enabled: true,
              days: 30,
            },
            versioning: {
              enabled: true,
            },
            changeFeed: {
              enabled: true,
              retentionInDays: 90,
            },
          },
          immutabilityPolicy: {
            enabled: true,
            periodSinceCreationInDays: 2555, // 7 years
            state: "Locked",
            allowProtectedAppendWrites: false,
          },
          lifecycleManagement: {
            rules: [
              {
                name: "archive-old-data",
                enabled: true,
                type: "Lifecycle",
                definition: {
                  filters: {
                    blobTypes: ["blockBlob"],
                    prefixMatch: ["logs/"],
                  },
                  actions: {
                    baseBlob: {
                      tierToArchive: {
                        daysAfterModificationGreaterThan: 90,
                      },
                      delete: {
                        daysAfterModificationGreaterThan: 2555,
                      },
                    },
                  },
                },
              },
            ],
          },
          tags: {
            environment: "production",
            compliance: "sox",
            retention: "7-years",
          },
        });
      });

      expect(synth).toBeDefined();
    });

    it("should create Azure Backup Vault", () => {
      const synth = Testing.synthScope((scope) => {
        new ArchiveStorage(scope, "test-azure-backup-vault", {
          provider: CloudProvider.AZURE,
          region: "East US",
          vaultName: "backup-vault",
          vaultType: "BackupVault",
          dataStoreType: "VaultStore",
          redundancy: "GeoRedundant",
          backupPolicies: [
            {
              name: "daily-backup-policy",
              backupType: "Full",
              schedule: {
                frequency: "Daily",
                time: "02:00",
                timeZone: "UTC",
              },
              retention: {
                daily: {
                  count: 30,
                },
                weekly: {
                  count: 12,
                  daysOfWeek: ["Sunday"],
                },
                monthly: {
                  count: 12,
                  weeksOfMonth: ["First"],
                  daysOfWeek: ["Sunday"],
                },
                yearly: {
                  count: 7,
                  monthsOfYear: ["January"],
                  weeksOfMonth: ["First"],
                  daysOfWeek: ["Sunday"],
                },
              },
            },
          ],
        });
      });

      expect(synth).toBeDefined();
    });
  });

  describe("GCP Archive Storage", () => {
    it("should create basic GCP Archive Storage", () => {
      const synth = Testing.synthScope((scope) => {
        new ArchiveStorage(scope, "test-gcp-archive", {
          provider: CloudProvider.GCP,
          region: "us-central1",
          vaultName: "test-archive-bucket",
          storageClass: "ARCHIVE",
        });
      });

      expect(synth).toBeDefined();
    });

    it("should create GCP Archive Storage with advanced configuration", () => {
      const synth = Testing.synthScope((scope) => {
        new ArchiveStorage(scope, "test-gcp-archive-advanced", {
          provider: CloudProvider.GCP,
          region: "europe-west1",
          vaultName: "prod-archive-bucket",
          storageClass: "ARCHIVE",
          lifecycleConfiguration: {
            rules: [
              {
                action: {
                  type: "SetStorageClass",
                  storageClass: "ARCHIVE",
                },
                condition: {
                  age: 365,
                  matchesStorageClass: ["NEARLINE", "COLDLINE"],
                },
              },
              {
                action: {
                  type: "Delete",
                },
                condition: {
                  age: 2555, // 7 years
                  matchesStorageClass: ["ARCHIVE"],
                },
              },
            ],
          },
          retentionPolicy: {
            retentionPeriodSeconds: 220752000, // 7 years
            isLocked: true,
          },
          objectLevelPermissions: {
            uniformBucketLevelAccess: true,
            publicAccessPrevention: "enforced",
          },
          encryption: {
            defaultKmsKeyName: "projects/my-project/locations/europe-west1/keyRings/archive-ring/cryptoKeys/archive-key",
          },
          logging: {
            logBucket: "projects/my-project/buckets/audit-logs",
            logObjectPrefix: "archive-access-logs/",
          },
          monitoring: {
            notificationConfigs: [
              {
                topic: "projects/my-project/topics/archive-notifications",
                eventTypes: ["OBJECT_FINALIZE", "OBJECT_DELETE"],
                payloadFormat: "JSON_API_V1",
              },
            ],
          },
          labels: {
            environment: "production",
            compliance: "gdpr",
            retention: "7-years",
            team: "compliance",
          },
        });
      });

      expect(synth).toBeDefined();
    });

    it("should create GCP Coldline Storage", () => {
      const synth = Testing.synthScope((scope) => {
        new ArchiveStorage(scope, "test-gcp-coldline", {
          provider: CloudProvider.GCP,
          region: "asia-southeast1",
          vaultName: "coldline-storage-bucket",
          storageClass: "COLDLINE",
          autoclass: {
            enabled: true,
            terminalStorageClass: "ARCHIVE",
          },
          softDeletePolicy: {
            retentionDurationSeconds: 604800, // 7 days
          },
          hierarchicalNamespace: {
            enabled: true,
          },
        });
      });

      expect(synth).toBeDefined();
    });
  });

  describe("Validation", () => {
    it("should throw error for invalid vault name", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new ArchiveStorage(scope, "test-invalid-name", {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            vaultName: "invalid..vault..name",
            storageClass: "GLACIER",
          });
        });
      }).toThrow("Vault name must contain only alphanumeric characters, hyphens, and underscores");
    });

    it("should throw error for missing vault name", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new ArchiveStorage(scope, "test-missing-name", {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            vaultName: "",
            storageClass: "GLACIER",
          });
        });
      }).toThrow("Vault name is required");
    });

    it("should throw error for invalid storage class", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new ArchiveStorage(scope, "test-invalid-class", {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            vaultName: "test-vault",
            storageClass: "INVALID_CLASS",
          });
        });
      }).toThrow("Unsupported storage class");
    });

    it("should validate retention period", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new ArchiveStorage(scope, "test-invalid-retention", {
            provider: CloudProvider.GCP,
            region: "us-central1",
            vaultName: "test-archive-bucket",
            storageClass: "ARCHIVE",
            retentionPolicy: {
              retentionPeriodSeconds: 0, // Invalid
              isLocked: true,
            },
          });
        });
      }).toThrow("Retention period must be greater than 0");
    });

    it("should validate Azure storage account name", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new ArchiveStorage(scope, "test-invalid-account", {
            provider: CloudProvider.AZURE,
            region: "East US",
            vaultName: "test-archive-container",
            storageAccountName: "Invalid-Account-Name",
            accessTier: "Archive",
          });
        });
      }).toThrow("Storage account name must be lowercase and contain only letters and numbers");
    });

    it("should validate lifecycle configuration", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new ArchiveStorage(scope, "test-invalid-lifecycle", {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            vaultName: "test-vault",
            storageClass: "GLACIER",
            lifecycleConfiguration: {
              rules: [
                {
                  id: "",
                  status: "Enabled",
                  transitions: [],
                },
              ],
            },
          });
        });
      }).toThrow("Lifecycle rule ID is required");
    });
  });

  describe("Cross-Provider Consistency", () => {
    it("should maintain consistent interface across providers", () => {
      const configs = [
        {
          provider: CloudProvider.AWS,
          region: "us-east-1",
          vaultName: "aws-glacier-vault",
          storageClass: "GLACIER",
        },
        {
          provider: CloudProvider.AZURE,
          region: "East US",
          vaultName: "azure-archive-container",
          storageAccountName: "azurearchivestorage",
          accessTier: "Archive",
        },
        {
          provider: CloudProvider.GCP,
          region: "us-central1",
          vaultName: "gcp-archive-bucket",
          storageClass: "ARCHIVE",
        },
      ];

      configs.forEach((config, index) => {
        const synth = Testing.synthScope((scope) => {
          return new ArchiveStorage(scope, `test-archive-${index}`, config);
        });

        expect(synth).toBeDefined();
      });
    });

    it("should handle storage classes consistently", () => {
      const storageClasses = {
        [CloudProvider.AWS]: ["GLACIER", "DEEP_ARCHIVE", "GLACIER_IR"],
        [CloudProvider.AZURE]: ["Archive", "Cool"],
        [CloudProvider.GCP]: ["ARCHIVE", "COLDLINE", "NEARLINE"],
      };

      Object.entries(storageClasses).forEach(([provider, classes]) => {
        classes.forEach((storageClass, index) => {
          const synth = Testing.synthScope((scope) => {
            const baseConfig = {
              provider: provider as CloudProvider,
              region: provider === CloudProvider.AZURE ? "East US" : 
                     provider === CloudProvider.GCP ? "us-central1" : "us-east-1",
              vaultName: `test-${provider}-${index}`,
            };

            const fullConfig = {
              ...baseConfig,
              ...(provider === CloudProvider.AWS && { storageClass }),
              ...(provider === CloudProvider.AZURE && { 
                storageAccountName: "teststorageacct",
                accessTier: storageClass 
              }),
              ...(provider === CloudProvider.GCP && { storageClass }),
            };

            return new ArchiveStorage(scope, `test-${provider}-${index}`, fullConfig);
          });

          expect(synth).toBeDefined();
        });
      });
    });
  });
});
