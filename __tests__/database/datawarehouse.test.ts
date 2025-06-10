// Copyright (c) HashiCorp, Inc
// SPDX-License-Identifier: MPL-2.0

import { Testing } from "cdktf";
import "cdktf/lib/testing/adapters/jest";
import {
  DataWarehouse,
  CloudProvider,
} from "../../src";

describe("DataWarehouse", () => {
  describe("AWS Redshift", () => {
    it("should create basic AWS Redshift cluster", () => {
      const synth = Testing.synthScope((scope) => {
        new DataWarehouse(scope, "test-aws-redshift", {
          provider: CloudProvider.AWS,
          region: "us-east-1",
          clusterName: "test-redshift-cluster",
          nodeType: "dc2.large",
          numberOfNodes: 2,
          databaseName: "analytics",
          masterUsername: "admin",
        });
      });

      expect(synth).toBeDefined();
    });

    it("should create AWS Redshift with advanced configuration", () => {
      const synth = Testing.synthScope((scope) => {
        new DataWarehouse(scope, "test-aws-redshift-advanced", {
          provider: CloudProvider.AWS,
          region: "us-west-2",
          clusterName: "prod-redshift-cluster",
          nodeType: "ra3.xlplus",
          numberOfNodes: 4,
          databaseName: "datawarehouse",
          masterUsername: "dwadmin",
          masterUserPassword: "SecurePassword123!",
          port: 5439,
          clusterVersion: "1.0",
          clusterParameterGroupName: "custom-redshift-params",
          clusterSubnetGroupName: "redshift-subnet-group",
          vpcSecurityGroupIds: ["sg-12345678"],
          availabilityZone: "us-west-2a",
          preferredMaintenanceWindow: "sun:05:00-sun:06:00",
          automatedSnapshotRetentionPeriod: 7,
          manualSnapshotRetentionPeriod: 365,
          snapshotIdentifier: "prod-snapshot-2023",
          snapshotClusterIdentifier: "source-cluster",
          finalSnapshotIdentifier: "final-snapshot",
          skipFinalSnapshot: false,
          encrypted: true,
          kmsKeyId: "arn:aws:kms:us-west-2:123456789012:key/12345678-1234-1234-1234-123456789012",
          enhancedVpcRouting: true,
          iamRoles: [
            "arn:aws:iam::123456789012:role/RedshiftRole",
            "arn:aws:iam::123456789012:role/S3AccessRole",
          ],
          loggingProperties: {
            enable: true,
            bucketName: "redshift-logs-bucket",
            s3KeyPrefix: "cluster-logs/",
          },
          maintenanceTrackName: "current",
          aquaConfigurationStatus: "enabled",
          defaultIamRoleArn: "arn:aws:iam::123456789012:role/RedshiftDefaultRole",
          tags: {
            Environment: "production",
            Application: "analytics",
            Team: "data-engineering",
          },
        });
      });

      expect(synth).toBeDefined();
    });

    it("should create AWS Redshift Serverless", () => {
      const synth = Testing.synthScope((scope) => {
        new DataWarehouse(scope, "test-aws-redshift-serverless", {
          provider: CloudProvider.AWS,
          region: "us-east-1",
          clusterName: "serverless-redshift",
          serverless: {
            namespaceName: "analytics-namespace",
            workgroupName: "analytics-workgroup",
            baseCapacity: 32,
            maxCapacity: 512,
            enhancedVpcRouting: true,
            publiclyAccessible: false,
            subnetIds: ["subnet-12345678", "subnet-87654321"],
            securityGroupIds: ["sg-12345678"],
            configParameters: [
              {
                parameterKey: "enable_user_activity_logging",
                parameterValue: "true",
              },
              {
                parameterKey: "query_group",
                parameterValue: "analytics",
              },
            ],
          },
          databaseName: "analytics",
          masterUsername: "admin",
          kmsKeyId: "arn:aws:kms:us-east-1:123456789012:key/12345678-1234-1234-1234-123456789012",
        });
      });

      expect(synth).toBeDefined();
    });
  });

  describe("Azure Synapse Analytics", () => {
    it("should create basic Azure Synapse Analytics", () => {
      const synth = Testing.synthScope((scope) => {
        new DataWarehouse(scope, "test-azure-synapse", {
          provider: CloudProvider.AZURE,
          region: "East US",
          clusterName: "test-synapse-workspace",
          sqlPoolName: "analytics-pool",
          performanceLevel: "DW100c",
          collation: "SQL_Latin1_General_CP1_CI_AS",
          masterUsername: "sqladmin",
        });
      });

      expect(synth).toBeDefined();
    });

    it("should create Azure Synapse Analytics with advanced configuration", () => {
      const synth = Testing.synthScope((scope) => {
        new DataWarehouse(scope, "test-azure-synapse-advanced", {
          provider: CloudProvider.AZURE,
          region: "West Europe",
          clusterName: "prod-synapse-workspace",
          sqlPoolName: "production-pool",
          performanceLevel: "DW1000c",
          collation: "SQL_Latin1_General_CP1_CI_AS",
          masterUsername: "sqladmin",
          masterUserPassword: "ComplexPassword123!",
          storageAccountType: "GRS",
          dataLakeGen2FilesystemName: "analytics",
          managedVirtualNetwork: {
            enabled: true,
            preventDataExfiltration: true,
          },
          sqlAdministratorLogin: "sqladmin",
          sqlAdministratorLoginPassword: "ComplexPassword123!",
          aadAdmin: {
            login: "admin@contoso.com",
            objectId: "12345678-1234-1234-1234-123456789012",
            tenantId: "87654321-4321-4321-4321-210987654321",
          },
          firewallRules: [
            {
              name: "AllowAzureServices",
              startIpAddress: "0.0.0.0",
              endIpAddress: "0.0.0.0",
            },
            {
              name: "AllowOfficeNetwork",
              startIpAddress: "203.0.113.0",
              endIpAddress: "203.0.113.255",
            },
          ],
          privateEndpoints: [
            {
              name: "synapse-sql-pe",
              subnetId: "/subscriptions/sub-id/resourceGroups/rg/providers/Microsoft.Network/virtualNetworks/vnet/subnets/pe-subnet",
              groupId: "Sql",
            },
            {
              name: "synapse-dev-pe",
              subnetId: "/subscriptions/sub-id/resourceGroups/rg/providers/Microsoft.Network/virtualNetworks/vnet/subnets/pe-subnet",
              groupId: "Dev",
            },
          ],
          sparkPools: [
            {
              name: "analytics-spark-pool",
              nodeSize: "Medium",
              minNodeCount: 3,
              maxNodeCount: 10,
              autoScale: true,
              autoPause: true,
              delayInMinutes: 15,
              sparkVersion: "3.3",
              libraryRequirements: {
                filename: "requirements.txt",
                content: "pandas==1.5.0\nnumpy==1.23.0",
              },
            },
          ],
          integrationRuntimes: [
            {
              name: "AutoResolveIntegrationRuntime",
              type: "Managed",
              computeType: "General",
              coreCount: 8,
              timeToLive: 10,
            },
          ],
          tags: {
            environment: "production",
            application: "analytics",
            team: "data-science",
          },
        });
      });

      expect(synth).toBeDefined();
    });

    it("should create Azure Synapse Analytics with dedicated SQL pool", () => {
      const synth = Testing.synthScope((scope) => {
        new DataWarehouse(scope, "test-azure-synapse-dedicated", {
          provider: CloudProvider.AZURE,
          region: "East US",
          clusterName: "dedicated-synapse-workspace",
          sqlPoolName: "dedicated-pool",
          performanceLevel: "DW500c",
          collation: "SQL_Latin1_General_CP1_CI_AS",
          masterUsername: "sqladmin",
          createMode: "Default",
          sourceDatabaseId: "/subscriptions/sub-id/resourceGroups/rg/providers/Microsoft.Sql/servers/server/databases/source",
          restorePointInTime: "2023-01-01T00:00:00Z",
          geoBackupPolicy: "Enabled",
          storageAccountType: "LRS",
          transparentDataEncryption: {
            status: "Enabled",
            keyVaultKeyId: "/subscriptions/sub-id/resourceGroups/rg/providers/Microsoft.KeyVault/vaults/kv/keys/tde-key",
          },
          dataClassification: {
            enabled: true,
            managedBy: "Microsoft",
          },
          vulnerabilityAssessment: {
            enabled: true,
            storageContainerPath: "https://storage.blob.core.windows.net/vulnerability-assessment",
            storageAccountAccessKey: "storage-access-key",
            recurringScans: {
              isEnabled: true,
              emailSubscriptionAdmins: true,
              emails: ["security@contoso.com"],
            },
          },
        });
      });

      expect(synth).toBeDefined();
    });
  });

  describe("GCP BigQuery", () => {
    it("should create basic GCP BigQuery dataset", () => {
      const synth = Testing.synthScope((scope) => {
        new DataWarehouse(scope, "test-gcp-bigquery", {
          provider: CloudProvider.GCP,
          region: "us-central1",
          clusterName: "analytics_dataset",
          datasetId: "analytics",
          location: "US",
        });
      });

      expect(synth).toBeDefined();
    });

    it("should create GCP BigQuery with advanced configuration", () => {
      const synth = Testing.synthScope((scope) => {
        new DataWarehouse(scope, "test-gcp-bigquery-advanced", {
          provider: CloudProvider.GCP,
          region: "europe-west1",
          clusterName: "production_analytics",
          datasetId: "production_analytics",
          location: "EU",
          description: "Production analytics data warehouse",
          friendlyName: "Production Analytics Dataset",
          defaultTableExpirationMs: 3600000, // 1 hour
          defaultPartitionExpirationMs: 86400000, // 24 hours
          maxTimeTravelHours: 168, // 7 days
          access: [
            {
              role: "OWNER",
              userByEmail: "data-admin@company.com",
            },
            {
              role: "READER",
              groupByEmail: "analytics-team@company.com",
            },
            {
              role: "WRITER",
              specialGroup: "projectWriters",
            },
          ],
          defaultEncryptionConfiguration: {
            kmsKeyName: "projects/my-project/locations/europe-west1/keyRings/bq-ring/cryptoKeys/bq-key",
          },
          externalDatasetReference: {
            externalSource: "aws-s3",
            connection: "projects/my-project/locations/europe-west1/connections/aws-connection",
          },
          reservations: [
            {
              name: "analytics-reservation",
              slotCapacity: 1000,
              ignoreIdleSlots: false,
              autoscale: {
                maxSlots: 2000,
              },
            },
          ],
          routines: [
            {
              routineId: "calculate_metrics",
              routineType: "SCALAR_FUNCTION",
              language: "SQL",
              definitionBody: "SELECT SUM(value) FROM UNNEST(input_array) AS value",
              arguments: [
                {
                  name: "input_array",
                  dataType: {
                    typeKind: "ARRAY",
                    arrayElementType: {
                      typeKind: "FLOAT64",
                    },
                  },
                },
              ],
              returnType: {
                typeKind: "FLOAT64",
              },
            },
          ],
          labels: {
            environment: "production",
            team: "data-engineering",
            cost_center: "analytics",
          },
        });
      });

      expect(synth).toBeDefined();
    });

    it("should create GCP BigQuery with data transfer", () => {
      const synth = Testing.synthScope((scope) => {
        new DataWarehouse(scope, "test-gcp-bigquery-transfer", {
          provider: CloudProvider.GCP,
          region: "us-central1",
          clusterName: "transfer_dataset",
          datasetId: "transfer_analytics",
          location: "US",
          dataTransferConfigs: [
            {
              displayName: "S3 to BigQuery Transfer",
              dataSourceId: "amazon_s3",
              destinationDatasetId: "transfer_analytics",
              schedule: "every 24 hours",
              params: {
                data_path_template: "s3://my-bucket/data/{run_date}/*",
                destination_table_name_template: "daily_data_{run_date}",
                file_format: "PARQUET",
                max_bad_records: "100",
                write_disposition: "WRITE_APPEND",
              },
              scheduleOptions: {
                disableAutoScheduling: false,
                startTime: "2023-01-01T00:00:00Z",
                endTime: "2024-01-01T00:00:00Z",
              },
              notificationPubsubTopic: "projects/my-project/topics/transfer-notifications",
            },
          ],
          materializedViews: [
            {
              tableId: "daily_summary",
              query: `
                SELECT 
                  DATE(timestamp) as date,
                  COUNT(*) as total_events,
                  SUM(value) as total_value
                FROM \`production_analytics.events\`
                WHERE DATE(timestamp) = CURRENT_DATE()
                GROUP BY DATE(timestamp)
              `,
              enableRefresh: true,
              refreshIntervalMs: 3600000, // 1 hour
            },
          ],
        });
      });

      expect(synth).toBeDefined();
    });
  });

  describe("Validation", () => {
    it("should throw error for invalid cluster name", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new DataWarehouse(scope, "test-invalid-name", {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            clusterName: "invalid..cluster..name",
            nodeType: "dc2.large",
            numberOfNodes: 2,
            databaseName: "analytics",
            masterUsername: "admin",
          });
        });
      }).toThrow("Cluster name must contain only alphanumeric characters and hyphens");
    });

    it("should throw error for missing cluster name", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new DataWarehouse(scope, "test-missing-name", {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            clusterName: "",
            nodeType: "dc2.large",
            numberOfNodes: 2,
            databaseName: "analytics",
            masterUsername: "admin",
          });
        });
      }).toThrow("Cluster name is required");
    });

    it("should throw error for invalid number of nodes", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new DataWarehouse(scope, "test-invalid-nodes", {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            clusterName: "test-cluster",
            nodeType: "dc2.large",
            numberOfNodes: 0,
            databaseName: "analytics",
            masterUsername: "admin",
          });
        });
      }).toThrow("Number of nodes must be greater than 0");
    });

    it("should throw error for missing database name", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new DataWarehouse(scope, "test-missing-db", {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            clusterName: "test-cluster",
            nodeType: "dc2.large",
            numberOfNodes: 2,
            databaseName: "",
            masterUsername: "admin",
          });
        });
      }).toThrow("Database name is required");
    });

    it("should throw error for missing master username", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new DataWarehouse(scope, "test-missing-username", {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            clusterName: "test-cluster",
            nodeType: "dc2.large",
            numberOfNodes: 2,
            databaseName: "analytics",
            masterUsername: "",
          });
        });
      }).toThrow("Master username is required");
    });

    it("should validate BigQuery dataset ID format", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new DataWarehouse(scope, "test-invalid-dataset", {
            provider: CloudProvider.GCP,
            region: "us-central1",
            clusterName: "analytics_dataset",
            datasetId: "invalid-dataset-name!",
            location: "US",
          });
        });
      }).toThrow("Dataset ID must contain only letters, numbers, and underscores");
    });

    it("should validate Azure performance level", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new DataWarehouse(scope, "test-invalid-performance", {
            provider: CloudProvider.AZURE,
            region: "East US",
            clusterName: "test-synapse-workspace",
            sqlPoolName: "analytics-pool",
            performanceLevel: "INVALID_LEVEL",
            collation: "SQL_Latin1_General_CP1_CI_AS",
            masterUsername: "sqladmin",
          });
        });
      }).toThrow("Invalid performance level");
    });
  });

  describe("Cross-Provider Consistency", () => {
    it("should maintain consistent interface across providers", () => {
      const configs = [
        {
          provider: CloudProvider.AWS,
          region: "us-east-1",
          clusterName: "aws-redshift-cluster",
          nodeType: "dc2.large",
          numberOfNodes: 2,
          databaseName: "analytics",
          masterUsername: "admin",
        },
        {
          provider: CloudProvider.AZURE,
          region: "East US",
          clusterName: "azure-synapse-workspace",
          sqlPoolName: "analytics-pool",
          performanceLevel: "DW100c",
          collation: "SQL_Latin1_General_CP1_CI_AS",
          masterUsername: "sqladmin",
        },
        {
          provider: CloudProvider.GCP,
          region: "us-central1",
          clusterName: "gcp_analytics_dataset",
          datasetId: "analytics",
          location: "US",
        },
      ];

      configs.forEach((config, index) => {
        const synth = Testing.synthScope((scope) => {
          return new DataWarehouse(scope, `test-dw-${index}`, config);
        });

        expect(synth).toBeDefined();
      });
    });

    it("should handle performance tiers consistently", () => {
      const performanceTiers = {
        [CloudProvider.AWS]: [
          { nodeType: "dc2.large", numberOfNodes: 1 },
          { nodeType: "ra3.xlplus", numberOfNodes: 2 },
        ],
        [CloudProvider.AZURE]: [
          { performanceLevel: "DW100c" },
          { performanceLevel: "DW1000c" },
        ],
        [CloudProvider.GCP]: [
          { location: "US" },
          { location: "EU" },
        ],
      };

      Object.entries(performanceTiers).forEach(([provider, configs]) => {
        configs.forEach((config, index) => {
          const synth = Testing.synthScope((scope) => {
            const baseConfig = {
              provider: provider as CloudProvider,
              region: provider === CloudProvider.AZURE ? "East US" : 
                     provider === CloudProvider.GCP ? "us-central1" : "us-east-1",
              clusterName: `test-${provider}-${index}`,
            };

            const fullConfig = {
              ...baseConfig,
              ...config,
              ...(provider === CloudProvider.AWS && { 
                databaseName: "analytics", 
                masterUsername: "admin" 
              }),
              ...(provider === CloudProvider.AZURE && { 
                sqlPoolName: "analytics-pool",
                collation: "SQL_Latin1_General_CP1_CI_AS",
                masterUsername: "sqladmin" 
              }),
              ...(provider === CloudProvider.GCP && { 
                datasetId: "analytics" 
              }),
            };

            return new DataWarehouse(scope, `test-${provider}-${index}`, fullConfig);
          });

          expect(synth).toBeDefined();
        });
      });
    });
  });
});
