# Data Warehouse Services

The Multi-Cloud CDK library provides comprehensive data warehouse capabilities across AWS Redshift, Azure Synapse Analytics, and GCP BigQuery. This unified abstraction allows you to deploy and manage enterprise-scale data warehouses consistently across all cloud providers.

## Overview

The data warehouse services provide:

- **Unified API** across AWS, Azure, and GCP
- **Multiple warehouse types** (Redshift, Synapse Analytics, BigQuery)
- **Serverless and provisioned** deployment options
- **Advanced analytics** with machine learning integration
- **Workload management** and query optimization
- **Data sharing** and cross-cloud analytics
- **Enterprise security** with encryption and access controls
- **Auto-scaling** and performance optimization

## Supported Services

| Provider | Service | Types | Description |
|----------|---------|-------|-------------|
| AWS | Redshift | Provisioned, Serverless | Fully managed data warehouse with ML capabilities |
| Azure | Synapse Analytics | SQL Pool, Spark Pool, Serverless | Unified analytics platform with big data processing |
| GCP | BigQuery | Standard, Omni | Serverless data warehouse with multi-cloud support |

## Basic Usage

### AWS Redshift

```typescript
import { DataWarehouse, CloudProvider, DataWarehouseType, DataWarehouseNodeType } from "@raysamcdklib/multi-cloud-cdk";

const redshiftCluster = new DataWarehouse(this, "production-redshift", {
  provider: CloudProvider.AWS,
  region: "us-east-1",
  name: "production-redshift",
  clusterName: "analytics-cluster",
  warehouseType: DataWarehouseType.REDSHIFT,
  nodeType: DataWarehouseNodeType.RA3_XLPLUS,
  numberOfNodes: 3,
  databaseName: "analytics",
  masterUsername: "admin",
  masterPassword: "SecurePassword123!"
});
```

### Azure Synapse Analytics

```typescript
const synapsePool = new DataWarehouse(this, "production-synapse", {
  provider: CloudProvider.AZURE,
  region: "East US",
  name: "production-synapse",
  clusterName: "analytics-workspace",
  warehouseType: DataWarehouseType.SYNAPSE_SQL_POOL,
  nodeType: DataWarehouseNodeType.DW1000C,
  databaseName: "analytics_dw",
  masterUsername: "sqladmin",
  masterPassword: "SecurePassword123!"
});
```

### GCP BigQuery

```typescript
const bigQueryDataset = new DataWarehouse(this, "production-bigquery", {
  provider: CloudProvider.GCP,
  region: "us-central1",
  name: "production-bigquery",
  clusterName: "analytics-dataset",
  warehouseType: DataWarehouseType.BIGQUERY,
  nodeType: DataWarehouseNodeType.SLOTS_1000,
  databaseName: "analytics_dataset"
});
```

## Advanced Configuration

### AWS Redshift with Advanced Features

```typescript
const advancedRedshift = new DataWarehouse(this, "advanced-redshift", {
  provider: CloudProvider.AWS,
  region: "us-east-1",
  name: "advanced-redshift",
  clusterName: "enterprise-redshift",
  warehouseType: DataWarehouseType.REDSHIFT,
  nodeType: DataWarehouseNodeType.RA3_16XLARGE,
  numberOfNodes: 6,
  databaseName: "enterprise_dw",
  masterUsername: "admin",
  
  // Parameter group configuration
  parameterGroup: {
    family: "redshift-1.0",
    description: "Enterprise Redshift parameters",
    parameters: [
      { name: "enable_user_activity_logging", value: "true", applyType: "static" },
      { name: "max_concurrency_scaling_clusters", value: "10", applyType: "dynamic" },
      { name: "wlm_json_configuration", value: JSON.stringify({
        "query_concurrency": 25,
        "max_execution_time": 14400000
      }), applyType: "dynamic" }
    ]
  },
  
  // Networking configuration
  subnetGroup: {
    name: "redshift-enterprise-subnets",
    description: "Enterprise Redshift subnet group",
    subnetIds: ["subnet-12345678", "subnet-87654321", "subnet-abcdef12"]
  },
  securityGroupIds: ["sg-redshift-enterprise"],
  enhancedVpcRouting: true,
  
  // Backup and encryption
  backup: {
    retentionPeriod: 30,
    crossRegionBackupEnabled: true,
    backupDestinationRegion: "us-west-2",
    backupEncryptionEnabled: true
  },
  encryption: {
    enabled: true,
    kmsKeyId: "arn:aws:kms:us-east-1:123456789012:key/12345678-1234-1234-1234-123456789012",
    type: "customer-managed"
  },
  
  // Workload management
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
        }
      ]
    },
    concurrencyScaling: {
      maxConcurrencyScalingClusters: 10
    }
  },
  
  // Machine learning
  machineLearning: {
    autoMlEnabled: true,
    models: [
      {
        modelName: "customer-churn-prediction",
        modelType: MlModelType.CLASSIFICATION,
        trainingData: "customer_features",
        targetColumn: "churn_flag"
      }
    ]
  },
  
  // Data sharing
  dataSharing: {
    producerShares: [
      {
        shareName: "sales-data-share",
        producerArn: "arn:aws:redshift:us-east-1:123456789012:cluster:enterprise-redshift"
      }
    ]
  }
});
```

