#!/usr/bin/env node
import { App, TerraformStack } from "cdktf";
import { Construct } from "constructs";
import {
  Analytics,
  CloudProvider,
  AnalyticsServiceType,
  AnalyticsEncryptionType,
  AnalyticsAuthenticationMethod,
  AnalyticsAuthorizationMethod,
  DataProcessingJobType,
  StreamType,
  StreamRuntimeEnvironment
} from "../src";

class AnalyticsStack extends TerraformStack {
  constructor(scope: Construct, id: string) {
    super(scope, id);

    // AWS Analytics Examples
    const awsRedshiftCluster = new Analytics(this, "aws-redshift", {
      provider: CloudProvider.AWS,
      region: "us-east-1",
      name: "aws-redshift",
      serviceName: "production-data-warehouse",
      analyticsType: AnalyticsServiceType.REDSHIFT,
      description: "Production data warehouse for analytics and reporting",
      
      // Data warehouse configuration
      dataWarehouse: {
        nodeType: "dc2.large",
        numberOfNodes: 3,
        cluster: {
          clusterIdentifier: "production-redshift-cluster",
          clusterType: "multi-node" as any,
          version: "1.0",
          port: 5439,
          publiclyAccessible: false,
          enhancedVpcRouting: true,
          automatedSnapshotRetentionPeriod: 7,
          manualSnapshotRetentionPeriod: 30,
          preferredMaintenanceWindow: "sun:05:00-sun:06:00",
          vpcSecurityGroups: ["sg-12345678"]
        },
        database: {
          databaseName: "analytics",
          masterUsername: "admin",
          characterSet: "utf8",
          initialSize: 100
        },
        storage: {
          storageType: "ssd" as any,
          encrypted: true,
          kmsKeyId: "arn:aws:kms:us-east-1:123456789012:key/12345678-1234-1234-1234-123456789012",
          compression: "zstd" as any,
          distributionStyle: "auto" as any
        },
        compute: {
          concurrencyScaling: true,
          maxConcurrencyScalingClusters: 5
        },
        scaling: {
          autoScalingEnabled: true,
          minCapacity: 2,
          maxCapacity: 10,
          targetUtilization: 70,
          scalingPolicy: "target-tracking" as any
        }
      },
      
      // Security configuration
      security: {
        encryption: {
          enabled: true,
          type: AnalyticsEncryptionType.KMS_MANAGED,
          kmsKeyId: "arn:aws:kms:us-east-1:123456789012:key/12345678-1234-1234-1234-123456789012",
          encryptionAtRest: true,
          encryptionInTransit: true
        },
        accessControl: {
          enabled: true,
          authenticationMethod: AnalyticsAuthenticationMethod.IAM,
          authorizationMethod: AnalyticsAuthorizationMethod.RBAC,
          iamRoles: ["arn:aws:iam::123456789012:role/RedshiftRole"]
        }
      },
      
      // Performance optimization
      performance: {
        autoScaling: true,
        caching: true,
        queryOptimization: {
          queryCaching: true,
          resultCaching: true,
          queryCompilation: true,
          columnarStorage: true,
          compression: true,
          indexing: {
            autoIndexing: true,
            indexTypes: ["btree" as any, "hash" as any]
          },
          partitioning: {
            autoPartitioning: true,
            partitionStrategy: "time" as any,
            partitionKey: "created_date"
          }
        }
      },
      
      // Cost optimization
      costOptimization: {
        autoScaling: true,
        spotInstances: false,
        reservedCapacity: true
      },
      
      // Monitoring
      monitoring: {
        enabled: true,
        metricsEnabled: true,
        loggingEnabled: true
      },
      
      tags: {
        Environment: "production",
        Application: "analytics",
        Team: "data-engineering"
      }
    });

    const awsEmrCluster = new Analytics(this, "aws-emr", {
      provider: CloudProvider.AWS,
      region: "us-east-1",
      name: "aws-emr",
      serviceName: "big-data-processing-cluster",
      analyticsType: AnalyticsServiceType.EMR,
      description: "EMR cluster for big data processing and machine learning",
      
      // Data processing configuration
      dataProcessing: {
        cluster: {
          clusterName: "production-emr-cluster",
          releaseLabel: "emr-6.15.0",
          serviceRole: "EMR_DefaultRole",
          jobFlowRole: "EMR_EC2_DefaultRole",
          autoScalingRole: "EMR_AutoScaling_DefaultRole",
          logUri: "s3://emr-logs-bucket/cluster-logs/",
          terminationProtected: true,
          keepJobFlowAliveWhenNoSteps: true,
          visibleToAllUsers: true,
          ebsRootVolumeSize: 100
        },
        applications: [
          { name: "Hadoop", version: "3.3.3" },
          { name: "Spark", version: "3.3.2" },
          { name: "Hive", version: "3.1.3" },
          { name: "Jupyter", version: "1.0.0" },
          { name: "Zeppelin", version: "0.10.1" }
        ],
        spark: {
          version: "3.3.2",
          driverMemory: "4g",
          driverCores: 2,
          executorMemory: "4g",
          executorCores: 2,
          numExecutors: 10,
          dynamicAllocation: {
            enabled: true,
            minExecutors: 2,
            maxExecutors: 20,
            initialExecutors: 5
          }
        },
        jobs: [
          {
            jobName: "daily-etl-job",
            jobType: DataProcessingJobType.SPARK,
            parameters: {
              inputPath: "s3://data-lake/raw/",
              outputPath: "s3://data-lake/processed/",
              date: "{{ ds }}"
            },
            timeout: 3600,
            maxRetries: 3
          }
        ],
        notebooks: {
          notebookName: "analytics-notebook",
          instanceType: "ml.t3.medium",
          volumeSizeInGb: 20,
          directInternetAccess: false,
          rootAccess: true
        }
      },
      
      tags: {
        Environment: "production",
        Application: "big-data",
        Team: "data-science"
      }
    });

    new Analytics(this, "aws-kinesis", {
      provider: CloudProvider.AWS,
      region: "us-east-1",
      name: "aws-kinesis",
      serviceName: "real-time-analytics-stream",
      analyticsType: AnalyticsServiceType.KINESIS,
      description: "Real-time streaming analytics for IoT and event data",
      
      // Streaming configuration
      streaming: {
        streams: [
          {
            streamName: "iot-events-stream",
            streamType: StreamType.KINESIS_STREAM,
            shardCount: 10,
            retentionPeriod: 168, // 7 days
            encryption: {
              encryptionType: "KMS" as any,
              keyId: "arn:aws:kms:us-east-1:123456789012:key/12345678-1234-1234-1234-123456789012"
            },
            shardLevelMetrics: ["IncomingRecords", "OutgoingRecords"]
          },
          {
            streamName: "user-events-firehose",
            streamType: StreamType.KINESIS_FIREHOSE,
            retentionPeriod: 24
          }
        ],
        processing: {
          applicationName: "real-time-analytics-app",
          runtimeEnvironment: StreamRuntimeEnvironment.FLINK_1_15,
          parallelism: {
            parallelism: 4,
            maxParallelism: 16
          },
          checkpointing: {
            enabled: true,
            interval: 60000
          }
        }
      },
      
      tags: {
        Environment: "production",
        Application: "streaming-analytics",
        Team: "real-time-data"
      }
    });

    // Azure Analytics Examples
    const azureSynapseAnalytics = new Analytics(this, "azure-synapse", {
      provider: CloudProvider.AZURE,
      region: "East US",
      name: "azure-synapse",
      serviceName: "enterprise-synapse-workspace",
      analyticsType: AnalyticsServiceType.SYNAPSE_ANALYTICS,
      description: "Enterprise data warehouse and analytics platform",
      
      // Data warehouse configuration
      dataWarehouse: {
        database: {
          databaseName: "enterprise_dw",
          masterUsername: "sqladmin",
          serviceObjective: "DW1000c",
          collation: "SQL_Latin1_General_CP1_CI_AS"
        },
        storage: {
          storageType: "ssd" as any,
          encrypted: true,
          kmsKeyId: "https://vault.azure.net/keys/synapse-key/version"
        },
        compute: {
          autoPause: true,
          autoPauseDelay: 60,
          autoResume: true
        },
        scaling: {
          autoScalingEnabled: true,
          minCapacity: 100,
          maxCapacity: 3000
        }
      },
      
      // Security configuration
      security: {
        encryption: {
          enabled: true,
          type: AnalyticsEncryptionType.CUSTOMER_MANAGED,
          kmsKeyId: "https://vault.azure.net/keys/synapse-key/version",
          encryptionAtRest: true,
          encryptionInTransit: true
        },
        accessControl: {
          enabled: true,
          authenticationMethod: AnalyticsAuthenticationMethod.ACTIVE_DIRECTORY,
          authorizationMethod: AnalyticsAuthorizationMethod.RBAC
        }
      },
      
      tags: {
        environment: "production",
        application: "enterprise-analytics",
        team: "data-platform"
      }
    });

    new Analytics(this, "azure-hdinsight", {
      provider: CloudProvider.AZURE,
      region: "East US",
      name: "azure-hdinsight",
      serviceName: "spark-analytics-cluster",
      analyticsType: AnalyticsServiceType.HDINSIGHT,
      description: "HDInsight Spark cluster for advanced analytics",
      
      // Data processing configuration
      dataProcessing: {
        cluster: {
          clusterName: "spark-analytics-cluster",
          releaseLabel: "Spark",
          customAmiId: "spark-3.1"
        },
        applications: [
          { name: "Spark", version: "3.1" },
          { name: "Jupyter", version: "1.0" },
          { name: "Zeppelin", version: "0.9" }
        ],
        spark: {
          version: "3.1",
          driverMemory: "8g",
          driverCores: 4,
          executorMemory: "8g",
          executorCores: 4,
          numExecutors: 8
        },
        notebooks: {
          notebookName: "spark-notebook",
          instanceType: "Standard_D4s_v3"
        }
      },
      
      tags: {
        environment: "production",
        application: "spark-analytics",
        team: "data-science"
      }
    });

    // GCP Analytics Examples
    const gcpBigQueryDataset = new Analytics(this, "gcp-bigquery", {
      provider: CloudProvider.GCP,
      region: "us-central1",
      name: "gcp-bigquery",
      serviceName: "enterprise-analytics-dataset",
      analyticsType: AnalyticsServiceType.BIGQUERY,
      description: "Enterprise BigQuery dataset for analytics and ML",
      
      // Data warehouse configuration
      dataWarehouse: {
        database: {
          databaseName: "enterprise_analytics",
          masterUsername: "admin",
          characterSet: "Enterprise analytics dataset"
        },
        storage: {
          storageType: "ssd" as any,
          encrypted: true,
          kmsKeyId: "projects/my-project/locations/us-central1/keyRings/analytics-ring/cryptoKeys/bigquery-key"
        },
        compute: {
          computeUnits: 1000, // Slot reservations
          maxComputeUnits: 2000
        }
      },
      
      // Security configuration
      security: {
        encryption: {
          enabled: true,
          type: AnalyticsEncryptionType.CUSTOMER_MANAGED,
          kmsKeyId: "projects/my-project/locations/us-central1/keyRings/analytics-ring/cryptoKeys/bigquery-key",
          encryptionAtRest: true,
          encryptionInTransit: true
        },
        accessControl: {
          enabled: true,
          authenticationMethod: AnalyticsAuthenticationMethod.IAM,
          authorizationMethod: AnalyticsAuthorizationMethod.RBAC,
          serviceAccounts: ["bigquery-service@my-project.iam.gserviceaccount.com"]
        }
      },
      
      // Performance optimization
      performance: {
        autoScaling: true,
        caching: true,
        queryOptimization: {
          queryCaching: true,
          resultCaching: true,
          columnarStorage: true,
          compression: true,
          partitioning: {
            autoPartitioning: true,
            partitionStrategy: "time" as any,
            partitionKey: "event_timestamp"
          }
        }
      },
      
      tags: {
        environment: "production",
        application: "bigquery-analytics",
        team: "data-platform"
      }
    });

    new Analytics(this, "gcp-dataproc", {
      provider: CloudProvider.GCP,
      region: "us-central1",
      name: "gcp-dataproc",
      serviceName: "ml-processing-cluster",
      analyticsType: AnalyticsServiceType.DATAPROC,
      description: "Dataproc cluster for machine learning and data processing",
      
      // Data processing configuration
      dataProcessing: {
        cluster: {
          clusterName: "ml-processing-cluster",
          releaseLabel: "2.1-debian11",
          autoScalingRole: "enabled"
        },
        applications: [
          { name: "Hadoop", version: "3.3" },
          { name: "Spark", version: "3.3" },
          { name: "Jupyter", version: "1.0" },
          { name: "Zeppelin", version: "0.10" }
        ],
        spark: {
          version: "3.3",
          driverMemory: "8g",
          driverCores: 4,
          executorMemory: "8g",
          executorCores: 4,
          numExecutors: 12,
          dynamicAllocation: {
            enabled: true,
            minExecutors: 4,
            maxExecutors: 24
          }
        },
        jobs: [
          {
            jobName: "ml-training-job",
            jobType: DataProcessingJobType.PYTHON,
            parameters: {
              inputPath: "gs://ml-data-bucket/training/",
              outputPath: "gs://ml-models-bucket/trained/",
              modelType: "tensorflow"
            }
          }
        ]
      },
      
      tags: {
        environment: "production",
        application: "machine-learning",
        team: "ml-engineering"
      }
    });

    // Output analytics information
    console.log("\n=== Analytics Services ===");
    
    const awsRedshiftOutput = awsRedshiftCluster.getAnalyticsOutput();
    console.log(`\nAWS Redshift: ${awsRedshiftOutput.serviceId}`);
    console.log(`Service Name: ${awsRedshiftOutput.serviceName}`);
    console.log(`Service Type: ${awsRedshiftOutput.serviceType}`);
    console.log(`Region: ${awsRedshiftOutput.region}`);
    console.log(`Endpoint: ${awsRedshiftOutput.endpoint}`);
    console.log(`Connection String: ${awsRedshiftOutput.connectionString}`);
    console.log(`Dashboard URL: ${awsRedshiftOutput.dashboardUrl}`);

    const awsEmrOutput = awsEmrCluster.getAnalyticsOutput();
    console.log(`\nAWS EMR: ${awsEmrOutput.serviceId}`);
    console.log(`Service Name: ${awsEmrOutput.serviceName}`);
    console.log(`Service Type: ${awsEmrOutput.serviceType}`);
    console.log(`Dashboard URL: ${awsEmrOutput.dashboardUrl}`);

    const azureSynapseOutput = azureSynapseAnalytics.getAnalyticsOutput();
    console.log(`\nAzure Synapse Analytics: ${azureSynapseOutput.serviceId}`);
    console.log(`Service Name: ${azureSynapseOutput.serviceName}`);
    console.log(`Service Type: ${azureSynapseOutput.serviceType}`);
    console.log(`Endpoint: ${azureSynapseOutput.endpoint}`);
    console.log(`Connection String: ${azureSynapseOutput.connectionString}`);

    const gcpBigQueryOutput = gcpBigQueryDataset.getAnalyticsOutput();
    console.log(`\nGCP BigQuery: ${gcpBigQueryOutput.serviceId}`);
    console.log(`Service Name: ${gcpBigQueryOutput.serviceName}`);
    console.log(`Service Type: ${gcpBigQueryOutput.serviceType}`);
    console.log(`Endpoint: ${gcpBigQueryOutput.endpoint}`);
    console.log(`Connection String: ${gcpBigQueryOutput.connectionString}`);

    // Note: Analytics operations demo would be called separately
    console.log("\n=== Analytics Operations Demo ===");
    console.log("Run analytics operations separately to avoid async in constructor");
  }


}

const app = new App();
new AnalyticsStack(app, "analytics-example");
app.synth();
