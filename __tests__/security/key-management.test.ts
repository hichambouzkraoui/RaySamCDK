// Copyright (c) HashiCorp, Inc
// SPDX-License-Identifier: MPL-2.0

import { Testing } from "cdktf";
import "cdktf/lib/testing/adapters/jest";
import {
  KeyManagement,
  CloudProvider,
} from "../../src";

describe("KeyManagement", () => {
  describe("AWS KMS", () => {
    it("should create basic AWS KMS key", () => {
      const synth = Testing.synthScope((scope) => {
        new KeyManagement(scope, "test-aws-kms-key", {
          provider: CloudProvider.AWS,
          region: "us-east-1",
          keyName: "test-encryption-key",
          description: "Test encryption key for development",
          keyUsage: "ENCRYPT_DECRYPT",
          keySpec: "SYMMETRIC_DEFAULT",
        });
      });

      expect(synth).toBeDefined();
    });

    it("should create AWS KMS key with advanced configuration", () => {
      const synth = Testing.synthScope((scope) => {
        new KeyManagement(scope, "test-aws-kms-advanced", {
          provider: CloudProvider.AWS,
          region: "us-west-2",
          keyName: "prod-encryption-key",
          description: "Production encryption key with rotation",
          keyUsage: "ENCRYPT_DECRYPT",
          keySpec: "SYMMETRIC_DEFAULT",
          customerMasterKeySpec: "SYMMETRIC_DEFAULT",
          keyRotationEnabled: true,
          deletionWindowInDays: 30,
          isEnabled: true,
          multiRegion: true,
          keyPolicy: {
            Version: "2012-10-17",
            Statement: [
              {
                Sid: "Enable IAM User Permissions",
                Effect: "Allow",
                Principal: { AWS: "arn:aws:iam::123456789012:root" },
                Action: "kms:*",
                Resource: "*",
              },
              {
                Sid: "Allow use of the key",
                Effect: "Allow",
                Principal: { AWS: "arn:aws:iam::123456789012:role/EncryptionRole" },
                Action: [
                  "kms:Encrypt",
                  "kms:Decrypt",
                  "kms:ReEncrypt*",
                  "kms:GenerateDataKey*",
                  "kms:DescribeKey",
                ],
                Resource: "*",
              },
            ],
          },
          aliases: ["alias/prod-encryption", "alias/app-encryption"],
          grants: [
            {
              granteePrincipal: "arn:aws:iam::123456789012:role/S3Role",
              operations: ["Encrypt", "Decrypt", "GenerateDataKey"],
              constraints: {
                encryptionContextSubset: {
                  Department: "Finance",
                },
              },
            },
          ],
          tags: {
            Environment: "production",
            Application: "data-encryption",
            Compliance: "pci-dss",
          },
        });
      });

      expect(synth).toBeDefined();
    });

    it("should create AWS KMS asymmetric key", () => {
      const synth = Testing.synthScope((scope) => {
        new KeyManagement(scope, "test-aws-kms-asymmetric", {
          provider: CloudProvider.AWS,
          region: "us-east-1",
          keyName: "signing-key",
          description: "Asymmetric key for digital signing",
          keyUsage: "SIGN_VERIFY",
          keySpec: "RSA_2048",
          signingAlgorithms: [
            "RSASSA_PKCS1_V1_5_SHA_256",
            "RSASSA_PKCS1_V1_5_SHA_384",
            "RSASSA_PKCS1_V1_5_SHA_512",
          ],
          keyRotationEnabled: false, // Not supported for asymmetric keys
          aliases: ["alias/document-signing"],
        });
      });

      expect(synth).toBeDefined();
    });
  });

  describe("Azure Key Vault", () => {
    it("should create basic Azure Key Vault", () => {
      const synth = Testing.synthScope((scope) => {
        new KeyManagement(scope, "test-azure-keyvault", {
          provider: CloudProvider.AZURE,
          region: "East US",
          keyName: "test-keyvault",
          skuName: "standard",
          tenantId: "12345678-1234-1234-1234-123456789012",
        });
      });

      expect(synth).toBeDefined();
    });

    it("should create Azure Key Vault with advanced configuration", () => {
      const synth = Testing.synthScope((scope) => {
        new KeyManagement(scope, "test-azure-keyvault-advanced", {
          provider: CloudProvider.AZURE,
          region: "West Europe",
          keyName: "prod-keyvault",
          skuName: "premium",
          tenantId: "12345678-1234-1234-1234-123456789012",
          enabledForDeployment: true,
          enabledForDiskEncryption: true,
          enabledForTemplateDeployment: true,
          enableSoftDelete: true,
          softDeleteRetentionDays: 90,
          enablePurgeProtection: true,
          enableRbacAuthorization: true,
          publicNetworkAccess: "Disabled",
          networkAcls: {
            defaultAction: "Deny",
            bypass: "AzureServices",
            ipRules: [
              {
                value: "203.0.113.0/24",
              },
            ],
            virtualNetworkRules: [
              {
                id: "/subscriptions/sub-id/resourceGroups/rg/providers/Microsoft.Network/virtualNetworks/vnet/subnets/keyvault-subnet",
                ignoreMissingVnetServiceEndpoint: false,
              },
            ],
          },
          accessPolicies: [
            {
              tenantId: "12345678-1234-1234-1234-123456789012",
              objectId: "87654321-4321-4321-4321-210987654321",
              keyPermissions: [
                "Get",
                "List",
                "Update",
                "Create",
                "Import",
                "Delete",
                "Recover",
                "Backup",
                "Restore",
                "Encrypt",
                "Decrypt",
                "UnwrapKey",
                "WrapKey",
                "Verify",
                "Sign",
              ],
              secretPermissions: [
                "Get",
                "List",
                "Set",
                "Delete",
                "Recover",
                "Backup",
                "Restore",
              ],
              certificatePermissions: [
                "Get",
                "List",
                "Update",
                "Create",
                "Import",
                "Delete",
                "Recover",
                "Backup",
                "Restore",
                "ManageContacts",
                "ManageIssuers",
                "GetIssuers",
                "ListIssuers",
                "SetIssuers",
                "DeleteIssuers",
              ],
            },
          ],
          privateEndpoints: [
            {
              name: "keyvault-pe",
              subnetId: "/subscriptions/sub-id/resourceGroups/rg/providers/Microsoft.Network/virtualNetworks/vnet/subnets/pe-subnet",
              privateDnsZoneId: "/subscriptions/sub-id/resourceGroups/rg/providers/Microsoft.Network/privateDnsZones/privatelink.vaultcore.azure.net",
            },
          ],
          diagnosticSettings: {
            enabled: true,
            logAnalyticsWorkspaceId: "/subscriptions/sub-id/resourceGroups/rg/providers/Microsoft.OperationalInsights/workspaces/law",
            storageAccountId: "/subscriptions/sub-id/resourceGroups/rg/providers/Microsoft.Storage/storageAccounts/diagstorage",
            retentionDays: 365,
          },
          tags: {
            environment: "production",
            compliance: "iso27001",
            team: "security",
          },
        });
      });

      expect(synth).toBeDefined();
    });

    it("should create Azure Key Vault key", () => {
      const synth = Testing.synthScope((scope) => {
        new KeyManagement(scope, "test-azure-key", {
          provider: CloudProvider.AZURE,
          region: "East US",
          keyName: "encryption-key",
          keyVaultId: "/subscriptions/sub-id/resourceGroups/rg/providers/Microsoft.KeyVault/vaults/test-keyvault",
          keyType: "RSA",
          keySize: 2048,
          keyOpts: [
            "decrypt",
            "encrypt",
            "sign",
            "unwrapKey",
            "verify",
            "wrapKey",
          ],
          rotationPolicy: {
            automatic: {
              timeAfterCreation: "P90D",
              timeBeforeExpiry: "P30D",
            },
            expireAfter: "P2Y",
            notifyBeforeExpiry: "P30D",
          },
          expirationDate: "2025-12-31T23:59:59Z",
          notBeforeDate: "2023-01-01T00:00:00Z",
        });
      });

      expect(synth).toBeDefined();
    });
  });

  describe("GCP Cloud Key Management", () => {
    it("should create basic GCP KMS key ring", () => {
      const synth = Testing.synthScope((scope) => {
        new KeyManagement(scope, "test-gcp-keyring", {
          provider: CloudProvider.GCP,
          region: "us-central1",
          keyName: "test-keyring",
          location: "us-central1",
        });
      });

      expect(synth).toBeDefined();
    });

    it("should create GCP KMS crypto key with advanced configuration", () => {
      const synth = Testing.synthScope((scope) => {
        new KeyManagement(scope, "test-gcp-cryptokey", {
          provider: CloudProvider.GCP,
          region: "europe-west1",
          keyName: "prod-encryption-key",
          keyRing: "prod-keyring",
          location: "europe-west1",
          purpose: "ENCRYPT_DECRYPT",
          algorithm: "GOOGLE_SYMMETRIC_ENCRYPTION",
          protectionLevel: "SOFTWARE",
          rotationPeriod: "7776000s", // 90 days
          nextRotationTime: "2024-01-01T00:00:00Z",
          versionTemplate: {
            algorithm: "GOOGLE_SYMMETRIC_ENCRYPTION",
            protectionLevel: "SOFTWARE",
          },
          importOnly: false,
          destroyScheduledDuration: "86400s", // 24 hours
          skipInitialVersionCreation: false,
          labels: {
            environment: "production",
            application: "data-encryption",
            team: "security",
          },
        });
      });

      expect(synth).toBeDefined();
    });

    it("should create GCP KMS asymmetric key", () => {
      const synth = Testing.synthScope((scope) => {
        new KeyManagement(scope, "test-gcp-asymmetric", {
          provider: CloudProvider.GCP,
          region: "us-central1",
          keyName: "signing-key",
          keyRing: "signing-keyring",
          location: "us-central1",
          purpose: "ASYMMETRIC_SIGN",
          algorithm: "RSA_SIGN_PKCS1_2048_SHA256",
          protectionLevel: "HSM",
          versionTemplate: {
            algorithm: "RSA_SIGN_PKCS1_2048_SHA256",
            protectionLevel: "HSM",
          },
          labels: {
            purpose: "document-signing",
            compliance: "fips-140-2",
          },
        });
      });

      expect(synth).toBeDefined();
    });

    it("should create GCP KMS with IAM bindings", () => {
      const synth = Testing.synthScope((scope) => {
        new KeyManagement(scope, "test-gcp-kms-iam", {
          provider: CloudProvider.GCP,
          region: "us-central1",
          keyName: "shared-encryption-key",
          keyRing: "shared-keyring",
          location: "global",
          purpose: "ENCRYPT_DECRYPT",
          algorithm: "GOOGLE_SYMMETRIC_ENCRYPTION",
          iamBindings: [
            {
              role: "roles/cloudkms.cryptoKeyEncrypterDecrypter",
              members: [
                "serviceAccount:app-sa@my-project.iam.gserviceaccount.com",
                "group:developers@company.com",
              ],
            },
            {
              role: "roles/cloudkms.cryptoKeyViewer",
              members: [
                "user:admin@company.com",
              ],
              condition: {
                title: "Time-based access",
                description: "Allow access only during business hours",
                expression: 'request.time.getHours() >= 9 && request.time.getHours() < 17',
              },
            },
          ],
          importJob: {
            importMethod: "RSA_OAEP_3072_SHA1_AES_256",
            protectionLevel: "HSM",
            createTime: "2023-01-01T00:00:00Z",
            expireTime: "2023-12-31T23:59:59Z",
          },
        });
      });

      expect(synth).toBeDefined();
    });
  });

  describe("Validation", () => {
    it("should throw error for invalid key name", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new KeyManagement(scope, "test-invalid-name", {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            keyName: "invalid..key..name",
            description: "Test key",
            keyUsage: "ENCRYPT_DECRYPT",
            keySpec: "SYMMETRIC_DEFAULT",
          });
        });
      }).toThrow("Key name must contain only alphanumeric characters, hyphens, and underscores");
    });

    it("should throw error for missing key name", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new KeyManagement(scope, "test-missing-name", {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            keyName: "",
            description: "Test key",
            keyUsage: "ENCRYPT_DECRYPT",
            keySpec: "SYMMETRIC_DEFAULT",
          });
        });
      }).toThrow("Key name is required");
    });

    it("should throw error for invalid key usage", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new KeyManagement(scope, "test-invalid-usage", {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            keyName: "test-key",
            description: "Test key",
            keyUsage: "INVALID_USAGE",
            keySpec: "SYMMETRIC_DEFAULT",
          });
        });
      }).toThrow("Invalid key usage");
    });

    it("should validate deletion window", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new KeyManagement(scope, "test-invalid-deletion", {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            keyName: "test-key",
            description: "Test key",
            keyUsage: "ENCRYPT_DECRYPT",
            keySpec: "SYMMETRIC_DEFAULT",
            deletionWindowInDays: 5, // Below minimum
          });
        });
      }).toThrow("Deletion window must be between 7 and 30 days");
    });

    it("should validate Azure tenant ID format", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new KeyManagement(scope, "test-invalid-tenant", {
            provider: CloudProvider.AZURE,
            region: "East US",
            keyName: "test-keyvault",
            skuName: "standard",
            tenantId: "invalid-tenant-id",
          });
        });
      }).toThrow("Invalid tenant ID format");
    });

    it("should validate GCP location", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new KeyManagement(scope, "test-invalid-location", {
            provider: CloudProvider.GCP,
            region: "us-central1",
            keyName: "test-keyring",
            location: "invalid-location",
          });
        });
      }).toThrow("Invalid location for GCP KMS");
    });

    it("should validate key rotation settings", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new KeyManagement(scope, "test-invalid-rotation", {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            keyName: "test-key",
            description: "Test key",
            keyUsage: "SIGN_VERIFY", // Asymmetric keys don't support rotation
            keySpec: "RSA_2048",
            keyRotationEnabled: true,
          });
        });
      }).toThrow("Key rotation is not supported for asymmetric keys");
    });
  });

  describe("Cross-Provider Consistency", () => {
    it("should maintain consistent interface across providers", () => {
      const configs = [
        {
          provider: CloudProvider.AWS,
          region: "us-east-1",
          keyName: "aws-encryption-key",
          description: "AWS encryption key",
          keyUsage: "ENCRYPT_DECRYPT",
          keySpec: "SYMMETRIC_DEFAULT",
        },
        {
          provider: CloudProvider.AZURE,
          region: "East US",
          keyName: "azure-keyvault",
          skuName: "standard",
          tenantId: "12345678-1234-1234-1234-123456789012",
        },
        {
          provider: CloudProvider.GCP,
          region: "us-central1",
          keyName: "gcp-keyring",
          location: "us-central1",
        },
      ];

      configs.forEach((config, index) => {
        const synth = Testing.synthScope((scope) => {
          return new KeyManagement(scope, `test-key-${index}`, config);
        });

        expect(synth).toBeDefined();
      });
    });

    it("should handle key purposes consistently", () => {
      const keyPurposes = {
        [CloudProvider.AWS]: [
          { keyUsage: "ENCRYPT_DECRYPT", keySpec: "SYMMETRIC_DEFAULT" },
          { keyUsage: "SIGN_VERIFY", keySpec: "RSA_2048" },
        ],
        [CloudProvider.AZURE]: [
          { keyType: "RSA", keySize: 2048 },
          { keyType: "EC", curve: "P-256" },
        ],
        [CloudProvider.GCP]: [
          { purpose: "ENCRYPT_DECRYPT", algorithm: "GOOGLE_SYMMETRIC_ENCRYPTION" },
          { purpose: "ASYMMETRIC_SIGN", algorithm: "RSA_SIGN_PKCS1_2048_SHA256" },
        ],
      };

      Object.entries(keyPurposes).forEach(([provider, configs]) => {
        configs.forEach((config, index) => {
          const synth = Testing.synthScope((scope) => {
            const baseConfig = {
              provider: provider as CloudProvider,
              region: provider === CloudProvider.AZURE ? "East US" : 
                     provider === CloudProvider.GCP ? "us-central1" : "us-east-1",
              keyName: `test-${provider}-${index}`,
            };

            const fullConfig = {
              ...baseConfig,
              ...config,
              ...(provider === CloudProvider.AWS && { description: "Test key" }),
              ...(provider === CloudProvider.AZURE && { 
                skuName: "standard",
                tenantId: "12345678-1234-1234-1234-123456789012" 
              }),
              ...(provider === CloudProvider.GCP && { 
                location: "us-central1",
                keyRing: "test-keyring" 
              }),
            };

            return new KeyManagement(scope, `test-${provider}-${index}`, fullConfig);
          });

          expect(synth).toBeDefined();
        });
      });
    });
  });
});