### Azure Synapse Analytics with Multiple Pools

```typescript
// SQL Pool for data warehousing
const synapseSqlPool = new DataWarehouse(this, "synapse-sql-pool", {
  provider: CloudProvider.AZURE,
  region: "East US",
  name: "synapse-sql-pool",
  clusterName: "enterprise-synapse",
  warehouseType: DataWarehouseType.SYNAPSE_SQL_POOL,
  nodeType: DataWarehouseNodeType.DW2000C,
  
  // Auto-scaling configuration
  scaling: {
    autoScalingEnabled: true,
    minCapacity: 100, // DWU
    maxCapacity: 3000, // DWU
    targetUtilization: 80
  },
  
  // Workload management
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
        }
      ]
    }
  }
});

// Spark Pool for big data processing
const synapseSparkPool = new DataWarehouse(this, "synapse-spark-pool", {
  provider: CloudProvider.AZURE,
  region: "East US",
  name: "synapse-spark-pool",
  clusterName: "big-data-spark",
  warehouseType: DataWarehouseType.SYNAPSE_SPARK_POOL,
  nodeType: DataWarehouseNodeType.LARGE,
  numberOfNodes: 10,
  
  scaling: {
    autoScalingEnabled: true,
    minCapacity: 3,
    maxCapacity: 50,
    targetUtilization: 75
  }
});
```

### GCP BigQuery with Advanced Analytics

```typescript
const advancedBigQuery = new DataWarehouse(this, "advanced-bigquery", {
  provider: CloudProvider.GCP,
  region: "us-central1",
  name: "advanced-bigquery",
  clusterName: "enterprise-analytics",
  warehouseType: DataWarehouseType.BIGQUERY,
  nodeType: DataWarehouseNodeType.SLOTS_2000,
  
  // Slot reservations and scaling
  scaling: {
    autoScalingEnabled: true,
    minCapacity: 500, // slots
    maxCapacity: 5000, // slots
    targetUtilization: 80
  },
  
  // Data governance and retention
  backup: {
    retentionPeriod: 90, // table expiration
    crossRegionBackupEnabled: true,
    backupDestinationRegion: "us-east1"
  },
  
  // Encryption with customer-managed keys
  encryption: {
    enabled: true,
    kmsKeyId: "projects/my-project/locations/us-central1/keyRings/bigquery-ring/cryptoKeys/bigquery-key",
    type: "customer-managed"
  },
  
  // Machine learning integration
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
  
  // Data sharing via Analytics Hub
  dataSharing: {
    producerShares: [
      {
        shareName: "public-analytics-data",
        producerArn: "projects/my-project/datasets/enterprise_analytics"
      }
    ],
    consumerShares: [
      {
        shareName: "external-market-data",
        consumerArn: "projects/my-project/datasets/enterprise_analytics"
      }
    ]
  }
});
```

## Serverless Options

### AWS Redshift Serverless

```typescript
const redshiftServerless = new DataWarehouse(this, "redshift-serverless", {
  provider: CloudProvider.AWS,
  region: "us-east-1",
  name: "redshift-serverless",
  clusterName: "serverless-analytics",
  warehouseType: DataWarehouseType.REDSHIFT_SERVERLESS,
  
  scaling: {
    autoScalingEnabled: true,
    minCapacity: 8, // RPUs (Redshift Processing Units)
    maxCapacity: 512, // RPUs
    targetUtilization: 70
  }
});
```

### Azure Synapse Serverless

```typescript
const synapseServerless = new DataWarehouse(this, "synapse-serverless", {
  provider: CloudProvider.AZURE,
  region: "East US",
  name: "synapse-serverless",
  clusterName: "serverless-sql",
  warehouseType: DataWarehouseType.SYNAPSE_SERVERLESS
});
```

### GCP BigQuery (Always Serverless)

```typescript
const bigQueryServerless = new DataWarehouse(this, "bigquery-serverless", {
  provider: CloudProvider.GCP,
  region: "us-central1",
  name: "bigquery-serverless",
  clusterName: "serverless-analytics",
  warehouseType: DataWarehouseType.BIGQUERY
  // BigQuery is inherently serverless
});
```

## Operations

### Cluster Management

