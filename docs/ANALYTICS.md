# Analytics Services

The Multi-Cloud CDK library provides comprehensive analytics capabilities across AWS, Azure, and GCP. This unified abstraction allows you to deploy and manage data warehouses, data processing clusters, streaming analytics, and business intelligence services consistently across all cloud providers.

## Overview

The analytics services provide:

- **Unified API** across AWS, Azure, and GCP
- **Data Warehousing** (Redshift, Synapse Analytics, BigQuery)
- **Data Processing** (EMR, HDInsight, Dataproc)
- **Streaming Analytics** (Kinesis, Stream Analytics, Dataflow)
- **Business Intelligence** (QuickSight, Power BI, Looker)
- **ETL/ELT Services** (Glue, Data Factory, Dataprep)
- **Query Engines** (Athena, Synapse SQL, BigQuery SQL)
- **Data Lakes** (Lake Formation, Data Lake Analytics, Cloud Storage)

## Supported Services

| Provider | Data Warehouse | Data Processing | Streaming | Business Intelligence | ETL/ELT | Query Engine |
|----------|----------------|-----------------|-----------|----------------------|---------|--------------|
| AWS | Redshift | EMR | Kinesis | QuickSight | Glue | Athena |
| Azure | Synapse Analytics | HDInsight | Stream Analytics | Power BI | Data Factory | Synapse SQL |
| GCP | BigQuery | Dataproc | Dataflow | Looker | Dataprep | BigQuery SQL |

## Basic Usage

### AWS Redshift Data Warehouse

```typescript
import { Analytics, CloudProvider, AnalyticsServiceType } from "@raysamcdklib/multi-cloud-cdk";

const redshiftCluster = new Analytics(this, "redshift-cluster", {
  provider: CloudProvider.AWS,
  region: "us-east-1",
  name: "redshift-cluster",
  serviceName: "production-data-warehouse",
  analyticsType: AnalyticsServiceType.REDSHIFT,
  description: "Production data warehouse for analytics",
  
  dataWarehouse: {
    nodeType: "dc2.large",
    numberOfNodes: 3,
    cluster: {
      clusterIdentifier: "production-redshift-cluster",
      clusterType: "multi-node",
      port: 5439,
      publiclyAccessible: false
    },
    database: {
      databaseName: "analytics",
      masterUsername: "admin"
    }
  }
});
```

### Azure Synapse Analytics

```typescript
const synapseWorkspace = new Analytics(this, "synapse-workspace", {
  provider: CloudProvider.AZURE,
  region: "East US",
  name: "synapse-workspace",
  serviceName: "enterprise-synapse-workspace",
  analyticsType: AnalyticsServiceType.SYNAPSE_ANALYTICS,
  description: "Enterprise data warehouse and analytics platform",
  
  dataWarehouse: {
    database: {
      databaseName: "enterprise_dw",
      masterUsername: "sqladmin",
      serviceObjective: "DW1000c"
    },
    compute: {
      autoPause: true,
      autoPauseDelay: 60,
      autoResume: true
    }
  }
});
```

### GCP BigQuery Dataset

```typescript
const bigQueryDataset = new Analytics(this, "bigquery-dataset", {
  provider: CloudProvider.GCP,
  region: "us-central1",
  name: "bigquery-dataset",
  serviceName: "enterprise-analytics-dataset",
  analyticsType: AnalyticsServiceType.BIGQUERY,
  description: "Enterprise BigQuery dataset for analytics",
  
  dataWarehouse: {
    database: {
      databaseName: "enterprise_analytics"
    },
    storage: {
      encrypted: true,
      kmsKeyId: "projects/my-project/locations/us-central1/keyRings/analytics-ring/cryptoKeys/bigquery-key"
    }
  }
});
```

## Advanced Configuration

### AWS EMR with Spark Processing

