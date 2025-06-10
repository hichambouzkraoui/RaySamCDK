// Copyright (c) HashiCorp, Inc
// SPDX-License-Identifier: MPL-2.0

import { Testing } from "cdktf";
import "cdktf/lib/testing/adapters/jest";
import {
  ObjectStorage,
  CloudProvider,
  StorageAccessTier,
} from "../../src";

describe("ObjectStorage", () => {
  describe("AWS S3", () => {
    it("should create basic AWS S3 bucket", () => {
      const storage = Testing.synthScope((scope) => {
        return new ObjectStorage(scope, "test-aws-s3", {
          provider: CloudProvider.AWS,
          region: "us-east-1",
          bucketName: "test-bucket-aws",
          accessTier: StorageAccessTier.HOT,
        });
      });

      expect(storage).toBeDefined();
      expect(storage.getProvider()).toBe(CloudProvider.AWS);
      expect(storage.getRegion()).toBe("us-east-1");
      expect(storage.getBucketName()).toBe("test-bucket-aws");
      expect(storage.getAccessTier()).toBe(StorageAccessTier.HOT);
    });

    it("should create AWS S3 bucket with advanced configuration", () => {
      const storage = Testing.synthScope((scope) => {
        return new ObjectStorage(scope, "test-aws-s3-advanced", {
          provider: CloudProvider.AWS,
          region: "us-west-2",
          bucketName: "test-advanced-bucket",
          accessTier: StorageAccessTier.HOT,
          versioning: { enabled: true },
          encryption: {
            enabled: true,
            kmsKeyId: "arn:aws:kms:us-west-2:123456789012:key/12345678-1234-1234-1234-123456789012",
          },
          publicAccess: {
            blockPublicAcls: true,
            blockPublicPolicy: true,
            ignorePublicAcls: true,
            restrictPublicBuckets: true,
          },
          lifecycleRules: [
            {
              id: "transition-to-ia",
              enabled: true,
              transitions: [
                {
                  days: 30,
                  storageClass: "STANDARD_IA",
                },
                {
                  days: 90,
                  storageClass: "GLACIER",
                },
              ],
            },
          ],
          cors: {
            corsRules: [
              {
                allowedHeaders: ["*"],
                allowedMethods: ["GET", "PUT", "POST"],
                allowedOrigins: ["https://example.com"],
                maxAgeSeconds: 3600,
              },
            ],
          },
          tags: {
            Environment: "production",
            Team: "data",
          },
        });
      });

      expect(storage).toBeDefined();
      expect(storage.getBucketName()).toBe("test-advanced-bucket");
    });

    it("should create AWS S3 bucket with static website hosting", () => {
      const storage = Testing.synthScope((scope) => {
        return new ObjectStorage(scope, "test-aws-s3-website", {
          provider: CloudProvider.AWS,
          region: "us-east-1",
          bucketName: "test-website-bucket",
          accessTier: StorageAccessTier.HOT,
          staticWebsite: {
            enabled: true,
            indexDocument: "index.html",
            errorDocument: "error.html",
          },
          publicAccess: {
            blockPublicAcls: false,
            blockPublicPolicy: false,
            ignorePublicAcls: false,
            restrictPublicBuckets: false,
          },
        });
      });

      expect(storage).toBeDefined();
    });

    it("should handle S3 bucket with replication", () => {
      const storage = Testing.synthScope((scope) => {
        return new ObjectStorage(scope, "test-aws-s3-replication", {
          provider: CloudProvider.AWS,
          region: "us-east-1",
          bucketName: "test-replication-source",
          accessTier: StorageAccessTier.HOT,
          versioning: { enabled: true },
          replication: {
            enabled: true,
            destinationBucket: "test-replication-destination",
            destinationRegion: "us-west-2",
            roleArn: "arn:aws:iam::123456789012:role/replication-role",
          },
        });
      });

      expect(storage).toBeDefined();
    });
  });

  describe("Azure Blob Storage", () => {
    it("should create basic Azure Blob Storage", () => {
      const storage = Testing.synthScope((scope) => {
        return new ObjectStorage(scope, "test-azure-blob", {
          provider: CloudProvider.AZURE,
          region: "East US",
          bucketName: "test-container-azure",
          accessTier: StorageAccessTier.COOL,
          metadata: {
            resourceGroupName: "rg-storage",
            storageAccountName: "teststorageaccount",
          },
        });
      });

      expect(storage).toBeDefined();
      expect(storage.getProvider()).toBe(CloudProvider.AZURE);
      expect(storage.getRegion()).toBe("East US");
      expect(storage.getBucketName()).toBe("test-container-azure");
      expect(storage.getAccessTier()).toBe(StorageAccessTier.COOL);
    });

    it("should create Azure Blob Storage with advanced configuration", () => {
      const storage = Testing.synthScope((scope) => {
        return new ObjectStorage(scope, "test-azure-blob-advanced", {
          provider: CloudProvider.AZURE,
          region: "West Europe",
          bucketName: "test-advanced-container",
          accessTier: StorageAccessTier.HOT,
          versioning: { enabled: true },
          encryption: {
            enabled: true,
            encryptionScope: "test-encryption-scope",
          },
          publicAccess: {
            allowBlobPublicAccess: false,
            allowContainerPublicAccess: false,
          },
          lifecycleRules: [
            {
              id: "move-to-cool",
              enabled: true,
              filters: {
                blobTypes: ["blockBlob"],
                prefixMatch: ["logs/"],
              },
              actions: {
                baseBlob: {
                  tierToCool: { daysAfterModificationGreaterThan: 30 },
                  tierToArchive: { daysAfterModificationGreaterThan: 90 },
                  delete: { daysAfterModificationGreaterThan: 365 },
                },
              },
            },
          ],
          metadata: {
            resourceGroupName: "rg-storage-advanced",
            storageAccountName: "advancedstorageacct",
            storageAccountTier: "Standard",
            storageAccountReplication: "LRS",
          },
        });
      });

      expect(storage).toBeDefined();
    });

    it("should handle Azure Blob Storage with immutability policy", () => {
      const storage = Testing.synthScope((scope) => {
        return new ObjectStorage(scope, "test-azure-immutable", {
          provider: CloudProvider.AZURE,
          region: "East US",
          bucketName: "test-immutable-container",
          accessTier: StorageAccessTier.HOT,
          immutabilityPolicy: {
            enabled: true,
            retentionPeriodDays: 2555, // 7 years
            allowProtectedAppendWrites: false,
          },
          metadata: {
            resourceGroupName: "rg-compliance",
            storageAccountName: "compliancestorageacct",
          },
        });
      });

      expect(storage).toBeDefined();
    });
  });

  describe("GCP Cloud Storage", () => {
    it("should create basic GCP Cloud Storage", () => {
      const storage = Testing.synthScope((scope) => {
        return new ObjectStorage(scope, "test-gcp-storage", {
          provider: CloudProvider.GCP,
          region: "us-central1",
          bucketName: "test-bucket-gcp",
          accessTier: StorageAccessTier.HOT,
          metadata: {
            projectId: "my-gcp-project",
          },
        });
      });

      expect(storage).toBeDefined();
      expect(storage.getProvider()).toBe(CloudProvider.GCP);
      expect(storage.getRegion()).toBe("us-central1");
      expect(storage.getBucketName()).toBe("test-bucket-gcp");
      expect(storage.getAccessTier()).toBe(StorageAccessTier.HOT);
    });

    it("should create GCP Cloud Storage with advanced configuration", () => {
      const storage = Testing.synthScope((scope) => {
        return new ObjectStorage(scope, "test-gcp-storage-advanced", {
          provider: CloudProvider.GCP,
          region: "europe-west1",
          bucketName: "test-advanced-gcp-bucket",
          accessTier: StorageAccessTier.COLD,
          versioning: { enabled: true },
          encryption: {
            enabled: true,
            kmsKeyName: "projects/my-project/locations/europe-west1/keyRings/my-ring/cryptoKeys/my-key",
          },
          uniformBucketLevelAccess: true,
          lifecycleRules: [
            {
              id: "delete-old-versions",
              enabled: true,
              condition: {
                age: 365,
                isLive: false,
              },
              action: {
                type: "Delete",
              },
            },
            {
              id: "transition-to-nearline",
              enabled: true,
              condition: {
                age: 30,
                matchesStorageClass: ["STANDARD"],
              },
              action: {
                type: "SetStorageClass",
                storageClass: "NEARLINE",
              },
            },
          ],
          cors: {
            corsRules: [
              {
                origin: ["https://example.com"],
                method: ["GET", "POST"],
                responseHeader: ["Content-Type"],
                maxAgeSeconds: 3600,
              },
            ],
          },
          metadata: {
            projectId: "my-gcp-project",
            labels: {
              environment: "production",
              team: "data-engineering",
            },
          },
        });
      });

      expect(storage).toBeDefined();
    });

    it("should create GCP Cloud Storage with requester pays", () => {
      const storage = Testing.synthScope((scope) => {
        return new ObjectStorage(scope, "test-gcp-requester-pays", {
          provider: CloudProvider.GCP,
          region: "asia-southeast1",
          bucketName: "test-requester-pays-bucket",
          accessTier: StorageAccessTier.HOT,
          requesterPays: true,
          metadata: {
            projectId: "my-gcp-project",
          },
        });
      });

      expect(storage).toBeDefined();
    });

    it("should handle GCP Cloud Storage with retention policy", () => {
      const storage = Testing.synthScope((scope) => {
        return new ObjectStorage(scope, "test-gcp-retention", {
          provider: CloudProvider.GCP,
          region: "us-central1",
          bucketName: "test-retention-bucket",
          accessTier: StorageAccessTier.HOT,
          retentionPolicy: {
            retentionPeriodSeconds: 31536000, // 1 year
            isLocked: false,
          },
          metadata: {
            projectId: "my-gcp-project",
          },
        });
      });

      expect(storage).toBeDefined();
    });
  });

  describe("Validation", () => {
    it("should throw error for invalid bucket name", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new ObjectStorage(scope, "test-invalid-bucket", {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            bucketName: "INVALID_BUCKET_NAME", // Uppercase not allowed
          });
        });
      }).toThrow("Bucket name must contain only lowercase letters, numbers, and hyphens");
    });

    it("should throw error for bucket name too short", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new ObjectStorage(scope, "test-short-name", {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            bucketName: "ab", // Too short
          });
        });
      }).toThrow("Bucket name must be between 3 and 63 characters long");
    });

    it("should throw error for bucket name too long", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new ObjectStorage(scope, "test-long-name", {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            bucketName: "a".repeat(64), // Too long
          });
        });
      }).toThrow("Bucket name must be between 3 and 63 characters long");
    });

    it("should throw error for bucket name starting with hyphen", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new ObjectStorage(scope, "test-hyphen-start", {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            bucketName: "-invalid-bucket",
          });
        });
      }).toThrow("Bucket name cannot start or end with a hyphen");
    });

    it("should throw error for bucket name ending with hyphen", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new ObjectStorage(scope, "test-hyphen-end", {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            bucketName: "invalid-bucket-",
          });
        });
      }).toThrow("Bucket name cannot start or end with a hyphen");
    });

    it("should throw error for missing bucket name", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new ObjectStorage(scope, "test-missing-name", {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            bucketName: "",
          });
        });
      }).toThrow("Bucket name is required");
    });

    it("should throw error for invalid lifecycle rule", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new ObjectStorage(scope, "test-invalid-lifecycle", {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            bucketName: "test-bucket",
            lifecycleRules: [
              {
                id: "",
                enabled: true,
                transitions: [],
              },
            ],
          });
        });
      }).toThrow("Lifecycle rule ID is required");
    });

    it("should validate CORS configuration", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new ObjectStorage(scope, "test-invalid-cors", {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            bucketName: "test-bucket",
            cors: {
              corsRules: [
                {
                  allowedHeaders: [],
                  allowedMethods: [], // Empty methods not allowed
                  allowedOrigins: ["https://example.com"],
                  maxAgeSeconds: 3600,
                },
              ],
            },
          });
        });
      }).toThrow("CORS rule must specify at least one allowed method");
    });

    it("should validate encryption configuration", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new ObjectStorage(scope, "test-invalid-encryption", {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            bucketName: "test-bucket",
            encryption: {
              enabled: true,
              kmsKeyId: "", // Empty KMS key ID
            },
          });
        });
      }).toThrow("KMS key ID is required when encryption is enabled");
    });
  });

  describe("Storage Operations", () => {
    it("should support storage lifecycle operations", () => {
      const storage = Testing.synthScope((scope) => {
        return new ObjectStorage(scope, "test-operations", {
          provider: CloudProvider.AWS,
          region: "us-east-1",
          bucketName: "test-operations-bucket",
          accessTier: StorageAccessTier.HOT,
        });
      });

      expect(storage.getBucketName()).toBe("test-operations-bucket");
      expect(storage.getAccessTier()).toBe(StorageAccessTier.HOT);
      expect(storage.getProvider()).toBe(CloudProvider.AWS);
      expect(storage.getRegion()).toBe("us-east-1");
      expect(storage.getBucketArn()).toBeDefined();
    });

    it("should provide resource identifiers", () => {
      const storage = Testing.synthScope((scope) => {
        return new ObjectStorage(scope, "test-identifiers", {
          provider: CloudProvider.AWS,
          region: "us-east-1",
          bucketName: "test-identifiers-bucket",
          accessTier: StorageAccessTier.HOT,
        });
      });

      expect(storage.getResourceId()).toBeDefined();
      expect(storage.getResourceArn()).toBeDefined();
      expect(storage.getBucketArn()).toBeDefined();
    });
  });

  describe("Cross-Provider Consistency", () => {
    it("should maintain consistent interface across providers", () => {
      const configs = [
        {
          provider: CloudProvider.AWS,
          region: "us-east-1",
          bucketName: "test-aws-bucket",
          metadata: undefined,
        },
        {
          provider: CloudProvider.AZURE,
          region: "East US",
          bucketName: "test-azure-container",
          metadata: {
            resourceGroupName: "rg-test",
            storageAccountName: "teststorageacct",
          },
        },
        {
          provider: CloudProvider.GCP,
          region: "us-central1",
          bucketName: "test-gcp-bucket",
          metadata: { projectId: "test-project" },
        },
      ];

      configs.forEach((config, index) => {
        const storage = Testing.synthScope((scope) => {
          return new ObjectStorage(scope, `test-storage-${index}`, {
            provider: config.provider,
            region: config.region,
            bucketName: config.bucketName,
            accessTier: StorageAccessTier.HOT,
            metadata: config.metadata,
          });
        });

        expect(storage.getProvider()).toBe(config.provider);
        expect(storage.getRegion()).toBe(config.region);
        expect(storage.getBucketName()).toBe(config.bucketName);
        expect(storage.getAccessTier()).toBe(StorageAccessTier.HOT);
        expect(storage.getResourceId()).toBeDefined();
        expect(storage.getResourceArn()).toBeDefined();
      });
    });

    it("should handle access tiers consistently", () => {
      const tiers = [StorageAccessTier.HOT, StorageAccessTier.COOL, StorageAccessTier.COLD, StorageAccessTier.ARCHIVE];

      tiers.forEach((tier, index) => {
        const storage = Testing.synthScope((scope) => {
          return new ObjectStorage(scope, `test-tier-${index}`, {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            bucketName: `test-tier-${tier}-bucket`,
            accessTier: tier,
          });
        });

        expect(storage.getAccessTier()).toBe(tier);
      });
    });
  });
});
