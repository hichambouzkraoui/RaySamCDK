/**
 * Multi-Cloud CDK Library - Database Deployment Example
 * 
 * This file demonstrates how to use the multi-cloud CDK library
 * to deploy databases across AWS RDS, Azure SQL Database, and GCP Cloud SQL.
 */

import { Construct } from "constructs";
import { App, TerraformStack } from "cdktf";
import { 
  // Core types
  CloudProvider,
  
  // Database services
  Database,
  DatabaseEngine,
  DatabaseInstanceClass,
  DatabaseStorageType,
  
  // Database configurations
  DatabaseConfig
} from "../src";

class DatabaseStack extends TerraformStack {
  constructor(scope: Construct, id: string) {
    super(scope, id);

    // Deploy database infrastructure across all three cloud providers
    this.deployAwsDatabases();
    this.deployAzureDatabases();
    this.deployGcpDatabases();
  }

  /**
   * Deploy database infrastructure to AWS RDS
   */
  private deployAwsDatabases(): void {
    console.log("=== Deploying to AWS RDS ===");

    // 1. Create PostgreSQL database
    const awsPostgres = new Database(this, "aws-postgres", {
      provider: CloudProvider.AWS,
      region: "us-east-1",
      name: "aws-postgres-db",
      instanceName: "aws-app-postgres",
      engine: DatabaseEngine.POSTGRES,
      engineVersion: "15.4",
      instanceClass: DatabaseInstanceClass.MEDIUM,
      allocatedStorageGb: 100,
      maxAllocatedStorageGb: 1000,
      storageType: DatabaseStorageType.GP3,
      databaseName: "appdb",
      masterUsername: "dbadmin",
      manageMasterUserPassword: true,
      multiAz: true,
      publiclyAccessible: false,
      subnetIds: ["subnet-12345", "subnet-67890"],
      vpcSecurityGroupIds: ["sg-database"],
      backup: {
        retentionPeriod: 30,
        backupWindow: "03:00-04:00",
        pointInTimeRecoveryEnabled: true,
        copyTagsToSnapshots: true
      },
      maintenanceWindow: "sun:04:00-sun:05:00",
      monitoring: {
        enabled: true,
        monitoringInterval: 60,
        enabledCloudwatchLogsExports: ["postgresql"]
      },
      performanceInsights: {
        enabled: true,
        retentionPeriod: 7
      },
      encryption: {
        enabled: true,
        type: "platform-managed"
      },
      parameterGroup: {
        family: "postgres15",
        parameters: [
          {
            name: "shared_preload_libraries",
            value: "pg_stat_statements",
            applyMethod: "pending-reboot"
          },
          {
            name: "log_statement",
            value: "all",
            applyMethod: "immediate"
          }
        ]
      },
      readReplicas: [
        {
          identifier: "aws-postgres-read-replica-1",
          instanceClass: DatabaseInstanceClass.SMALL,
          availabilityZone: "us-east-1b",
          publiclyAccessible: false
        }
      ],
      autoMinorVersionUpgrade: true,
      deletionProtection: true,
      skipFinalSnapshot: false,
      finalSnapshotIdentifier: "aws-postgres-final-snapshot",
      copyTagsToSnapshot: true,
      tags: {
        Environment: "production",
        Application: "web-app",
        Database: "primary"
      }
    });

    // 2. Create MySQL database for analytics
    const awsMysql = new Database(this, "aws-mysql", {
      provider: CloudProvider.AWS,
      region: "us-east-1",
      name: "aws-mysql-analytics",
      instanceName: "aws-analytics-mysql",
      engine: DatabaseEngine.MYSQL_8_0,
      instanceClass: DatabaseInstanceClass.LARGE,
      allocatedStorageGb: 500,
      storageType: DatabaseStorageType.IO1,
      iops: 3000,
      databaseName: "analytics",
      masterUsername: "analytics_admin",
      multiAz: false,
      publiclyAccessible: false,
      backup: {
        retentionPeriod: 14,
        pointInTimeRecoveryEnabled: true
      },
      encryption: {
        enabled: true
      },
      tags: {
        Environment: "production",
        Application: "analytics",
        Database: "mysql"
      }
    });

    console.log(`✅ AWS PostgreSQL: ${awsPostgres.getInstanceId()}`);
    console.log(`✅ AWS PostgreSQL Endpoint: ${awsPostgres.getEndpoint()}`);
    console.log(`✅ AWS MySQL: ${awsMysql.getInstanceId()}`);
    console.log(`✅ AWS MySQL Endpoint: ${awsMysql.getEndpoint()}`);
  }

