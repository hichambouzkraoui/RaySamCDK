// Copyright (c) HashiCorp, Inc
// SPDX-License-Identifier: MPL-2.0

import { Testing } from "cdktf";
import "cdktf/lib/testing/adapters/jest";
import {
  IAM,
  CloudProvider,
} from "../../src";

describe("IAM", () => {
  describe("AWS IAM", () => {
    it("should create basic AWS IAM role", () => {
      const synth = Testing.synthScope((scope) => {
        new IAM(scope, "test-aws-iam-role", {
          provider: CloudProvider.AWS,
          region: "us-east-1",
          resourceType: "role",
          name: "test-execution-role",
          assumeRolePolicy: {
            Version: "2012-10-17",
            Statement: [
              {
                Effect: "Allow",
                Principal: { Service: "lambda.amazonaws.com" },
                Action: "sts:AssumeRole",
              },
            ],
          },
        });
      });

      expect(synth).toBeDefined();
    });

    it("should create AWS IAM user with policies", () => {
      const synth = Testing.synthScope((scope) => {
        new IAM(scope, "test-aws-iam-user", {
          provider: CloudProvider.AWS,
          region: "us-east-1",
          resourceType: "user",
          name: "test-user",
          path: "/developers/",
          policies: [
            {
              name: "S3ReadOnlyAccess",
              policy: {
                Version: "2012-10-17",
                Statement: [
                  {
                    Effect: "Allow",
                    Action: ["s3:GetObject", "s3:ListBucket"],
                    Resource: ["arn:aws:s3:::my-bucket/*", "arn:aws:s3:::my-bucket"],
                  },
                ],
              },
            },
          ],
          managedPolicyArns: [
            "arn:aws:iam::aws:policy/ReadOnlyAccess",
          ],
          groups: ["developers", "readonly-users"],
          tags: {
            Department: "Engineering",
            Team: "Backend",
          },
        });
      });

      expect(synth).toBeDefined();
    });

    it("should create AWS IAM group with permissions", () => {
      const synth = Testing.synthScope((scope) => {
        new IAM(scope, "test-aws-iam-group", {
          provider: CloudProvider.AWS,
          region: "us-east-1",
          resourceType: "group",
          name: "developers",
          path: "/teams/",
          policies: [
            {
              name: "DeveloperAccess",
              policy: {
                Version: "2012-10-17",
                Statement: [
                  {
                    Effect: "Allow",
                    Action: [
                      "ec2:*",
                      "s3:*",
                      "lambda:*",
                      "logs:*",
                    ],
                    Resource: "*",
                    Condition: {
                      StringEquals: {
                        "aws:RequestedRegion": ["us-east-1", "us-west-2"],
                      },
                    },
                  },
                  {
                    Effect: "Deny",
                    Action: [
                      "ec2:TerminateInstances",
                      "s3:DeleteBucket",
                    ],
                    Resource: "*",
                  },
                ],
              },
            },
          ],
          managedPolicyArns: [
            "arn:aws:iam::aws:policy/PowerUserAccess",
          ],
        });
      });

      expect(synth).toBeDefined();
    });

    it("should create AWS IAM policy", () => {
      const synth = Testing.synthScope((scope) => {
        new IAM(scope, "test-aws-iam-policy", {
          provider: CloudProvider.AWS,
          region: "us-east-1",
          resourceType: "policy",
          name: "CrossAccountS3Access",
          description: "Allow cross-account S3 access",
          path: "/cross-account/",
          policy: {
            Version: "2012-10-17",
            Statement: [
              {
                Sid: "AllowCrossAccountS3Access",
                Effect: "Allow",
                Action: [
                  "s3:GetObject",
                  "s3:PutObject",
                  "s3:DeleteObject",
                ],
                Resource: "arn:aws:s3:::shared-bucket/*",
                Principal: {
                  AWS: "arn:aws:iam::123456789012:root",
                },
              },
            ],
          },
        });
      });

      expect(synth).toBeDefined();
    });
  });

  describe("Azure Active Directory / Entra ID", () => {
    it("should create basic Azure AD application", () => {
      const synth = Testing.synthScope((scope) => {
        new IAM(scope, "test-azure-ad-app", {
          provider: CloudProvider.AZURE,
          region: "East US",
          resourceType: "application",
          name: "test-application",
          displayName: "Test Application",
          signInAudience: "AzureADMyOrg",
          requiredResourceAccess: [
            {
              resourceAppId: "00000003-0000-0000-c000-000000000000", // Microsoft Graph
              resourceAccess: [
                {
                  id: "e1fe6dd8-ba31-4d61-89e7-88639da4683d", // User.Read
                  type: "Scope",
                },
              ],
            },
          ],
        });
      });

      expect(synth).toBeDefined();
    });

    it("should create Azure AD service principal with role assignments", () => {
      const synth = Testing.synthScope((scope) => {
        new IAM(scope, "test-azure-sp", {
          provider: CloudProvider.AZURE,
          region: "East US",
          resourceType: "servicePrincipal",
          name: "test-service-principal",
          applicationId: "12345678-1234-1234-1234-123456789012",
          roleAssignments: [
            {
              scope: "/subscriptions/sub-id/resourceGroups/rg-test",
              roleDefinitionId: "/subscriptions/sub-id/providers/Microsoft.Authorization/roleDefinitions/b24988ac-6180-42a0-ab88-20f7382dd24c", // Contributor
            },
            {
              scope: "/subscriptions/sub-id/resourceGroups/rg-storage",
              roleDefinitionId: "/subscriptions/sub-id/providers/Microsoft.Authorization/roleDefinitions/ba92f5b4-2d11-453d-a403-e96b0029c9fe", // Storage Blob Data Contributor
            },
          ],
          tags: {
            environment: "production",
            application: "web-api",
          },
        });
      });

      expect(synth).toBeDefined();
    });

    it("should create Azure AD group with members", () => {
      const synth = Testing.synthScope((scope) => {
        new IAM(scope, "test-azure-ad-group", {
          provider: CloudProvider.AZURE,
          region: "East US",
          resourceType: "group",
          name: "developers-group",
          displayName: "Developers Group",
          description: "Group for development team members",
          mailEnabled: false,
          securityEnabled: true,
          groupTypes: ["Unified"],
          members: [
            "user1@contoso.com",
            "user2@contoso.com",
            "user3@contoso.com",
          ],
          owners: [
            "admin@contoso.com",
          ],
          roleAssignments: [
            {
              scope: "/subscriptions/sub-id/resourceGroups/rg-dev",
              roleDefinitionId: "/subscriptions/sub-id/providers/Microsoft.Authorization/roleDefinitions/b24988ac-6180-42a0-ab88-20f7382dd24c",
            },
          ],
        });
      });

      expect(synth).toBeDefined();
    });

    it("should create Azure custom role definition", () => {
      const synth = Testing.synthScope((scope) => {
        new IAM(scope, "test-azure-custom-role", {
          provider: CloudProvider.AZURE,
          region: "East US",
          resourceType: "roleDefinition",
          name: "Custom VM Operator",
          description: "Can start, stop, and restart virtual machines",
          scope: "/subscriptions/sub-id",
          permissions: [
            {
              actions: [
                "Microsoft.Compute/virtualMachines/start/action",
                "Microsoft.Compute/virtualMachines/restart/action",
                "Microsoft.Compute/virtualMachines/deallocate/action",
                "Microsoft.Compute/virtualMachines/read",
              ],
              notActions: [
                "Microsoft.Compute/virtualMachines/delete",
              ],
              dataActions: [],
              notDataActions: [],
            },
          ],
          assignableScopes: [
            "/subscriptions/sub-id/resourceGroups/rg-compute",
          ],
        });
      });

      expect(synth).toBeDefined();
    });
  });

  describe("GCP Cloud IAM", () => {
    it("should create basic GCP service account", () => {
      const synth = Testing.synthScope((scope) => {
        new IAM(scope, "test-gcp-service-account", {
          provider: CloudProvider.GCP,
          region: "us-central1",
          resourceType: "serviceAccount",
          name: "test-service-account",
          accountId: "test-sa",
          displayName: "Test Service Account",
          description: "Service account for testing purposes",
        });
      });

      expect(synth).toBeDefined();
    });

    it("should create GCP service account with IAM bindings", () => {
      const synth = Testing.synthScope((scope) => {
        new IAM(scope, "test-gcp-sa-bindings", {
          provider: CloudProvider.GCP,
          region: "us-central1",
          resourceType: "serviceAccount",
          name: "compute-service-account",
          accountId: "compute-sa",
          displayName: "Compute Service Account",
          description: "Service account for compute operations",
          iamBindings: [
            {
              role: "roles/compute.instanceAdmin.v1",
              members: [
                "serviceAccount:compute-sa@my-project.iam.gserviceaccount.com",
              ],
            },
            {
              role: "roles/storage.objectViewer",
              members: [
                "serviceAccount:compute-sa@my-project.iam.gserviceaccount.com",
              ],
              condition: {
                title: "Storage access condition",
                description: "Allow access only to specific bucket",
                expression: 'resource.name.startsWith("projects/_/buckets/my-bucket/")',
              },
            },
          ],
          keys: [
            {
              keyAlgorithm: "KEY_ALG_RSA_2048",
              privateKeyType: "TYPE_GOOGLE_CREDENTIALS_FILE",
            },
          ],
        });
      });

      expect(synth).toBeDefined();
    });

    it("should create GCP custom role", () => {
      const synth = Testing.synthScope((scope) => {
        new IAM(scope, "test-gcp-custom-role", {
          provider: CloudProvider.GCP,
          region: "us-central1",
          resourceType: "customRole",
          name: "customComputeOperator",
          title: "Custom Compute Operator",
          description: "Custom role for compute operations",
          stage: "GA",
          includedPermissions: [
            "compute.instances.start",
            "compute.instances.stop",
            "compute.instances.reset",
            "compute.instances.get",
            "compute.instances.list",
          ],
          excludedPermissions: [
            "compute.instances.delete",
          ],
        });
      });

      expect(synth).toBeDefined();
    });

    it("should create GCP IAM policy binding", () => {
      const synth = Testing.synthScope((scope) => {
        new IAM(scope, "test-gcp-iam-binding", {
          provider: CloudProvider.GCP,
          region: "us-central1",
          resourceType: "iamBinding",
          name: "project-iam-binding",
          resource: "projects/my-project",
          role: "roles/viewer",
          members: [
            "user:admin@company.com",
            "group:developers@company.com",
            "serviceAccount:app-sa@my-project.iam.gserviceaccount.com",
          ],
          condition: {
            title: "Time-based access",
            description: "Allow access only during business hours",
            expression: 'request.time.getHours() >= 9 && request.time.getHours() < 17',
          },
        });
      });

      expect(synth).toBeDefined();
    });

    it("should create GCP organization policy", () => {
      const synth = Testing.synthScope((scope) => {
        new IAM(scope, "test-gcp-org-policy", {
          provider: CloudProvider.GCP,
          region: "us-central1",
          resourceType: "organizationPolicy",
          name: "compute-vm-external-ip-policy",
          parent: "organizations/123456789012",
          constraint: "compute.vmExternalIpAccess",
          listPolicy: {
            allow: {
              all: false,
              values: [
                "projects/allowed-project-1",
                "projects/allowed-project-2",
              ],
            },
            deny: {
              values: [
                "projects/restricted-project",
              ],
            },
            suggestedValue: "projects/default-project",
            inheritFromParent: false,
          },
          booleanPolicy: {
            enforced: true,
          },
          restoreDefault: false,
        });
      });

      expect(synth).toBeDefined();
    });
  });

  describe("Validation", () => {
    it("should throw error for invalid resource name", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new IAM(scope, "test-invalid-name", {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            resourceType: "role",
            name: "invalid..role..name",
            assumeRolePolicy: {
              Version: "2012-10-17",
              Statement: [],
            },
          });
        });
      }).toThrow("Resource name must contain only alphanumeric characters, hyphens, and underscores");
    });

    it("should throw error for missing resource name", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new IAM(scope, "test-missing-name", {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            resourceType: "role",
            name: "",
            assumeRolePolicy: {
              Version: "2012-10-17",
              Statement: [],
            },
          });
        });
      }).toThrow("Resource name is required");
    });

    it("should throw error for invalid resource type", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new IAM(scope, "test-invalid-type", {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            resourceType: "invalid-type",
            name: "test-resource",
          });
        });
      }).toThrow("Unsupported resource type");
    });

    it("should validate AWS policy document", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new IAM(scope, "test-invalid-policy", {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            resourceType: "policy",
            name: "test-policy",
            policy: {
              Version: "2012-10-17",
              Statement: [], // Empty statements not allowed
            },
          });
        });
      }).toThrow("Policy must contain at least one statement");
    });

    it("should validate Azure application configuration", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new IAM(scope, "test-invalid-app", {
            provider: CloudProvider.AZURE,
            region: "East US",
            resourceType: "application",
            name: "test-app",
            signInAudience: "InvalidAudience",
          });
        });
      }).toThrow("Invalid sign-in audience");
    });

    it("should validate GCP service account ID", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new IAM(scope, "test-invalid-sa-id", {
            provider: CloudProvider.GCP,
            region: "us-central1",
            resourceType: "serviceAccount",
            name: "test-service-account",
            accountId: "Invalid_Account_ID",
          });
        });
      }).toThrow("Service account ID must contain only lowercase letters, numbers, and hyphens");
    });
  });

  describe("Cross-Provider Consistency", () => {
    it("should maintain consistent interface across providers", () => {
      const configs = [
        {
          provider: CloudProvider.AWS,
          region: "us-east-1",
          resourceType: "role",
          name: "aws-execution-role",
          assumeRolePolicy: {
            Version: "2012-10-17",
            Statement: [
              {
                Effect: "Allow",
                Principal: { Service: "lambda.amazonaws.com" },
                Action: "sts:AssumeRole",
              },
            ],
          },
        },
        {
          provider: CloudProvider.AZURE,
          region: "East US",
          resourceType: "servicePrincipal",
          name: "azure-service-principal",
          applicationId: "12345678-1234-1234-1234-123456789012",
        },
        {
          provider: CloudProvider.GCP,
          region: "us-central1",
          resourceType: "serviceAccount",
          name: "gcp-service-account",
          accountId: "gcp-sa",
          displayName: "GCP Service Account",
        },
      ];

      configs.forEach((config, index) => {
        const synth = Testing.synthScope((scope) => {
          return new IAM(scope, `test-iam-${index}`, config);
        });

        expect(synth).toBeDefined();
      });
    });

    it("should handle resource types consistently", () => {
      const resourceTypes = {
        [CloudProvider.AWS]: ["role", "user", "group", "policy"],
        [CloudProvider.AZURE]: ["application", "servicePrincipal", "group", "roleDefinition"],
        [CloudProvider.GCP]: ["serviceAccount", "customRole", "iamBinding", "organizationPolicy"],
      };

      Object.entries(resourceTypes).forEach(([provider, types]) => {
        types.forEach((resourceType, index) => {
          const synth = Testing.synthScope((scope) => {
            const baseConfig = {
              provider: provider as CloudProvider,
              region: provider === CloudProvider.AZURE ? "East US" : 
                     provider === CloudProvider.GCP ? "us-central1" : "us-east-1",
              resourceType,
              name: `test-${provider}-${resourceType}`,
            };

            const fullConfig = {
              ...baseConfig,
              ...(provider === CloudProvider.AWS && resourceType === "role" && {
                assumeRolePolicy: {
                  Version: "2012-10-17",
                  Statement: [
                    {
                      Effect: "Allow",
                      Principal: { Service: "lambda.amazonaws.com" },
                      Action: "sts:AssumeRole",
                    },
                  ],
                },
              }),
              ...(provider === CloudProvider.AZURE && resourceType === "servicePrincipal" && {
                applicationId: "12345678-1234-1234-1234-123456789012",
              }),
              ...(provider === CloudProvider.GCP && resourceType === "serviceAccount" && {
                accountId: `test-sa-${index}`,
                displayName: `Test Service Account ${index}`,
              }),
            };

            return new IAM(scope, `test-${provider}-${resourceType}-${index}`, fullConfig);
          });

          expect(synth).toBeDefined();
        });
      });
    });
  });
});