```typescript
const emrCluster = new Analytics(this, "emr-cluster", {
  provider: CloudProvider.AWS,
  region: "us-east-1",
  name: "emr-cluster",
  serviceName: "big-data-processing-cluster",
  analyticsType: AnalyticsServiceType.EMR,
  description: "EMR cluster for big data processing",
  
  dataProcessing: {
    cluster: {
      clusterName: "production-emr-cluster",
      releaseLabel: "emr-6.15.0",
      serviceRole: "EMR_DefaultRole",
      jobFlowRole: "EMR_EC2_DefaultRole",
      logUri: "s3://emr-logs-bucket/cluster-logs/",
      terminationProtected: true,
      keepJobFlowAliveWhenNoSteps: true
    },
    applications: [
      { name: "Hadoop", version: "3.3.3" },
      { name: "Spark", version: "3.3.2" },
      { name: "Hive", version: "3.1.3" },
      { name: "Jupyter", version: "1.0.0" }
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
        maxExecutors: 20
      }
    },
    jobs: [
      {
        jobName: "daily-etl-job",
        jobType: DataProcessingJobType.SPARK,
        parameters: {
          inputPath: "s3://data-lake/raw/",
          outputPath: "s3://data-lake/processed/"
        },
        timeout: 3600,
        maxRetries: 3
      }
    ]
  },
  
  security: {
    encryption: {
      enabled: true,
      type: AnalyticsEncryptionType.KMS_MANAGED,
      encryptionAtRest: true,
      encryptionInTransit: true
    },
    accessControl: {
      enabled: true,
      authenticationMethod: AnalyticsAuthenticationMethod.IAM,
      authorizationMethod: AnalyticsAuthorizationMethod.RBAC
    }
  },
  
  performance: {
    autoScaling: true,
    caching: true,
    queryOptimization: {
      queryCaching: true,
      resultCaching: true,
      compression: true
    }
  },
  
  costOptimization: {
    autoScaling: true,
    spotInstances: true,
    reservedCapacity: false
  }
});
```

### Azure Stream Analytics

```typescript
const streamAnalyticsJob = new Analytics(this, "stream-analytics", {
  provider: CloudProvider.AZURE,
  region: "East US",
  name: "stream-analytics",
  serviceName: "real-time-analytics-job",
  analyticsType: AnalyticsServiceType.STREAM_ANALYTICS,
  description: "Real-time streaming analytics for IoT data",
  
  streaming: {
    streams: [
      {
        streamName: "iot-events-input",
        streamType: StreamType.EVENT_HUB,
        retentionPeriod: 168 // 7 days
      }
    ],
    processing: {
      applicationName: "iot-analytics-app",
      runtimeEnvironment: StreamRuntimeEnvironment.SQL_1_0,
      parallelism: {
        parallelism: 6
      }
    },
    outputs: [
      {
        name: "processed-events-output",
        type: "blob-storage",
        destination: "processed-events-container"
      }
    ]
  },
  
  monitoring: {
    enabled: true,
    metricsEnabled: true,
    loggingEnabled: true
  }
});
```

### GCP Dataproc with Machine Learning

```typescript
const dataprocCluster = new Analytics(this, "dataproc-cluster", {
  provider: CloudProvider.GCP,
  region: "us-central1",
  name: "dataproc-cluster",
  serviceName: "ml-processing-cluster",
  analyticsType: AnalyticsServiceType.DATAPROC,
  description: "Dataproc cluster for machine learning",
  
  dataProcessing: {
    cluster: {
      clusterName: "ml-processing-cluster",
      releaseLabel: "2.1-debian11",
      autoScalingRole: "enabled"
    },
    applications: [
      { name: "Hadoop", version: "3.3" },
      { name: "Spark", version: "3.3" },
      { name: "Jupyter", version: "1.0" }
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
  
  security: {
    encryption: {
      enabled: true,
      type: AnalyticsEncryptionType.CUSTOMER_MANAGED,
      kmsKeyId: "projects/my-project/locations/us-central1/keyRings/ml-ring/cryptoKeys/dataproc-key"
    }
  }
});
```

## Analytics Operations

### Query Execution

```typescript
// Execute SQL queries across different platforms
const queryResult = await analytics.executeQuery(
  "SELECT customer_id, SUM(order_amount) as total_spent FROM orders WHERE order_date >= ? GROUP BY customer_id ORDER BY total_spent DESC LIMIT 10",
  { date_filter: "2024-01-01" }
);

console.log(`Query ID: ${queryResult.queryId}`);
console.log(`Status: ${queryResult.status}`);
console.log(`Execution time: ${queryResult.executionTimeMs}ms`);
console.log(`Rows returned: ${queryResult.resultSet.rows.length}`);
```

