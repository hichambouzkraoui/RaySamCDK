#!/usr/bin/env node
import { App, TerraformStack } from "cdktf";
import { Construct } from "constructs";
import { 
  DataWarehouse, 
  CloudProvider,
  DataWarehouseType,
  DataWarehouseNodeType,
  DataWarehouseParameter,
  QueryMonitoringRule,
  QueryMonitoringAction,
  DataShare,
  MlModel,
  MlModelType
} from "../src";

class DataWarehouseStack extends TerraformStack {
  constructor(scope: Construct, id: string) {
    super(scope, id);

    // AWS Redshift Example
    const awsRedshift = new DataWarehouse(this, "aws-redshift", {
      provider: CloudProvider.AWS,
      region: "us-east-1",
      name: "aws-redshift",
      clusterName: "production-redshift",
      warehouseType: DataWarehouseType.REDSHIFT,
      nodeType: DataWarehouseNodeType.RA3_XLPLUS,
      numberOfNodes: 3,
      databaseName: "analytics",
      masterUsername: "admin",
      masterPassword: "SecurePassword123!",
      port: 5439,
      parameterGroup: {
        family: "redshift-1.0",
        description: "Custom Redshift parameter group",
        parameters: [
          { name: "enable_user_activity_logging", value: "true", applyType: "static" },
          { name: "max_concurrency_scaling_clusters", value: "5", applyType: "dynamic" },
          { name: "wlm_json_configuration", value: JSON.stringify({
            "query_concurrency": 15,
            "max_execution_time": 14400000,
            "user_group": ["analytics_team"],
            "query_group": ["dashboard"]
          }), applyType: "dynamic" }
        ]
      },
      subnetGroup: {
        name: "redshift-subnet-group",
        description: "Redshift subnet group for VPC",
        subnetIds: ["subnet-12345678", "subnet-87654321", "subnet-abcdef12"]
      },
      securityGroupIds: ["sg-redshift-access"],
      availabilityZone: "us-east-1a",
      preferredMaintenanceWindow: "sun:05:00-sun:06:00",
      automatedSnapshotRetentionPeriod: 7,
      backup: {
        retentionPeriod: 30,
        backupWindow: "03:00-05:00",
        crossRegionBackupEnabled: true,
        backupDestinationRegion: "us-west-2",
        backupEncryptionEnabled: true
      },
      encryption: {
        enabled: true,
        kmsKeyId: "arn:aws:kms:us-east-1:123456789012:key/12345678-1234-1234-1234-123456789012",
        type: "customer-managed"
      },
      logging: {
        enable: true,
        bucketName: "redshift-logs-bucket",
        s3KeyPrefix: "redshift-logs/",
        logTypes: ["connectionlog", "userlog", "useractivitylog"]
      },
      monitoring: {
        enabled: true,
        cloudWatchMetricsEnabled: true,
        performanceMonitoringEnabled: true,
        queryMonitoringRules: [
          {
            ruleName: "long-running-queries",
            predicate: "query_execution_time > 300000",
            action: QueryMonitoringAction.LOG
          },
          {
            ruleName: "high-cpu-queries",
            predicate: "cpu_time > 600000",
            action: QueryMonitoringAction.ABORT
          }
        ]
      },
      workloadManagement: {
        wlmConfiguration: {
          queueConfigurations: [
            {
              queueName: "analytics",
              memoryPercent: 40,
              maxConcurrentQueries: 5,
              userGroups: ["analytics_team"],
              queryGroups: ["dashboard", "reports"]
            },
            {
              queueName: "etl",
              memoryPercent: 35,
              maxConcurrentQueries: 3,
              userGroups: ["etl_team"],
              queryGroups: ["data_load"]
            },
            {
              queueName: "adhoc",
              memoryPercent: 25,
              maxConcurrentQueries: 10,
              userGroups: ["data_scientists"],
              queryGroups: ["exploration"]
            }
          ]
        },
        concurrencyScaling: {
          maxConcurrencyScalingClusters: 5
        }
      },
      dataSharing: {
        producerShares: [
          {
            shareName: "sales-data-share",
            producerArn: "arn:aws:redshift:us-east-1:123456789012:cluster:production-redshift",
            status: "ACTIVE"
          }
        ],
        consumerShares: [
          {
            shareName: "external-market-data",
            consumerArn: "arn:aws:redshift:us-east-1:123456789012:cluster:production-redshift",
            status: "AUTHORIZED"
          }
        ]
      },
      machineLearning: {
        autoMlEnabled: true,
        models: [
          {
            modelName: "customer-churn-prediction",
            modelType: MlModelType.CLASSIFICATION,
            trainingData: "customer_features",
            targetColumn: "churn_flag"
          },
          {
            modelName: "sales-forecasting",
            modelType: MlModelType.REGRESSION,
            trainingData: "sales_history",
            targetColumn: "revenue"
          }
        ]
      },
      publiclyAccessible: false,
      enhancedVpcRouting: true,
      elasticResize: true,
      aquaConfigurationStatus: "enabled",
      defaultIamRoleArn: "arn:aws:iam::123456789012:role/RedshiftServiceRole",
      iamRoles: [
        "arn:aws:iam::123456789012:role/RedshiftServiceRole",
        "arn:aws:iam::123456789012:role/RedshiftS3AccessRole"
      ],
      tags: {
        Environment: "production",
        Application: "analytics",
        Team: "data-engineering"
      }
    });

    // AWS Redshift Serverless Example
    const awsRedshiftServerless = new DataWarehouse(this, "aws-redshift-serverless", {
      provider: CloudProvider.AWS,
      region: "us-east-1",
      name: "aws-redshift-serverless",
      clusterName: "serverless-analytics",
      warehouseType: DataWarehouseType.REDSHIFT_SERVERLESS,
      nodeType: DataWarehouseNodeType.SMALL, // Not used for serverless
      databaseName: "serverless_analytics",
      scaling: {
        autoScalingEnabled: true,
        minCapacity: 8, // RPUs
        maxCapacity: 512, // RPUs
        targetUtilization: 70
      },
      encryption: {
        enabled: true,
        type: "platform-managed"
      },
      monitoring: {
        enabled: true,
        cloudWatchMetricsEnabled: true
      },
      tags: {
        Environment: "development",
        Application: "analytics",
        Team: "data-science"
      }
    });

    // Azure Synapse Analytics SQL Pool Example
    const azureSynapse = new DataWarehouse(this, "azure-synapse", {
      provider: CloudProvider.AZURE,
      region: "East US",
      name: "azure-synapse",
      clusterName: "production-synapse",
      warehouseType: DataWarehouseType.SYNAPSE_SQL_POOL,
      nodeType: DataWarehouseNodeType.DW1000C,
      databaseName: "analytics_dw",
      masterUsername: "sqladmin",
      masterPassword: "SecurePassword123!",
      port: 1433,
      subnetIds: ["subnet-azure-synapse"],
      securityGroupIds: ["nsg-synapse-access"],
      backup: {
        retentionPeriod: 7,
        crossRegionBackupEnabled: true,
        backupDestinationRegion: "West US 2"
      },
      encryption: {
        enabled: true,
        kmsKeyId: "https://vault.azure.net/keys/synapse-key/version",
        type: "customer-managed"
      },
      monitoring: {
        enabled: true,
        cloudWatchMetricsEnabled: true,
        performanceMonitoringEnabled: true
      },
      workloadManagement: {
        wlmConfiguration: {
          queueConfigurations: [
            {
              queueName: "DataLoading",
              memoryPercent: 50,
              maxConcurrentQueries: 4,
              userGroups: ["ETL_Users"]
            },
            {
              queueName: "Reporting",
              memoryPercent: 30,
              maxConcurrentQueries: 8,
              userGroups: ["Report_Users"]
            },
            {
              queueName: "AdHoc",
              memoryPercent: 20,
              maxConcurrentQueries: 16,
              userGroups: ["Analyst_Users"]
            }
          ]
        }
      },
      scaling: {
        autoScalingEnabled: true,
        minCapacity: 100, // DWU
        maxCapacity: 2000, // DWU
        targetUtilization: 80
      },
      machineLearning: {
        autoMlEnabled: true,
        models: [
          {
            modelName: "demand-forecasting",
            modelType: MlModelType.REGRESSION,
            trainingData: "demand_history"
          }
        ]
      },
      publiclyAccessible: false,
      tags: {
        environment: "production",
        application: "analytics",
        team: "data-platform"
      }
    });

    // Azure Synapse Spark Pool Example
    const azureSparkPool = new DataWarehouse(this, "azure-spark-pool", {
      provider: CloudProvider.AZURE,
      region: "East US",
      name: "azure-spark-pool",
      clusterName: "big-data-spark",
      warehouseType: DataWarehouseType.SYNAPSE_SPARK_POOL,
      nodeType: DataWarehouseNodeType.LARGE,
      numberOfNodes: 5,
      scaling: {
        autoScalingEnabled: true,
        minCapacity: 3,
        maxCapacity: 20,
        targetUtilization: 75
      },
      monitoring: {
        enabled: true,
        cloudWatchMetricsEnabled: true
      },
      tags: {
        environment: "production",
        application: "big-data",
        team: "data-science"
      }
    });

    // GCP BigQuery Example
    const gcpBigQuery = new DataWarehouse(this, "gcp-bigquery", {
      provider: CloudProvider.GCP,
      region: "us-central1",
      name: "gcp-bigquery",
      clusterName: "analytics-dataset",
      warehouseType: DataWarehouseType.BIGQUERY,
      nodeType: DataWarehouseNodeType.SLOTS_1000,
      databaseName: "analytics_dataset",
      scaling: {
        autoScalingEnabled: true,
        minCapacity: 100, // slots
        maxCapacity: 2000, // slots
        targetUtilization: 80
      },
      backup: {
        retentionPeriod: 7, // table expiration
        crossRegionBackupEnabled: true,
        backupDestinationRegion: "us-east1"
      },
      encryption: {
        enabled: true,
        kmsKeyId: "projects/my-project/locations/us-central1/keyRings/bigquery-ring/cryptoKeys/bigquery-key",
        type: "customer-managed"
      },
      monitoring: {
        enabled: true,
        cloudWatchMetricsEnabled: true,
        performanceMonitoringEnabled: true
      },
      dataSharing: {
        producerShares: [
          {
            shareName: "public-analytics-data",
            producerArn: "projects/my-project/datasets/analytics_dataset"
          }
        ],
        consumerShares: [
          {
            shareName: "external-market-data",
            consumerArn: "projects/my-project/datasets/analytics_dataset"
          }
        ]
      },
      machineLearning: {
        autoMlEnabled: true,
        models: [
          {
            modelName: "customer_lifetime_value",
            modelType: MlModelType.REGRESSION,
            trainingData: "customer_transactions",
            targetColumn: "lifetime_value"
          },
          {
            modelName: "product_recommendation",
            modelType: MlModelType.CLASSIFICATION,
            trainingData: "user_interactions",
            targetColumn: "recommended_product"
          }
        ]
      },
      tags: {
        environment: "production",
        application: "analytics",
        team: "data-platform"
      }
    });

    // GCP BigQuery Omni Example
    const gcpBigQueryOmni = new DataWarehouse(this, "gcp-bigquery-omni", {
      provider: CloudProvider.GCP,
      region: "us-central1",
      name: "gcp-bigquery-omni",
      clusterName: "multi-cloud-analytics",
      warehouseType: DataWarehouseType.BIGQUERY_OMNI,
      nodeType: DataWarehouseNodeType.SLOTS_500,
      databaseName: "multi_cloud_dataset",
      encryption: {
        enabled: true,
        type: "platform-managed"
      },
      monitoring: {
        enabled: true,
        cloudWatchMetricsEnabled: true
      },
      tags: {
        environment: "production",
        application: "multi-cloud-analytics",
        team: "data-platform"
      }
    });

    // Output data warehouse information
    console.log("\n=== Data Warehouse Services ===");
    
    const awsRedshiftOutput = awsRedshift.getDataWarehouseOutput();
    console.log(`\nAWS Redshift: ${awsRedshiftOutput.endpoint}`);
    console.log(`Cluster ID: ${awsRedshiftOutput.clusterId}`);
    console.log(`Node Type: ${awsRedshiftOutput.nodeType}`);
    console.log(`Nodes: ${awsRedshiftOutput.numberOfNodes}`);
    console.log(`Database: ${awsRedshiftOutput.databaseName}`);
    console.log(`Port: ${awsRedshiftOutput.port}`);
    console.log(`Encrypted: ${awsRedshiftOutput.encrypted}`);
    console.log(`Enhanced VPC Routing: ${awsRedshiftOutput.enhancedVpcRouting}`);

    const awsServerlessOutput = awsRedshiftServerless.getDataWarehouseOutput();
    console.log(`\nAWS Redshift Serverless: ${awsServerlessOutput.endpoint}`);
    console.log(`Workgroup: ${awsServerlessOutput.clusterName}`);
    console.log(`Database: ${awsServerlessOutput.databaseName}`);

    const azureSynapseOutput = azureSynapse.getDataWarehouseOutput();
    console.log(`\nAzure Synapse Analytics: ${azureSynapseOutput.endpoint}`);
    console.log(`Workspace: ${azureSynapseOutput.clusterName}`);
    console.log(`DWU: ${azureSynapseOutput.nodeType}`);
    console.log(`Database: ${azureSynapseOutput.databaseName}`);

    const azureSparkOutput = azureSparkPool.getDataWarehouseOutput();
    console.log(`\nAzure Synapse Spark Pool: ${azureSparkOutput.clusterName}`);
    console.log(`Node Size: ${azureSparkOutput.nodeType}`);
    console.log(`Nodes: ${azureSparkOutput.numberOfNodes}`);

    const gcpBigQueryOutput = gcpBigQuery.getDataWarehouseOutput();
    console.log(`\nGCP BigQuery: ${gcpBigQueryOutput.endpoint}`);
    console.log(`Dataset: ${gcpBigQueryOutput.databaseName}`);
    console.log(`Slots: ${gcpBigQueryOutput.nodeType}`);

    const gcpOmniOutput = gcpBigQueryOmni.getDataWarehouseOutput();
    console.log(`\nGCP BigQuery Omni: ${gcpOmniOutput.endpoint}`);
    console.log(`Dataset: ${gcpOmniOutput.databaseName}`);

    // Demonstrate data warehouse operations
    this.demonstrateDataWarehouseOperations(awsRedshift, azureSynapse, gcpBigQuery);
  }