  /**
   * Deploy database infrastructure to Azure SQL Database
   */
  private deployAzureDatabases(): void {
    console.log("\n=== Deploying to Azure SQL Database ===");

    // 1. Create SQL Server database
    const azureSqlServer = new Database(this, "azure-sqlserver", {
      provider: CloudProvider.AZURE,
      region: "East US",
      name: "azure-sqlserver-db",
      instanceName: "azure-app-sqlserver",
      engine: DatabaseEngine.SQLSERVER,
      instanceClass: DatabaseInstanceClass.MEDIUM,
      allocatedStorageGb: 250,
      databaseName: "AppDatabase",
      masterUsername: "sqladmin",
      publiclyAccessible: false,
      backup: {
        retentionPeriod: 35,
        pointInTimeRecoveryEnabled: true
      },
      encryption: {
        enabled: true,
        type: "platform-managed"
      },
      monitoring: {
        enabled: true
      },
      tags: {
        environment: "production",
        application: "web-app",
        database: "sqlserver"
      }
    });

    // 2. Create PostgreSQL database (Azure Database for PostgreSQL)
    const azurePostgres = new Database(this, "azure-postgres", {
      provider: CloudProvider.AZURE,
      region: "East US",
      name: "azure-postgres-db",
      instanceName: "azure-app-postgres",
      engine: DatabaseEngine.POSTGRES,
      instanceClass: DatabaseInstanceClass.SMALL,
      allocatedStorageGb: 100,
      databaseName: "webapp",
      masterUsername: "pgadmin",
      backup: {
        retentionPeriod: 7,
        pointInTimeRecoveryEnabled: true
      },
      encryption: {
        enabled: true
      },
      tags: {
        environment: "production",
        application: "web-app",
        database: "postgresql"
      }
    });

    console.log(`✅ Azure SQL Server: ${azureSqlServer.getInstanceId()}`);
    console.log(`✅ Azure SQL Server Endpoint: ${azureSqlServer.getEndpoint()}`);
    console.log(`✅ Azure PostgreSQL: ${azurePostgres.getInstanceId()}`);
    console.log(`✅ Azure PostgreSQL Endpoint: ${azurePostgres.getEndpoint()}`);
  }

  /**
   * Deploy database infrastructure to GCP Cloud SQL
   */
  private deployGcpDatabases(): void {
    console.log("\n=== Deploying to GCP Cloud SQL ===");

    // 1. Create PostgreSQL database with high availability
    const gcpPostgres = new Database(this, "gcp-postgres", {
      provider: CloudProvider.GCP,
      region: "us-central1",
      name: "gcp-postgres-db",
      instanceName: "gcp-app-postgres",
      engine: DatabaseEngine.POSTGRES_15,
      instanceClass: DatabaseInstanceClass.MEDIUM,
      allocatedStorageGb: 200,
      storageType: DatabaseStorageType.PREMIUM_SSD,
      databaseName: "appdb",
      masterUsername: "postgres",
      multiAz: true, // High availability
      publiclyAccessible: false,
      backup: {
        retentionPeriod: 30,
        pointInTimeRecoveryEnabled: true
      },
      encryption: {
        enabled: true,
        type: "platform-managed"
      },
      monitoring: {
        enabled: true
      },
      readReplicas: [
        {
          identifier: "gcp-postgres-read-replica",
          instanceClass: DatabaseInstanceClass.SMALL
        }
      ],
      tags: {
        environment: "production",
        application: "web-app",
        database: "postgresql"
      }
    });

    // 2. Create MySQL database
    const gcpMysql = new Database(this, "gcp-mysql", {
      provider: CloudProvider.GCP,
      region: "us-central1",
      name: "gcp-mysql-db",
      instanceName: "gcp-app-mysql",
      engine: DatabaseEngine.MYSQL_8_0,
      instanceClass: DatabaseInstanceClass.LARGE,
      allocatedStorageGb: 500,
      storageType: DatabaseStorageType.STANDARD_SSD,
      databaseName: "analytics",
      masterUsername: "mysql",
      backup: {
        retentionPeriod: 14,
        pointInTimeRecoveryEnabled: true
      },
      encryption: {
        enabled: true
      },
      tags: {
        environment: "production",
        application: "analytics",
        database: "mysql"
      }
    });

    console.log(`✅ GCP PostgreSQL: ${gcpPostgres.getInstanceId()}`);
    console.log(`✅ GCP PostgreSQL Endpoint: ${gcpPostgres.getEndpoint()}`);
    console.log(`✅ GCP MySQL: ${gcpMysql.getInstanceId()}`);
    console.log(`✅ GCP MySQL Endpoint: ${gcpMysql.getEndpoint()}`);
  }
}

// Create and synthesize the stack
const app = new App();
new DatabaseStack(app, "database-deployment");
app.synth();