### Dataset and Table Management

```typescript
// Create dataset/database
const datasetId = await analytics.createDataset("sales_analytics", {
  description: "Sales analytics dataset",
  location: "US" // For BigQuery
});

// Create table with schema
const tableId = await analytics.createTable("sales_analytics", "customer_orders", {
  columns: [
    { name: "customer_id", type: "INTEGER", mode: "REQUIRED" },
    { name: "order_id", type: "INTEGER", mode: "REQUIRED" },
    { name: "order_amount", type: "DECIMAL", mode: "REQUIRED" },
    { name: "order_date", type: "DATE", mode: "REQUIRED" }
  ]
});

// List datasets and tables
const datasets = await analytics.listDatasets();
const tables = await analytics.listTables("sales_analytics");
```

### Data Loading and Export

```typescript
// Load data into table
const loadJobId = await analytics.loadData(
  "sales_analytics", 
  "customer_orders", 
  sampleData, 
  {
    format: "JSON",
    writeDisposition: "WRITE_APPEND",
    autodetect: true
  }
);

// Export data from table
const exportJobId = await analytics.exportData(
  "sales_analytics",
  "customer_orders",
  "gs://export-bucket/customer_orders_export.csv",
  {
    format: "CSV",
    compression: "GZIP"
  }
);
```

### Service Management

```typescript
// Scale analytics service
await analytics.scaleService(10); // Scale to 10 nodes/units

// Pause service (for cost optimization)
await analytics.pauseService();

// Resume service
await analytics.resumeService();

// Get analytics metrics
const metrics = await analytics.getAnalyticsMetrics();
console.log(`CPU Utilization: ${metrics.metrics.cpuUtilization}%`);
console.log(`Query Count: ${metrics.metrics.queryCount}`);
console.log(`Average Query Time: ${metrics.metrics.averageQueryTime}ms`);
console.log(`Cost per Hour: $${metrics.metrics.costPerHour}`);
```

## Security and Encryption

### Customer-Managed Encryption

```typescript
// AWS with KMS
const awsAnalytics = new Analytics(this, "aws-analytics", {
  provider: CloudProvider.AWS,
  security: {
    encryption: {
      enabled: true,
      type: AnalyticsEncryptionType.KMS_MANAGED,
      kmsKeyId: "arn:aws:kms:us-east-1:123456789012:key/12345678-1234-1234-1234-123456789012",
      encryptionAtRest: true,
      encryptionInTransit: true
    }
  }
});

// Azure with Key Vault
const azureAnalytics = new Analytics(this, "azure-analytics", {
  provider: CloudProvider.AZURE,
  security: {
    encryption: {
      enabled: true,
      type: AnalyticsEncryptionType.CUSTOMER_MANAGED,
      kmsKeyId: "https://vault.azure.net/keys/analytics-key/version"
    }
  }
});

// GCP with Cloud KMS
const gcpAnalytics = new Analytics(this, "gcp-analytics", {
  provider: CloudProvider.GCP,
  security: {
    encryption: {
      enabled: true,
      type: AnalyticsEncryptionType.CUSTOMER_MANAGED,
      kmsKeyId: "projects/my-project/locations/us-central1/keyRings/analytics-ring/cryptoKeys/analytics-key"
    }
  }
});
```

### Access Control and Authentication

```typescript
const secureAnalytics = new Analytics(this, "secure-analytics", {
  provider: CloudProvider.AWS,
  security: {
    accessControl: {
      enabled: true,
      authenticationMethod: AnalyticsAuthenticationMethod.IAM,
      authorizationMethod: AnalyticsAuthorizationMethod.RBAC,
      iamRoles: ["arn:aws:iam::123456789012:role/AnalyticsRole"],
      userGroups: [
        {
          groupName: "data-analysts",
          description: "Data analysts group",
          members: ["analyst1@company.com", "analyst2@company.com"],
          permissions: ["read", "query"]
        },
        {
          groupName: "data-engineers",
          description: "Data engineers group", 
          members: ["engineer1@company.com", "engineer2@company.com"],
          permissions: ["read", "write", "admin"]
        }
      ]
    }
  }
});
```

## Performance Optimization