```typescript
// Create parameter group
dataWarehouse.createParameterGroup("custom-params", "redshift-1.0", [
  { name: "enable_user_activity_logging", value: "true", applyType: "static" },
  { name: "max_concurrency_scaling_clusters", value: "10", applyType: "dynamic" }
]);

// Create subnet group
dataWarehouse.createSubnetGroup("dw-subnets", "Data warehouse subnet group", [
  "subnet-12345678", "subnet-87654321"
]);
```

### Backup and Restore

```typescript
// Create snapshot
await dataWarehouse.createSnapshot("backup-20231201");

// Delete old snapshot
await dataWarehouse.deleteSnapshot("backup-20231101");
```

### Scaling and Modification

```typescript
// Resize cluster
await dataWarehouse.resizeCluster(DataWarehouseNodeType.RA3_4XLARGE, 5);

// Modify cluster configuration
await dataWarehouse.modifyCluster({
  nodeType: DataWarehouseNodeType.RA3_16XLARGE,
  numberOfNodes: 8
});

// Pause and resume cluster
await dataWarehouse.pauseCluster();
await dataWarehouse.resumeCluster();
```

### Query Execution and Monitoring

```typescript
// Execute query
const result = await dataWarehouse.executeQuery("SELECT COUNT(*) FROM sales WHERE date >= '2023-01-01'");
console.log(`Query result: ${result.resultRows} rows in ${result.executionTime}ms`);

// Get cluster metrics
const metrics = await dataWarehouse.getClusterMetrics();
console.log(`CPU: ${metrics.cpuUtilization}%`);
console.log(`Active queries: ${metrics.activeQueries}`);

// Get query performance
const performance = await dataWarehouse.getQueryPerformance("query-123");
console.log(`Query duration: ${performance.duration}ms`);
```

### Machine Learning

```typescript
// Create ML model
await dataWarehouse.createMlModel({
  modelName: "customer-segmentation",
  modelType: MlModelType.CLUSTERING,
  trainingData: "customer_features"
});

// Delete ML model
await dataWarehouse.deleteMlModel("old-model");
```

### Data Sharing

```typescript
// Create data share
await dataWarehouse.createDataShare({
  shareName: "analytics-data-share",
  producerArn: "arn:aws:redshift:us-east-1:123456789012:cluster:production-redshift"
});

// Delete data share
await dataWarehouse.deleteDataShare("old-share");
```

## Provider-Specific Features

### AWS Redshift

#### Concurrency Scaling
- Automatic scaling for read queries
- Pay-per-second billing for additional capacity
- Configurable maximum scaling clusters

#### AQUA (Advanced Query Accelerator)
- Hardware-accelerated cache for improved performance
- Automatic query routing to AQUA nodes
- No additional configuration required

#### Data Sharing
- Share live data across Redshift clusters
- Cross-account and cross-region sharing
- Fine-grained access control

### Azure Synapse Analytics

#### Dedicated SQL Pools
- Predictable performance with DWU scaling
- Workload management and resource classes
- Automatic pause and resume

#### Spark Pools
- Apache Spark for big data processing
- Auto-scaling based on workload
- Integration with Azure Machine Learning

#### Serverless SQL Pools
- Pay-per-query model
- Query data in Data Lake without loading
- Automatic scaling and management

### GCP BigQuery

#### Serverless Architecture
- No infrastructure management required
- Automatic scaling based on query complexity
- Pay-per-query or flat-rate pricing

#### BigQuery ML
- Create and execute ML models using SQL
- Integration with Vertex AI
- Support for various ML algorithms

#### Analytics Hub
- Secure data sharing marketplace
- Cross-organization data exchange
- Built-in data governance

## Best Practices

1. **Choose the right service type**:
   - **Redshift**: For traditional data warehousing with predictable workloads
   - **Synapse**: For unified analytics combining data warehousing and big data
   - **BigQuery**: For serverless analytics with variable workloads

2. **Optimize for performance**:
   - Use appropriate node types and cluster sizes
   - Implement workload management queues
   - Monitor query performance and optimize accordingly

3. **Implement proper security**:
   - Enable encryption at rest and in transit
   - Use VPC/subnet isolation
   - Implement fine-grained access controls

4. **Plan for scaling**:
   - Use auto-scaling where available
   - Monitor resource utilization
   - Plan for peak workloads

5. **Optimize costs**:
   - Use serverless options for variable workloads
   - Implement auto-pause for development environments
   - Monitor and optimize query performance

6. **Data governance**:
   - Implement data classification and tagging
   - Use data sharing for controlled access
   - Monitor data lineage and usage

## Examples

See the [data warehouse example](../examples/datawarehouse-example.ts) for a complete implementation demonstrating all features across AWS Redshift, Azure Synapse Analytics, and GCP BigQuery.