  private async demonstrateDataWarehouseOperations(
    awsRedshift: DataWarehouse, 
    azureSynapse: DataWarehouse, 
    gcpBigQuery: DataWarehouse
  ) {
    console.log("\n=== Data Warehouse Operations Demo ===");

    try {
      // Create parameter groups
      awsRedshift.createParameterGroup("custom-redshift-params", "redshift-1.0", [
        { name: "enable_user_activity_logging", value: "true", applyType: "static" },
        { name: "max_concurrency_scaling_clusters", value: "10", applyType: "dynamic" }
      ]);
      console.log("✅ AWS: Created parameter group");

      // Create subnet groups
      awsRedshift.createSubnetGroup("redshift-subnets", "Redshift subnet group", [
        "subnet-12345678", "subnet-87654321"
      ]);
      console.log("✅ AWS: Created subnet group");

      // Create snapshots
      await awsRedshift.createSnapshot("production-backup-001");
      console.log("✅ AWS: Created snapshot");

      await azureSynapse.createSnapshot("synapse-restore-point-001");
      console.log("✅ Azure: Created restore point");

      await gcpBigQuery.createSnapshot("bigquery-table-snapshot-001");
      console.log("✅ GCP: Created table snapshot");

      // Resize clusters
      await awsRedshift.resizeCluster(DataWarehouseNodeType.RA3_4XLARGE, 5);
      console.log("📈 AWS: Resized Redshift cluster");

      await azureSynapse.resizeCluster(DataWarehouseNodeType.DW2000C);
      console.log("📈 Azure: Scaled Synapse SQL Pool");

      await gcpBigQuery.resizeCluster(DataWarehouseNodeType.SLOTS_2000);
      console.log("📈 GCP: Adjusted BigQuery slot reservations");

      // Execute queries
      const awsQueryResult = await awsRedshift.executeQuery("SELECT COUNT(*) FROM sales WHERE date >= '2023-01-01'");
      console.log(`🔍 AWS Query: ${awsQueryResult.status}, Rows: ${awsQueryResult.resultRows}, Time: ${awsQueryResult.executionTime}ms`);

      const azureQueryResult = await azureSynapse.executeQuery("SELECT TOP 100 * FROM customer_analytics");
      console.log(`🔍 Azure Query: ${azureQueryResult.status}, Rows: ${azureQueryResult.resultRows}, DWU Used: ${azureQueryResult.dwuUsed}`);

      const gcpQueryResult = await gcpBigQuery.executeQuery("SELECT * FROM analytics_dataset.user_events LIMIT 1000");
      console.log(`🔍 GCP Query: ${gcpQueryResult.status}, Rows: ${gcpQueryResult.resultRows}, Bytes: ${gcpQueryResult.bytesProcessed}`);

      // Get cluster metrics
      const awsMetrics = await awsRedshift.getClusterMetrics();
      console.log(`📊 AWS Metrics: CPU=${awsMetrics.cpuUtilization.toFixed(1)}%, Connections=${awsMetrics.databaseConnections.toFixed(0)}`);

      const azureMetrics = await azureSynapse.getClusterMetrics();
      console.log(`📊 Azure Metrics: DWU Used=${azureMetrics.dwuUsedPercent.toFixed(1)}%, Active Queries=${azureMetrics.activeQueries.toFixed(0)}`);

      const gcpMetrics = await gcpBigQuery.getClusterMetrics();
      console.log(`📊 GCP Metrics: Slots Used=${gcpMetrics.slotsUsed.toFixed(0)}/${gcpMetrics.slotsAllocated.toFixed(0)}, Active Jobs=${gcpMetrics.activeJobs.toFixed(0)}`);

      // Test connectivity
      const awsConnectivity = await awsRedshift.testConnectivity();
      const azureConnectivity = await azureSynapse.testConnectivity();
      const gcpConnectivity = await gcpBigQuery.testConnectivity();

      console.log(`🔗 Connectivity: AWS=${awsConnectivity ? '✅' : '❌'}, Azure=${azureConnectivity ? '✅' : '❌'}, GCP=${gcpConnectivity ? '✅' : '❌'}`);

      // Create query monitoring rules
      const queryRule: QueryMonitoringRule = {
        ruleName: "long-running-queries",
        predicate: "query_execution_time > 300000",
        action: QueryMonitoringAction.LOG
      };

      awsRedshift.createQueryMonitoringRule(queryRule);
      console.log("📋 AWS: Created query monitoring rule");

      // Create data shares
      const dataShare: DataShare = {
        shareName: "analytics-data-share",
        producerArn: "arn:aws:redshift:us-east-1:123456789012:cluster:production-redshift"
      };

      await awsRedshift.createDataShare(dataShare);
      console.log("🤝 AWS: Created data share");

      // Create ML models
      const mlModel: MlModel = {
        modelName: "customer-segmentation",
        modelType: MlModelType.CLUSTERING,
        trainingData: "customer_features"
      };

      await awsRedshift.createMlModel(mlModel);
      console.log("🤖 AWS: Created ML model");

      await azureSynapse.createMlModel({
        modelName: "sales-prediction",
        modelType: MlModelType.REGRESSION,
        trainingData: "sales_history",
        targetColumn: "revenue"
      });
      console.log("🤖 Azure: Created ML model");

      await gcpBigQuery.createMlModel({
        modelName: "churn-prediction",
        modelType: MlModelType.CLASSIFICATION,
        trainingData: "customer_behavior",
        targetColumn: "churn_flag"
      });
      console.log("🤖 GCP: Created ML model");

      // Pause and resume (where applicable)
      await awsRedshift.pauseCluster();
      console.log("⏸️ AWS: Paused Redshift cluster");

      await awsRedshift.resumeCluster();
      console.log("▶️ AWS: Resumed Redshift cluster");

      await azureSynapse.pauseCluster();
      console.log("⏸️ Azure: Paused Synapse SQL Pool");

      await azureSynapse.resumeCluster();
      console.log("▶️ Azure: Resumed Synapse SQL Pool");

      // BigQuery is serverless, so pause/resume not applicable
      console.log("ℹ️ GCP: BigQuery is serverless (no pause/resume needed)");

      // Clean up snapshots
      await awsRedshift.deleteSnapshot("old-backup");
      console.log("🗑️ AWS: Deleted old snapshot");

    } catch (error) {
      console.error(`❌ Error in data warehouse operations: ${error}`);
    }
  }
}

const app = new App();
new DataWarehouseStack(app, "datawarehouse-example");
app.synth();
