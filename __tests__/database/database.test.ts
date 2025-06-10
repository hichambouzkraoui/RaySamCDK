// Copyright (c) HashiCorp, Inc
// SPDX-License-Identifier: MPL-2.0

import { Testing } from "cdktf";
import "cdktf/lib/testing/adapters/jest";
import {
  Database,
  CloudProvider,
  DatabaseEngine,
  DatabaseInstanceClass,
} from "../../src";

describe("Database", () => {
  describe("AWS RDS", () => {
    it("should create basic AWS RDS database", () => {
      const database = Testing.synthScope((scope) => {
        return new Database(scope, "test-aws-database", {
          provider: CloudProvider.AWS,
          region: "us-east-1",
          instanceName: "test-postgres",
          engine: DatabaseEngine.POSTGRES,
          instanceClass: DatabaseInstanceClass.SMALL,
          allocatedStorageGb: 20,
          masterUsername: "dbadmin",
        });
      });

      expect(database).toBeDefined();
      expect(database.getProvider()).toBe(CloudProvider.AWS);
      expect(database.getRegion()).toBe("us-east-1");
      expect(database.getInstanceName()).toBe("test-postgres");
      expect(database.getEngine()).toBe(DatabaseEngine.POSTGRES);
      expect(database.getInstanceClass()).toBe(DatabaseInstanceClass.SMALL);
    });

    it("should create AWS RDS database with advanced configuration", () => {
      const database = Testing.synthScope((scope) => {
        return new Database(scope, "test-aws-rds-advanced", {
          provider: CloudProvider.AWS,
          region: "us-west-2",
          instanceName: "prod-mysql-db",
          engine: DatabaseEngine.MYSQL,
          engineVersion: "8.0.35",
          instanceClass: DatabaseInstanceClass.LARGE,
          allocatedStorageGb: 100,
          maxAllocatedStorageGb: 1000,
          storageType: "gp3",
          storageEncrypted: true,
          kmsKeyId: "arn:aws:kms:us-west-2:123456789012:key/12345678-1234-1234-1234-123456789012",
          masterUsername: "admin",
          masterPassword: "SecurePassword123!",
          dbName: "production",
          port: 3306,
          vpcSecurityGroupIds: ["sg-12345678"],
          dbSubnetGroupName: "private-subnet-group",
          multiAz: true,
          publiclyAccessible: false,
          backupRetentionPeriod: 7,
          backupWindow: "03:00-04:00",
          maintenanceWindow: "sun:04:00-sun:05:00",
          autoMinorVersionUpgrade: true,
          deletionProtection: true,
          skipFinalSnapshot: false,
          finalSnapshotIdentifier: "prod-mysql-final-snapshot",
          performanceInsightsEnabled: true,
          monitoringInterval: 60,
          enabledCloudwatchLogsExports: ["error", "general", "slow-query"],
          tags: {
            Environment: "production",
            Application: "ecommerce",
            Team: "backend",
          },
        });
      });

      expect(database).toBeDefined();
      expect(database.getInstanceName()).toBe("prod-mysql-db");
      expect(database.getEngine()).toBe(DatabaseEngine.MYSQL);
    });

    it("should create AWS RDS read replica", () => {
      const database = Testing.synthScope((scope) => {
        return new Database(scope, "test-aws-read-replica", {
          provider: CloudProvider.AWS,
          region: "us-east-1",
          instanceName: "read-replica-postgres",
          engine: DatabaseEngine.POSTGRES,
          instanceClass: DatabaseInstanceClass.MEDIUM,
          allocatedStorageGb: 50,
          masterUsername: "readonly",
          readReplica: {
            sourceDbInstanceIdentifier: "prod-postgres-primary",
            autoMinorVersionUpgrade: true,
            publiclyAccessible: false,
            multiAz: false,
          },
        });
      });

      expect(database).toBeDefined();
    });

    it("should handle AWS RDS with parameter groups", () => {
      const database = Testing.synthScope((scope) => {
        return new Database(scope, "test-aws-parameter-group", {
          provider: CloudProvider.AWS,
          region: "us-east-1",
          instanceName: "test-postgres-params",
          engine: DatabaseEngine.POSTGRES,
          instanceClass: DatabaseInstanceClass.MEDIUM,
          allocatedStorageGb: 50,
          masterUsername: "dbadmin",
          dbParameterGroupName: "custom-postgres-params",
          dbClusterParameterGroupName: "custom-postgres-cluster-params",
        });
      });

      expect(database).toBeDefined();
    });
  });

  describe("Azure SQL Database", () => {
    it("should create basic Azure SQL Database", () => {
      const database = Testing.synthScope((scope) => {
        return new Database(scope, "test-azure-database", {
          provider: CloudProvider.AZURE,
          region: "East US",
          instanceName: "test-sqlserver",
          engine: DatabaseEngine.SQLSERVER,
          instanceClass: DatabaseInstanceClass.MEDIUM,
          allocatedStorageGb: 50,
          masterUsername: "sqladmin",
          metadata: {
            resourceGroupName: "rg-database",
            serverName: "test-sql-server",
          },
        });
      });

      expect(database).toBeDefined();
      expect(database.getProvider()).toBe(CloudProvider.AZURE);
      expect(database.getRegion()).toBe("East US");
      expect(database.getInstanceName()).toBe("test-sqlserver");
      expect(database.getEngine()).toBe(DatabaseEngine.SQLSERVER);
    });

    it("should create Azure SQL Database with advanced configuration", () => {
      const database = Testing.synthScope((scope) => {
        return new Database(scope, "test-azure-sql-advanced", {
          provider: CloudProvider.AZURE,
          region: "West Europe",
          instanceName: "prod-azure-sql",
          engine: DatabaseEngine.SQLSERVER,
          engineVersion: "12.0",
          instanceClass: DatabaseInstanceClass.LARGE,
          allocatedStorageGb: 250,
          masterUsername: "sqladmin",
          masterPassword: "ComplexPassword123!",
          collation: "SQL_Latin1_General_CP1_CI_AS",
          maxSizeGb: 500,
          skuName: "S2",
          tier: "Standard",
          zoneRedundant: true,
          backupRetentionPeriod: 35,
          geoRedundantBackup: true,
          threatDetectionPolicy: {
            enabled: true,
            emailAddresses: ["security@company.com"],
            retentionDays: 30,
          },
          auditingPolicy: {
            enabled: true,
            storageAccountName: "auditlogs",
            retentionDays: 90,
          },
          metadata: {
            resourceGroupName: "rg-prod-database",
            serverName: "prod-sql-server",
            elasticPoolName: "prod-elastic-pool",
          },
          tags: {
            environment: "production",
            application: "crm",
            team: "data",
          },
        });
      });

      expect(database).toBeDefined();
    });

    it("should create Azure Database for PostgreSQL", () => {
      const database = Testing.synthScope((scope) => {
        return new Database(scope, "test-azure-postgres", {
          provider: CloudProvider.AZURE,
          region: "North Europe",
          instanceName: "azure-postgres-db",
          engine: DatabaseEngine.POSTGRES,
          engineVersion: "13",
          instanceClass: DatabaseInstanceClass.MEDIUM,
          allocatedStorageGb: 100,
          masterUsername: "pgadmin",
          masterPassword: "PostgresPassword123!",
          sslEnforcement: "Enabled",
          minimalTlsVersion: "TLS1_2",
          backupRetentionPeriod: 7,
          geoRedundantBackup: false,
          autoGrow: true,
          metadata: {
            resourceGroupName: "rg-postgres",
            serverName: "azure-postgres-server",
          },
        });
      });

      expect(database).toBeDefined();
      expect(database.getEngine()).toBe(DatabaseEngine.POSTGRES);
    });

    it("should handle Azure SQL Database with elastic pool", () => {
      const database = Testing.synthScope((scope) => {
        return new Database(scope, "test-azure-elastic-pool", {
          provider: CloudProvider.AZURE,
          region: "East US",
          instanceName: "elastic-pool-db",
          engine: DatabaseEngine.SQLSERVER,
          instanceClass: DatabaseInstanceClass.MEDIUM,
          allocatedStorageGb: 100,
          masterUsername: "sqladmin",
          elasticPool: {
            name: "shared-elastic-pool",
            edition: "Standard",
            dtu: 100,
            databaseDtuMin: 0,
            databaseDtuMax: 50,
          },
          metadata: {
            resourceGroupName: "rg-shared-db",
            serverName: "shared-sql-server",
          },
        });
      });

      expect(database).toBeDefined();
    });
  });

  describe("GCP Cloud SQL", () => {
    it("should create basic GCP Cloud SQL database", () => {
      const database = Testing.synthScope((scope) => {
        return new Database(scope, "test-gcp-database", {
          provider: CloudProvider.GCP,
          region: "us-central1",
          instanceName: "test-mysql",
          engine: DatabaseEngine.MYSQL,
          instanceClass: DatabaseInstanceClass.LARGE,
          allocatedStorageGb: 100,
          masterUsername: "mysql",
          metadata: {
            projectId: "my-gcp-project",
          },
        });
      });

      expect(database).toBeDefined();
      expect(database.getProvider()).toBe(CloudProvider.GCP);
      expect(database.getRegion()).toBe("us-central1");
      expect(database.getInstanceName()).toBe("test-mysql");
      expect(database.getEngine()).toBe(DatabaseEngine.MYSQL);
    });

    it("should create GCP Cloud SQL with advanced configuration", () => {
      const database = Testing.synthScope((scope) => {
        return new Database(scope, "test-gcp-sql-advanced", {
          provider: CloudProvider.GCP,
          region: "europe-west1",
          instanceName: "prod-postgres-instance",
          engine: DatabaseEngine.POSTGRES,
          engineVersion: "14",
          instanceClass: DatabaseInstanceClass.LARGE,
          allocatedStorageGb: 200,
          storageAutoResize: true,
          storageAutoResizeLimit: 1000,
          storageType: "SSD",
          masterUsername: "postgres",
          masterPassword: "SecurePostgresPassword123!",
          availabilityType: "REGIONAL",
          backupConfiguration: {
            enabled: true,
            startTime: "02:00",
            pointInTimeRecoveryEnabled: true,
            transactionLogRetentionDays: 7,
            backupRetentionSettings: {
              retainedBackups: 30,
              retentionUnit: "COUNT",
            },
          },
          maintenanceWindow: {
            day: 7,
            hour: 3,
            updateTrack: "stable",
          },
          databaseFlags: [
            {
              name: "log_statement",
              value: "all",
            },
            {
              name: "log_min_duration_statement",
              value: "1000",
            },
          ],
          ipConfiguration: {
            ipv4Enabled: false,
            privateNetwork: "projects/my-project/global/networks/default",
            requireSsl: true,
            authorizedNetworks: [],
          },
          insightsConfig: {
            queryInsightsEnabled: true,
            queryStringLength: 1024,
            recordApplicationTags: true,
            recordClientAddress: true,
          },
          metadata: {
            projectId: "my-gcp-project",
            labels: {
              environment: "production",
              application: "analytics",
              team: "data-engineering",
            },
          },
        });
      });

      expect(database).toBeDefined();
    });

    it("should create GCP Cloud SQL read replica", () => {
      const database = Testing.synthScope((scope) => {
        return new Database(scope, "test-gcp-read-replica", {
          provider: CloudProvider.GCP,
          region: "us-east1",
          instanceName: "read-replica-mysql",
          engine: DatabaseEngine.MYSQL,
          instanceClass: DatabaseInstanceClass.MEDIUM,
          allocatedStorageGb: 50,
          masterUsername: "readonly",
          readReplica: {
            masterInstanceName: "prod-mysql-primary",
            replicaConfiguration: {
              failoverTarget: false,
              mysqlReplicaConfiguration: {
                dumpFilePath: "/tmp/replica.sql",
                username: "replica_user",
                password: "replica_password",
              },
            },
          },
          metadata: {
            projectId: "my-gcp-project",
          },
        });
      });

      expect(database).toBeDefined();
    });

    it("should handle GCP Cloud SQL with custom machine type", () => {
      const database = Testing.synthScope((scope) => {
        return new Database(scope, "test-gcp-custom-machine", {
          provider: CloudProvider.GCP,
          region: "us-central1",
          instanceName: "custom-machine-db",
          engine: DatabaseEngine.POSTGRES,
          instanceClass: "db-custom-4-16384", // Custom machine type
          allocatedStorageGb: 100,
          masterUsername: "postgres",
          metadata: {
            projectId: "my-gcp-project",
          },
        });
      });

      expect(database).toBeDefined();
    });
  });

  describe("Validation", () => {
    it("should throw error for invalid instance name", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new Database(scope, "test-invalid-name", {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            instanceName: "invalid..name",
            engine: DatabaseEngine.POSTGRES,
            instanceClass: DatabaseInstanceClass.SMALL,
            allocatedStorageGb: 20,
            masterUsername: "dbadmin",
          });
        });
      }).toThrow("Database instance name must start with a letter and contain only letters, numbers, and hyphens");
    });

    it("should throw error for missing master username", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new Database(scope, "test-missing-username", {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            instanceName: "test-db",
            engine: DatabaseEngine.POSTGRES,
            instanceClass: DatabaseInstanceClass.SMALL,
            allocatedStorageGb: 20,
            masterUsername: "",
          });
        });
      }).toThrow("Master username is required");
    });

    it("should throw error for insufficient storage", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new Database(scope, "test-small-storage", {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            instanceName: "test-db",
            engine: DatabaseEngine.POSTGRES,
            instanceClass: DatabaseInstanceClass.SMALL,
            allocatedStorageGb: 10,
            masterUsername: "dbadmin",
          });
        });
      }).toThrow("Allocated storage must be at least 20 GB");
    });

    it("should throw error for invalid backup retention period", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new Database(scope, "test-invalid-backup", {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            instanceName: "test-db",
            engine: DatabaseEngine.POSTGRES,
            instanceClass: DatabaseInstanceClass.SMALL,
            allocatedStorageGb: 20,
            masterUsername: "dbadmin",
            backupRetentionPeriod: 40, // Max is 35 for AWS
          });
        });
      }).toThrow("Backup retention period must be between 0 and 35 days");
    });

    it("should throw error for invalid port number", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new Database(scope, "test-invalid-port", {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            instanceName: "test-db",
            engine: DatabaseEngine.POSTGRES,
            instanceClass: DatabaseInstanceClass.SMALL,
            allocatedStorageGb: 20,
            masterUsername: "dbadmin",
            port: 70000, // Invalid port
          });
        });
      }).toThrow("Port must be between 1150 and 65535");
    });

    it("should throw error for unsupported engine version", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new Database(scope, "test-invalid-version", {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            instanceName: "test-db",
            engine: DatabaseEngine.POSTGRES,
            engineVersion: "99.0", // Invalid version
            instanceClass: DatabaseInstanceClass.SMALL,
            allocatedStorageGb: 20,
            masterUsername: "dbadmin",
          });
        });
      }).toThrow("Unsupported engine version");
    });

    it("should validate password complexity", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new Database(scope, "test-weak-password", {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            instanceName: "test-db",
            engine: DatabaseEngine.POSTGRES,
            instanceClass: DatabaseInstanceClass.SMALL,
            allocatedStorageGb: 20,
            masterUsername: "dbadmin",
            masterPassword: "weak", // Too weak
          });
        });
      }).toThrow("Password must be at least 8 characters long");
    });

    it("should validate engine and instance class compatibility", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new Database(scope, "test-incompatible", {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            instanceName: "test-db",
            engine: DatabaseEngine.AURORA_MYSQL,
            instanceClass: DatabaseInstanceClass.SMALL, // Not compatible with Aurora
            allocatedStorageGb: 20,
            masterUsername: "dbadmin",
          });
        });
      }).toThrow("Instance class small is not compatible with engine aurora-mysql");
    });
  });

  describe("Database Operations", () => {
    it("should support database lifecycle operations", () => {
      const database = Testing.synthScope((scope) => {
        return new Database(scope, "test-operations", {
          provider: CloudProvider.AWS,
          region: "us-east-1",
          instanceName: "operations-db",
          engine: DatabaseEngine.POSTGRES,
          instanceClass: DatabaseInstanceClass.SMALL,
          allocatedStorageGb: 20,
          masterUsername: "dbadmin",
        });
      });

      expect(database.getInstanceName()).toBe("operations-db");
      expect(database.getEngine()).toBe(DatabaseEngine.POSTGRES);
      expect(database.getInstanceClass()).toBe(DatabaseInstanceClass.SMALL);
      expect(database.getProvider()).toBe(CloudProvider.AWS);
      expect(database.getRegion()).toBe("us-east-1");
      expect(database.getEndpoint()).toBeDefined();
      expect(database.getPort()).toBeDefined();
    });

    it("should provide resource identifiers", () => {
      const database = Testing.synthScope((scope) => {
        return new Database(scope, "test-identifiers", {
          provider: CloudProvider.AWS,
          region: "us-east-1",
          instanceName: "identifiers-db",
          engine: DatabaseEngine.MYSQL,
          instanceClass: DatabaseInstanceClass.MEDIUM,
          allocatedStorageGb: 50,
          masterUsername: "dbadmin",
        });
      });

      expect(database.getResourceId()).toBeDefined();
      expect(database.getResourceArn()).toBeDefined();
      expect(database.getEndpoint()).toBeDefined();
      expect(database.getPort()).toBeDefined();
    });
  });

  describe("Cross-Provider Consistency", () => {
    it("should maintain consistent interface across providers", () => {
      const configs = [
        {
          provider: CloudProvider.AWS,
          region: "us-east-1",
          engine: DatabaseEngine.POSTGRES,
          metadata: undefined,
        },
        {
          provider: CloudProvider.AZURE,
          region: "East US",
          engine: DatabaseEngine.SQLSERVER,
          metadata: {
            resourceGroupName: "rg-test",
            serverName: "test-server",
          },
        },
        {
          provider: CloudProvider.GCP,
          region: "us-central1",
          engine: DatabaseEngine.MYSQL,
          metadata: { projectId: "test-project" },
        },
      ];

      configs.forEach((config, index) => {
        const database = Testing.synthScope((scope) => {
          return new Database(scope, `test-db-${index}`, {
            provider: config.provider,
            region: config.region,
            instanceName: `test-db-${index}`,
            engine: config.engine,
            instanceClass: DatabaseInstanceClass.SMALL,
            allocatedStorageGb: 20,
            masterUsername: "dbadmin",
            metadata: config.metadata,
          });
        });

        expect(database.getProvider()).toBe(config.provider);
        expect(database.getRegion()).toBe(config.region);
        expect(database.getEngine()).toBe(config.engine);
        expect(database.getInstanceClass()).toBe(DatabaseInstanceClass.SMALL);
        expect(database.getResourceId()).toBeDefined();
        expect(database.getResourceArn()).toBeDefined();
      });
    });

    it("should handle database engines consistently", () => {
      const engines = [DatabaseEngine.POSTGRES, DatabaseEngine.MYSQL, DatabaseEngine.SQLSERVER];

      engines.forEach((engine, index) => {
        const database = Testing.synthScope((scope) => {
          return new Database(scope, `test-engine-${index}`, {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            instanceName: `test-${engine}-db`,
            engine,
            instanceClass: DatabaseInstanceClass.SMALL,
            allocatedStorageGb: 20,
            masterUsername: "dbadmin",
          });
        });

        expect(database.getEngine()).toBe(engine);
      });
    });
  });
});