### Query Optimization

```typescript
const optimizedAnalytics = new Analytics(this, "optimized-analytics", {
  provider: CloudProvider.GCP,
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
        indexTypes: ["btree", "hash", "columnstore"]
      },
      partitioning: {
        autoPartitioning: true,
        partitionStrategy: "time",
        partitionKey: "event_timestamp",
        partitionSize: 1000000
      }
    },
    concurrency: {
      maxConcurrentQueries: 100,
      queueTimeout: 300
    }
  }
});
```

### Auto Scaling Configuration

```typescript
const scalableAnalytics = new Analytics(this, "scalable-analytics", {
  provider: CloudProvider.AWS,
  dataWarehouse: {
    scaling: {
      autoScalingEnabled: true,
      minCapacity: 2,
      maxCapacity: 20,
      targetUtilization: 70,
      scaleOutCooldown: 300,
      scaleInCooldown: 600,
      scalingPolicy: DataWarehouseScalingPolicy.TARGET_TRACKING
    }
  },
  costOptimization: {
    autoScaling: true,
    spotInstances: true,
    reservedCapacity: false
  }
});
```

## Cost Optimization

### Resource Scheduling and Budgets

```typescript
const costOptimizedAnalytics = new Analytics(this, "cost-optimized", {
  provider: CloudProvider.AZURE,
  costOptimization: {
    autoScaling: true,
    spotInstances: true,
    reservedCapacity: true,
    resourceScheduling: {
      enabled: true,
      schedule: "0 9 * * 1-5" // Start at 9 AM on weekdays
    },
    costMonitoring: {
      enabled: true,
      budgets: [
        {
          name: "monthly-analytics-budget",
          amount: 5000,
          period: "monthly",
          alerts: ["80%", "100%"]
        }
      ]
    },
    budgetAlerts: [
      {
        name: "high-usage-alert",
        threshold: 80,
        actions: ["email", "slack"]
      }
    ]
  }
});
```

## Monitoring and Alerting

### Comprehensive Monitoring

```typescript
const monitoredAnalytics = new Analytics(this, "monitored-analytics", {
  provider: CloudProvider.GCP,
  monitoring: {
    enabled: true,
    metricsEnabled: true,
    loggingEnabled: true,
    alerting: {
      enabled: true,
      rules: [
        {
          name: "high-cpu-usage",
          condition: "cpu_utilization > 80",
          duration: "5m",
          actions: ["email", "pagerduty"]
        },
        {
          name: "query-failure-rate",
          condition: "error_rate > 5",
          duration: "2m",
          actions: ["slack"]
        }
      ]
    },
    performanceMonitoring: {
      enabled: true,
      metrics: ["query_time", "throughput", "error_rate", "resource_utilization"]
    },
    healthChecks: [
      {
        name: "service-health",
        endpoint: "/health",
        interval: 60
      }
    ]
  }
});
```

## Best Practices

1. **Choose the right service type**:
   - **Data Warehouse**: For structured data analytics and reporting
   - **Data Processing**: For ETL, machine learning, and big data processing
   - **Streaming**: For real-time analytics and event processing
   - **Business Intelligence**: For dashboards and self-service analytics

2. **Optimize for performance**:
   - Enable query caching and result caching
   - Use appropriate partitioning strategies
   - Implement columnar storage and compression
   - Configure auto-scaling based on workload patterns

3. **Implement security best practices**:
   - Use customer-managed encryption keys
   - Implement fine-grained access controls
   - Enable audit logging and monitoring
   - Use network isolation and private endpoints

4. **Optimize costs**:
   - Use auto-scaling and resource scheduling
   - Leverage spot instances for non-critical workloads
   - Implement data lifecycle management
   - Monitor usage and set budget alerts

5. **Plan for scalability**:
   - Design for horizontal scaling
   - Use distributed processing frameworks
   - Implement data partitioning strategies
   - Plan for multi-region deployments

6. **Monitor and maintain**:
   - Set up comprehensive monitoring and alerting
   - Regularly review performance metrics
   - Optimize queries and data models
   - Plan for capacity and growth

## Examples

See the [analytics example](../examples/analytics-example.ts) for a complete implementation demonstrating all features across AWS, Azure, and GCP analytics services.
