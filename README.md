# Multi-Cloud CDK Library

A comprehensive TypeScript library built on top of Terraform CDK that provides a unified interface for deploying cloud resources across AWS, Azure, and Google Cloud Platform (GCP). This library abstracts the differences between cloud providers, allowing you to write infrastructure code once and deploy it anywhere.

## Features

- **🌐 Multi-Cloud Support**: Deploy to AWS, Azure, and GCP using the same API
- **💻 Compute Abstraction**: Unified interface for EC2, Azure VMs, and GCP Compute Engine
- **🔗 Networking**: VPC/Virtual Network abstraction across all providers
- **🌍 DNS Management**: Route 53, Azure DNS, and Cloud DNS with unified configuration
- **🗄️ Database Management**: RDS, Azure SQL Database, and Cloud SQL with unified configuration
- **🚀 CDN Management**: CloudFront, Azure CDN, and Cloud CDN with unified configuration
- **🔄 Workflow Orchestration**: Step Functions, Logic Apps, and Workflows with unified configuration
- **📬 Message Queues**: SQS, Queue Storage, and Cloud Pub/Sub with unified configuration
- **⚖️ Load Balancers**: ALB, Azure Load Balancer, and Cloud Load Balancing with unified configuration
- **💾 Object Storage**: S3, Blob Storage, and Cloud Storage with unified API
- **📦 Block Storage**: EBS, Managed Disks, and Persistent Disks abstraction
- **📁 File Storage**: EFS, Azure Files, and Cloud Filestore support
- **⚡ Serverless Functions**: Lambda, Azure Functions, and Cloud Functions
- **🐳 Container Services**: ECS, AKS, and GKE orchestration
- **📏 Standard Instance Sizes**: Use small/medium/large sizes that map to appropriate instance types per provider
- **🖥️ Operating System Abstraction**: Specify OS types (Ubuntu, CentOS, Windows) and get the right images automatically
- **🔒 Security & Compliance**: Built-in encryption, access controls, and best practices
- **🔐 Key Management**: KMS, Key Vault, and Cloud KMS with unified encryption and secrets management
- **📝 TypeScript Support**: Full type safety and IntelliSense support
- **🏗️ Terraform CDK**: Built on proven Terraform infrastructure with CDK developer experience

## Installation

```bash
npm install
```

## Quick Start

```typescript
import {
  ComputeInstance,
  Vpc,
  ObjectStorage,
  DnsZone,
  Database,
  Security,
  CloudProvider,
  StandardInstanceSize,
  OperatingSystem,
  StorageAccessTier,
  DnsZoneType,
  DnsRecordType,
  DatabaseEngine,
  DatabaseInstanceClass,
  SecurityType,
  KeyType,
  KeyUsage,
  KeyAlgorithm,
  SecretType
} from "./src";

// 1. Create a VPC/Virtual Network
const vpc = new Vpc(this, "main-vpc", {
  provider: CloudProvider.AWS,
  region: "us-east-1",
  cidrBlock: "10.0.0.0/16",
  subnets: [
    {
      name: "public-subnet",
      cidrBlock: "10.0.1.0/24",
      isPublic: true
    },
    {
      name: "private-subnet",
      cidrBlock: "10.0.2.0/24",
      isPublic: false
    }
  ],
  internetGateway: { enabled: true },
  natGateway: { enabled: true }
});

// 2. Create DNS Zone
const dns = new DnsZone(this, "main-dns", {
  provider: CloudProvider.AWS,
  region: "us-east-1",
  domainName: "example.com",
  zoneType: DnsZoneType.PUBLIC,
  records: [
    {
      name: "www",
      type: DnsRecordType.A,
      values: ["1.2.3.4"],
      ttl: 300
    },
    {
      name: "api",
      type: DnsRecordType.CNAME,
      values: ["api.example.com"],
      ttl: 300
    }
  ]
});

// 3. Create Object Storage
const storage = new ObjectStorage(this, "app-storage", {
  provider: CloudProvider.AWS,
  region: "us-east-1",
  bucketName: "my-app-data-bucket",
  accessTier: StorageAccessTier.HOT,
  versioning: { enabled: true },
  encryption: { type: "aes256" }
});

// 4. Create Database
const database = new Database(this, "app-database", {
  provider: CloudProvider.AWS,
  region: "us-east-1",
  instanceName: "app-postgres",
  engine: DatabaseEngine.POSTGRES,
  instanceClass: DatabaseInstanceClass.MEDIUM,
  allocatedStorageGb: 100,
  masterUsername: "dbadmin",
  databaseName: "appdb",
  multiAz: true,
  backup: { retentionPeriod: 30 },
  encryption: { enabled: true }
});

// 5. Create Key Management
const keyManagement = new Security(this, "app-security", {
  provider: CloudProvider.AWS,
  region: "us-east-1",
  name: "app-security",
  securityType: SecurityType.IAM_USER,
  keyManagement: {
    enabled: true,
    keys: [
      {
        name: "app-encryption-key",
        keyType: KeyType.SYMMETRIC,
        keyUsage: [KeyUsage.ENCRYPT_DECRYPT],
        algorithm: KeyAlgorithm.AES_256
      }
    ],
    secrets: [
      {
        name: "database-password",
        secretType: SecretType.DATABASE_CREDENTIALS
      }
    ]
  }
});

// 6. Create Compute Instance
const instance = new ComputeInstance(this, "web-server", {
  provider: CloudProvider.AWS,
  region: "us-east-1",
  instanceType: StandardInstanceSize.MEDIUM,
  operatingSystem: OperatingSystem.UBUNTU,
  network: {
    subnetId: vpc.getSubnetId("private-subnet"),
    assignPublicIp: false
  },
  auth: {
    sshKeyName: "my-key-pair"
  },
  userData: `#!/bin/bash
    apt-get update && apt-get install -y nginx
    systemctl start nginx && systemctl enable nginx
  `
});

// The same configuration works across AWS, Azure, and GCP!
// Just change the provider and region:
// provider: CloudProvider.AZURE, region: "East US"
// provider: CloudProvider.GCP, region: "us-central1"
```

## Core Concepts

### 🌐 Cloud Providers

The library supports three major cloud providers:

- `CloudProvider.AWS` - Amazon Web Services
- `CloudProvider.AZURE` - Microsoft Azure
- `CloudProvider.GCP` - Google Cloud Platform

### 📏 Standard Instance Sizes

Instead of remembering provider-specific instance types, use standard sizes:

- `StandardInstanceSize.SMALL` - 1 vCPU, 1-2 GB RAM
- `StandardInstanceSize.MEDIUM` - 2 vCPU, 4-8 GB RAM
- `StandardInstanceSize.LARGE` - 4+ vCPU, 16+ GB RAM

These automatically map to:
- **AWS**: t3.micro, t3.medium, t3.large
- **Azure**: Standard_B1s, Standard_B2s, Standard_B4ms
- **GCP**: e2-micro, e2-medium, e2-standard-4

### 🖥️ Operating Systems

Specify operating systems using enums:

- `OperatingSystem.UBUNTU`
- `OperatingSystem.AMAZON_LINUX`
- `OperatingSystem.CENTOS`
- `OperatingSystem.WINDOWS_SERVER`
- `OperatingSystem.DEBIAN`

The library automatically selects the appropriate image for each provider and region.

### 🏗️ Services Supported

#### Networking
- **VPC/Virtual Networks**: Unified interface for AWS VPC, Azure Virtual Networks, and GCP VPC
- **Subnets**: Public and private subnet management
- **Internet/NAT Gateways**: Automatic routing and connectivity
- **Security Groups**: Firewall rule management

#### DNS
- **DNS Zones**: Route 53, Azure DNS, and Cloud DNS with unified configuration
- **DNS Records**: A, AAAA, CNAME, MX, TXT, SRV, CAA record types
- **Advanced Routing**: Weighted, latency-based, geolocation, and failover routing
- **Health Checks**: HTTP/HTTPS health monitoring with automatic failover
- **DNSSEC**: Domain Name System Security Extensions support
- **Private Zones**: Internal DNS resolution for VPC resources

#### Databases
- **Relational Databases**: RDS, Azure SQL Database, and Cloud SQL with unified configuration
- **Multiple Engines**: PostgreSQL, MySQL, SQL Server, Oracle, and MariaDB support
- **High Availability**: Multi-AZ deployments and read replicas
- **Backup & Recovery**: Automated backups, point-in-time recovery, and snapshots
- **Security**: Encryption at rest and in transit, VPC isolation, and parameter groups
- **Monitoring**: Performance Insights, enhanced monitoring, and CloudWatch integration

#### CDN & Content Delivery
- **Global CDN**: CloudFront, Azure CDN, and Cloud CDN with unified configuration
- **Origin Support**: S3/Blob/Cloud Storage, custom origins, and load balancers
- **Cache Behaviors**: Path-based routing, TTL settings, and compression
- **Security**: SSL/TLS certificates, WAF integration, and geo-restrictions
- **Performance**: HTTP/2, IPv6, and edge locations worldwide
- **Monitoring**: Real-time metrics, logs, and cache hit ratios

#### Workflow Orchestration
- **State Machines**: Step Functions, Logic Apps, and Workflows with unified configuration
- **Multiple Formats**: Amazon States Language (ASL), Logic App JSON, and Workflows YAML
- **Execution Types**: Standard, Express, and synchronous workflows
- **Error Handling**: Retry policies, catch blocks, and dead letter queues
- **Scheduling**: Cron expressions, rate expressions, and event triggers
- **Monitoring**: Execution history, metrics, and distributed tracing

#### Message Queues
- **Queue Types**: SQS, Azure Queue Storage, and Cloud Pub/Sub with unified configuration
- **Message Patterns**: Standard queues, FIFO queues, topics, and subscriptions
- **Delivery Guarantees**: At-least-once, exactly-once, and ordered delivery
- **Dead Letter Queues**: Automatic retry and failure handling
- **Security**: Encryption at rest and in transit, access policies, and IAM integration
- **Monitoring**: Queue metrics, message tracking, and CloudWatch/Azure Monitor integration

#### Load Balancers
- **Load Balancer Types**: ALB, Azure Load Balancer, and Cloud Load Balancing with unified configuration
- **Traffic Distribution**: Layer 4 and Layer 7 load balancing with health checks
- **SSL/TLS Termination**: Certificate management and SSL policies
- **Advanced Routing**: Path-based, host-based, and weighted routing rules
- **Auto Scaling**: Integration with auto-scaling groups and instance groups
- **Monitoring**: Real-time metrics, access logs, and performance monitoring

#### Storage
- **Object Storage**: S3, Blob Storage, Cloud Storage with lifecycle policies
- **Block Storage**: EBS, Managed Disks, Persistent Disks with encryption
- **File Storage**: EFS, Azure Files, Cloud Filestore with access points

#### Compute
- **Virtual Machines**: EC2, Azure VMs, Compute Engine with auto-scaling
- **Container Services**: ECS, AKS, GKE with load balancing
- **Serverless Functions**: Lambda, Azure Functions, Cloud Functions

#### Security & Key Management
- **Identity & Access Management**: AWS IAM, Azure Active Directory, GCP Cloud IAM with unified configuration
- **Key Management**: AWS KMS, Azure Key Vault, GCP Cloud KMS for encryption keys and secrets
- **Certificate Management**: AWS ACM, Azure Key Vault, GCP Certificate Manager for SSL/TLS certificates
- **Secrets Management**: AWS Secrets Manager, Azure Key Vault, GCP Secret Manager for secure storage
- **Access Control**: Role-based access control (RBAC), policies, and fine-grained permissions
- **Compliance**: FIPS 140-2, SOC 2, ISO 27001, PCI DSS, HIPAA, and GDPR support

#### Advanced Features
- **Auto-scaling**: Horizontal and vertical scaling policies
- **Load Balancing**: Application and network load balancers
- **Monitoring**: CloudWatch, Azure Monitor, Cloud Monitoring integration
- **Security**: Encryption at rest and in transit, IAM integration

## Configuration Options

### Network Configuration

```typescript
network: {
  vpcId: "vpc-12345",           // VPC/Virtual Network ID
  subnetId: "subnet-67890",     // Subnet ID
  securityGroupIds: ["sg-abc"], // Security Group IDs
  assignPublicIp: true          // Whether to assign public IP
}
```

### Storage Configuration

```typescript
storage: {
  rootDiskSizeGb: 50,          // Root disk size
  rootDiskType: "ssd",         // Disk type (standard/ssd/premium)
  dataDisks: [                 // Additional data disks
    {
      sizeGb: 100,
      type: "ssd",
      mountPoint: "/data"
    }
  ]
}
```

### Authentication Configuration

```typescript
auth: {
  sshKeyName: "my-key",                    // SSH key name (AWS)
  sshPublicKey: "ssh-rsa AAAAB3NzaC1...", // SSH public key content
  username: "admin",                       // Username for the instance
  password: "SecurePassword123!"          // Password (Windows only)
}
```

## Advanced Usage

### Custom Instance Types

You can also specify provider-specific instance types:

```typescript
const customInstance = new ComputeInstance(this, "custom", {
  provider: CloudProvider.AWS,
  instanceType: "c5.xlarge",  // AWS-specific instance type
  // ... other config
});
```

### Multi-Region Deployment

```typescript
const regions = ["us-east-1", "us-west-2", "eu-west-1"];

regions.forEach((region, index) => {
  new ComputeInstance(this, `instance-${index}`, {
    provider: CloudProvider.AWS,
    region: region,
    instanceType: StandardInstanceSize.SMALL,
    operatingSystem: OperatingSystem.UBUNTU
  });
});
```

### Environment-Specific Configurations

```typescript
const envConfig = {
  development: { size: StandardInstanceSize.SMALL, monitoring: false },
  production: { size: StandardInstanceSize.LARGE, monitoring: true }
};

Object.entries(envConfig).forEach(([env, config]) => {
  new ComputeInstance(this, `${env}-instance`, {
    provider: CloudProvider.AWS,
    region: "us-east-1",
    instanceType: config.size,
    monitoring: config.monitoring,
    tags: { Environment: env }
  });
});
```

### Secrets Management Services

Enhanced secrets management with dedicated support for AWS Secrets Manager, Azure Key Vault Secrets, and GCP Secret Manager:

#### Advanced Secrets Management Features

- **Secret Stores**: Organize and isolate secrets by environment or application
- **Secret Templates**: Standardize secret formats with validation rules
- **Automatic Rotation**: Configurable rotation schedules with failure handling
- **Cross-Region Replication**: Global availability and disaster recovery
- **Compliance Monitoring**: SOC 2, PCI DSS, HIPAA compliance tracking
- **Fine-Grained Access Control**: Time-based and condition-based policies
- **Backup and Recovery**: Automated backups with cross-region storage
- **Audit Logging**: Comprehensive access and operation logging

```typescript
import {
  Security,
  CloudProvider,
  SecretStoreType,
  SecretTemplateType,
  SecretBackupFrequency,
  SecretComplianceStandard
} from "@raysamcdklib/multi-cloud-cdk";

const secretsManagement = new Security(this, "secrets-management", {
  provider: CloudProvider.AWS,
  region: "us-east-1",
  name: "my-secrets-service",
  secretsManagement: {
    enabled: true,
    secretStores: [
      {
        name: "production-secrets",
        description: "Production environment secrets",
        storeType: SecretStoreType.AWS_SECRETS_MANAGER,
        encryptionConfig: {
          enabled: true,
          keyId: "alias/aws/secretsmanager"
        },
        backupEnabled: true
      }
    ],
    secretTemplates: [
      {
        name: "database-credentials-template",
        templateType: SecretTemplateType.DATABASE_CREDENTIALS,
        schema: {
          type: "object",
          properties: {
            username: { type: "string" },
            password: { type: "string" },
            host: { type: "string" },
            port: { type: "number" }
          },
          required: ["username", "password", "host"]
        },
        validation: [
          {
            name: "password-complexity",
            type: "complexity",
            configuration: {
              minLength: 12,
              requireUppercase: true,
              requireNumbers: true,
              requireSpecialChars: true
            }
          }
        ]
      }
    ],
    rotationConfig: {
      enabled: true,
      defaultIntervalDays: 90,
      rotationWindow: {
        startTime: "02:00",
        durationHours: 4,
        timeZone: "UTC",
        daysOfWeek: [0, 6] // Sunday and Saturday
      },
      failureHandling: {
        retryAttempts: 3,
        retryDelayMinutes: 30,
        rollbackOnFailure: true,
        notifyOnFailure: true
      }
    },
    backupConfig: {
      enabled: true,
      frequency: SecretBackupFrequency.DAILY,
      retentionDays: 90,
      crossRegionBackup: true,
      encryptionEnabled: true
    },
    complianceConfig: {
      standards: [
        SecretComplianceStandard.SOC_2,
        SecretComplianceStandard.PCI_DSS,
        SecretComplianceStandard.HIPAA
      ],
      auditLogging: true,
      monitoring: true,
      reporting: true
    }
  }
});

// Create secret from template
const dbSecret = secretsManagement.createSecretFromTemplate(
  "database-credentials-template",
  "prod-db-credentials",
  {
    username: "app_user",
    password: "SecureP@ssw0rd123!",
    host: "prod-db.example.com",
    port: 5432
  }
);

// Advanced operations
const versions = await secretsManagement.getSecretVersions("prod-db-credentials");
secretsManagement.rotateSecret("prod-db-credentials");
const compliance = await secretsManagement.getSecretComplianceStatus("prod-db-credentials");
const backupId = await secretsManagement.backupSecret("prod-db-credentials");
secretsManagement.replicateSecret("prod-db-credentials", ["us-west-2", "eu-west-1"]);
```

### Monitoring and Logging Services

Comprehensive monitoring and logging with unified support for AWS CloudWatch, Azure Monitor, and GCP Cloud Monitoring + Cloud Logging:

#### Advanced Monitoring Features

- **Custom Metrics**: Application and infrastructure metrics with dimensions
- **Metric Alarms**: Configurable thresholds with multiple notification channels
- **Log Aggregation**: Centralized logging with advanced querying capabilities
- **Interactive Dashboards**: Customizable widgets and real-time visualizations
- **Alerting Rules**: Complex conditions with escalation and suppression
- **Monitoring Targets**: Infrastructure and application monitoring automation
- **Data Export**: Automated export and archival of monitoring data
- **Cross-Provider Analytics**: Unified monitoring across cloud providers

```typescript
import {
  Monitoring,
  CloudProvider,
  MetricUnit,
  MetricType,
  ComparisonOperator,
  AlertSeverity,
  AlertChannelType,
  DashboardType,
  WidgetType
} from "@raysamcdklib/multi-cloud-cdk";

const monitoring = new Monitoring(this, "production-monitoring", {
  provider: CloudProvider.AWS,
  region: "us-east-1",
  name: "production-monitoring",
  description: "Production environment monitoring",
  metrics: {
    enabled: true,
    collectionInterval: 60,
    highResolution: true,
    customMetrics: [
      {
        name: "ApplicationRequests",
        namespace: "MyApp/Production",
        description: "Number of application requests per minute",
        unit: MetricUnit.COUNT,
        type: MetricType.COUNTER,
        dimensions: [
          { name: "Environment", value: "production" },
          { name: "Service", value: "web-api" }
        ]
      }
    ],
    alarms: [
      {
        name: "HighResponseTime",
        description: "Alert when response time exceeds 500ms",
        metricName: "ResponseTime",
        namespace: "MyApp/Production",
        comparisonOperator: ComparisonOperator.GREATER_THAN,
        threshold: 500,
        evaluationPeriods: 2,
        period: 300,
        enabled: true,
        actions: [
          {
            type: "sns",
            target: "arn:aws:sns:us-east-1:123456789012:alerts"
          }
        ]
      }
    ]
  },
  logging: {
    enabled: true,
    logGroups: [
      {
        name: "/aws/lambda/my-function",
        description: "Lambda function logs",
        retentionInDays: 30,
        kmsKeyId: "arn:aws:kms:us-east-1:123456789012:key/12345678-1234-1234-1234-123456789012"
      }
    ]
  },
  alerting: {
    enabled: true,
    rules: [
      {
        name: "CriticalErrorRate",
        description: "Alert on critical error rate",
        severity: AlertSeverity.CRITICAL,
        enabled: true
      }
    ],
    channels: [
      {
        name: "slack-alerts",
        type: AlertChannelType.SLACK,
        configuration: {
          webhook: "https://hooks.slack.com/services/...",
          channel: "#alerts"
        },
        enabled: true
      }
    ]
  },
  dashboards: [
    {
      name: "Production Overview",
      description: "Production environment monitoring dashboard",
      type: DashboardType.STANDARD,
      widgets: [
        {
          name: "Request Volume",
          type: WidgetType.LINE_CHART,
          position: { x: 0, y: 0 },
          size: { width: 6, height: 4 },
          configuration: {
            metrics: [
              ["MyApp/Production", "ApplicationRequests", "Environment", "production"]
            ],
            period: 300,
            title: "Request Volume"
          }
        }
      ],
      refreshInterval: 300
    }
  ],
  targets: [
    {
      name: "web-application",
      type: "application",
      resourceId: "arn:aws:elasticloadbalancing:us-east-1:123456789012:loadbalancer/app/my-alb/50dc6c495c0c9188",
      metrics: ["RequestCount", "TargetResponseTime"],
      logs: ["/aws/applicationelb/my-alb"],
      enabled: true
    }
  ]
});

// Advanced operations
await monitoring.putMetricData("MyApp/Production", [
  {
    MetricName: "ApplicationRequests",
    Value: 150,
    Unit: "Count",
    Timestamp: new Date()
  }
]);

const stats = await monitoring.getMetricStatistics(
  "ApplicationRequests",
  "MyApp/Production",
  new Date(Date.now() - 3600000),
  new Date()
);

const logResults = await monitoring.queryLogs(
  "/aws/lambda/my-function",
  "fields @timestamp, @message | filter @message like /ERROR/ | sort @timestamp desc",
  new Date(Date.now() - 3600000),
  new Date()
);

const dashboard = monitoring.createDashboard({
  name: "Runtime Dashboard",
  type: DashboardType.CUSTOM,
  widgets: [
    {
      name: "Live Metrics",
      type: WidgetType.METRIC_EXPLORER,
      position: { x: 0, y: 0 },
      size: { width: 12, height: 8 },
      configuration: {
        metrics: ["MyApp/Production.ApplicationRequests"]
      }
    }
  ]
});
```

## Examples

See the `examples/` directory for complete usage examples:

- `basic-usage.ts` - Simple instances across all providers
- `advanced-usage.ts` - Multi-region, HA, and environment-specific deployments
- `key-management-example.ts` - Comprehensive key management across AWS, Azure, and GCP
- `secrets-management-example.ts` - Advanced secrets management with templates, rotation, and compliance
- `monitoring-example.ts` - Comprehensive monitoring and logging with dashboards, alerts, and analytics
- `cache-example.ts` - High-performance caching with Redis and Memcached across all providers
- `datawarehouse-example.ts` - Enterprise data warehousing with Redshift, Synapse Analytics, and BigQuery
- `block-storage-example.ts` - High-performance block storage with EBS, Azure Managed Disks, and Persistent Disks
- `archive-storage-example.ts` - Long-term archive storage with Glacier, Azure Archive, and Cloud Storage Archive

### Cache Services

High-performance caching with unified support for AWS ElastiCache, Azure Cache for Redis, and GCP Memorystore:

#### Advanced Caching Features

- **Multiple Engines**: Redis and Memcached support across all providers
- **High Availability**: Multi-AZ deployment with automatic failover
- **Clustering and Sharding**: Horizontal scaling with Redis cluster mode
- **Encryption**: At rest and in transit with customer-managed keys
- **Authentication**: Fine-grained access control with users and groups
- **Backup and Snapshots**: Automated backups with point-in-time recovery
- **Monitoring**: Comprehensive metrics and slow query analysis
- **Global Replication**: Cross-region data replication (AWS Global Datastore)

```typescript
import {
  Cache,
  CloudProvider,
  CacheEngine,
  CacheNodeType
} from "@raysamcdklib/multi-cloud-cdk";

const redisCache = new Cache(this, "production-redis", {
  provider: CloudProvider.AWS,
  region: "us-east-1",
  name: "production-redis",
  clusterName: "app-redis-cluster",
  description: "Production Redis cache with clustering",
  engine: CacheEngine.REDIS,
  engineVersion: "6.2",
  nodeType: CacheNodeType.R5_LARGE,
  numCacheNodes: 6,
  port: 6379,
  replication: {
    replicationGroupId: "production-redis-rg",
    description: "Production Redis replication group",
    numCacheClusters: 6,
    automaticFailoverEnabled: true,
    multiAzEnabled: true
  },
  clustering: {
    clusterModeEnabled: true,
    numShards: 3,
    replicasPerShard: 2
  },
  encryption: {
    atRestEnabled: true,
    inTransitEnabled: true,
    kmsKeyId: "arn:aws:kms:us-east-1:123456789012:key/12345678-1234-1234-1234-123456789012"
  },
  authentication: {
    enabled: true,
    users: [
      {
        userId: "app-user",
        userName: "application-user",
        engine: "redis",
        accessString: "on ~* +@all -flushall -flushdb"
      }
    ]
  },
  backup: {
    retentionPeriod: 7,
    automaticBackupEnabled: true,
    pointInTimeRecoveryEnabled: true
  },
  monitoring: {
    enabled: true,
    cloudWatchMetricsEnabled: true,
    slowLogEnabled: true
  }
});

// Advanced cache operations
await redisCache.createSnapshot("production-backup-001");
await redisCache.scaleCluster(8);

const metrics = await redisCache.getCacheMetrics();
console.log(`Cache hit ratio: ${metrics.cacheHits}/${metrics.cacheHits + metrics.cacheMisses}`);

// Create Memcached cluster for session storage
const memcachedCache = new Cache(this, "session-memcached", {
  provider: CloudProvider.AWS,
  region: "us-east-1",
  name: "session-memcached",
  clusterName: "session-cache",
  engine: CacheEngine.MEMCACHED,
  engineVersion: "1.6",
  nodeType: CacheNodeType.M5_LARGE,
  numCacheNodes: 3,
  port: 11211
});
```

### Data Warehouse Services

Enterprise-scale data warehousing with unified support for AWS Redshift, Azure Synapse Analytics, and GCP BigQuery:

#### Advanced Data Warehousing Features

- **Multiple Warehouse Types**: Redshift (provisioned/serverless), Synapse Analytics (SQL/Spark pools), BigQuery (standard/Omni)
- **Auto-Scaling**: Dynamic scaling based on workload demands
- **Workload Management**: Query queues, resource allocation, and performance optimization
- **Machine Learning**: Integrated ML capabilities with native SQL support
- **Data Sharing**: Cross-cluster, cross-account, and cross-cloud data sharing
- **Advanced Security**: Encryption, VPC isolation, and fine-grained access controls
- **Performance Optimization**: Concurrency scaling, query acceleration, and caching
- **Multi-Cloud Analytics**: BigQuery Omni for cross-cloud data analysis

```typescript
import {
  DataWarehouse,
  CloudProvider,
  DataWarehouseType,
  DataWarehouseNodeType,
  QueryMonitoringRule,
  QueryMonitoringAction,
  MlModel,
  MlModelType
} from "@raysamcdklib/multi-cloud-cdk";

// AWS Redshift with advanced features
const redshiftCluster = new DataWarehouse(this, "production-redshift", {
  provider: CloudProvider.AWS,
  region: "us-east-1",
  name: "production-redshift",
  clusterName: "enterprise-analytics",
  warehouseType: DataWarehouseType.REDSHIFT,
  nodeType: DataWarehouseNodeType.RA3_XLPLUS,
  numberOfNodes: 6,
  databaseName: "analytics",
  masterUsername: "admin",
  masterPassword: "SecurePassword123!",
  parameterGroup: {
    family: "redshift-1.0",
    description: "Enterprise Redshift parameters",
    parameters: [
      { name: "enable_user_activity_logging", value: "true", applyType: "static" },
      { name: "max_concurrency_scaling_clusters", value: "10", applyType: "dynamic" }
    ]
  },
  subnetGroup: {
    name: "redshift-enterprise-subnets",
    description: "Enterprise subnet group",
    subnetIds: ["subnet-12345678", "subnet-87654321", "subnet-abcdef12"]
  },
  encryption: {
    enabled: true,
    kmsKeyId: "arn:aws:kms:us-east-1:123456789012:key/12345678-1234-1234-1234-123456789012",
    type: "customer-managed"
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
        }
      ]
    },
    concurrencyScaling: {
      maxConcurrencyScalingClusters: 10
    }
  },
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
  monitoring: {
    enabled: true,
    cloudWatchMetricsEnabled: true,
    performanceMonitoringEnabled: true,
    queryMonitoringRules: [
      {
        ruleName: "long-running-queries",
        predicate: "query_execution_time > 300000",
        action: QueryMonitoringAction.LOG
      }
    ]
  },
  enhancedVpcRouting: true,
  aquaConfigurationStatus: "enabled"
});

// Azure Synapse Analytics with multiple pools
const synapseSqlPool = new DataWarehouse(this, "synapse-sql-pool", {
  provider: CloudProvider.AZURE,
  region: "East US",
  name: "synapse-sql-pool",
  clusterName: "enterprise-synapse",
  warehouseType: DataWarehouseType.SYNAPSE_SQL_POOL,
  nodeType: DataWarehouseNodeType.DW2000C,
  databaseName: "analytics_dw",
  masterUsername: "sqladmin",
  masterPassword: "SecurePassword123!",
  scaling: {
    autoScalingEnabled: true,
    minCapacity: 100, // DWU
    maxCapacity: 3000, // DWU
    targetUtilization: 80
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
        }
      ]
    }
  },
  encryption: {
    enabled: true,
    kmsKeyId: "https://vault.azure.net/keys/synapse-key/version",
    type: "customer-managed"
  }
});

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

// GCP BigQuery with advanced analytics
const bigQueryDataset = new DataWarehouse(this, "production-bigquery", {
  provider: CloudProvider.GCP,
  region: "us-central1",
  name: "production-bigquery",
  clusterName: "enterprise-analytics",
  warehouseType: DataWarehouseType.BIGQUERY,
  nodeType: DataWarehouseNodeType.SLOTS_2000,
  databaseName: "analytics_dataset",
  scaling: {
    autoScalingEnabled: true,
    minCapacity: 500, // slots
    maxCapacity: 5000, // slots
    targetUtilization: 80
  },
  encryption: {
    enabled: true,
    kmsKeyId: "projects/my-project/locations/us-central1/keyRings/bigquery-ring/cryptoKeys/bigquery-key",
    type: "customer-managed"
  },
  machineLearning: {
    autoMlEnabled: true,
    models: [
      {
        modelName: "customer_lifetime_value",
        modelType: MlModelType.REGRESSION,
        trainingData: "customer_transactions",
        targetColumn: "lifetime_value"
      }
    ]
  },
  dataSharing: {
    producerShares: [
      {
        shareName: "public-analytics-data",
        producerArn: "projects/my-project/datasets/enterprise_analytics"
      }
    ]
  }
});

// Advanced data warehouse operations
await redshiftCluster.createSnapshot("production-backup-001");
await redshiftCluster.resizeCluster(DataWarehouseNodeType.RA3_4XLARGE, 8);

const queryResult = await redshiftCluster.executeQuery("SELECT COUNT(*) FROM sales WHERE date >= '2023-01-01'");
console.log(`Query result: ${queryResult.resultRows} rows in ${queryResult.executionTime}ms`);

const metrics = await redshiftCluster.getClusterMetrics();
console.log(`Cluster performance: CPU=${metrics.cpuUtilization}%, Connections=${metrics.databaseConnections}`);

// Create ML model
await redshiftCluster.createMlModel({
  modelName: "customer-segmentation",
  modelType: MlModelType.CLUSTERING,
  trainingData: "customer_features"
});

// AWS Redshift Serverless
const redshiftServerless = new DataWarehouse(this, "redshift-serverless", {
  provider: CloudProvider.AWS,
  region: "us-east-1",
  name: "redshift-serverless",
  clusterName: "serverless-analytics",
  warehouseType: DataWarehouseType.REDSHIFT_SERVERLESS,
  scaling: {
    autoScalingEnabled: true,
    minCapacity: 8, // RPUs
    maxCapacity: 512, // RPUs
    targetUtilization: 70
  }
});

// GCP BigQuery Omni for multi-cloud analytics
const bigQueryOmni = new DataWarehouse(this, "bigquery-omni", {
  provider: CloudProvider.GCP,
  region: "us-central1",
  name: "bigquery-omni",
  clusterName: "multi-cloud-analytics",
  warehouseType: DataWarehouseType.BIGQUERY_OMNI,
  nodeType: DataWarehouseNodeType.SLOTS_1000,
  databaseName: "multi_cloud_dataset"
});
```

### Block Storage Services

High-performance block storage with unified support for AWS EBS, Azure Managed Disks, and GCP Persistent Disks:

#### Advanced Block Storage Features

- **Multiple Storage Types**: SSD, HDD, NVMe, and Ultra-performance options across all providers
- **Performance Optimization**: Configurable IOPS and throughput for demanding workloads
- **Encryption**: At rest and in transit with customer-managed keys
- **Snapshot Management**: Automated scheduling with flexible retention policies
- **Multi-Attach Support**: Shared storage for cluster and high-availability scenarios
- **Volume Operations**: Online resizing, type modification, and performance tuning
- **Performance Monitoring**: Real-time metrics and synthetic performance testing
- **Cross-Provider Consistency**: Unified API with provider-specific optimizations

```typescript
import {
  BlockStorage,
  CloudProvider,
  BlockStorageType,
  VolumeAttachmentConfig
} from "@raysamcdklib/multi-cloud-cdk";

// AWS EBS with high-performance configuration
const awsEbsVolume = new BlockStorage(this, "production-ebs", {
  provider: CloudProvider.AWS,
  region: "us-east-1",
  name: "production-ebs",
  volumeName: "app-data-volume",
  volumeType: BlockStorageType.GP3,
  sizeGb: 1000,
  iops: 8000,
  throughput: 500,
  availabilityZone: "us-east-1a",
  encryption: {
    enabled: true,
    kmsKeyId: "arn:aws:kms:us-east-1:123456789012:key/12345678-1234-1234-1234-123456789012"
  },
  snapshot: {
    autoSnapshot: true,
    snapshotSchedule: {
      frequency: "daily",
      hour: 2,
      retentionCount: 7
    },
    retentionDays: 30
  },
  deleteOnTermination: false
});

// Azure Ultra SSD with maximum performance
const azureUltraSsd = new BlockStorage(this, "ultra-performance", {
  provider: CloudProvider.AZURE,
  region: "East US",
  name: "ultra-performance",
  volumeName: "ultra-high-performance",
  volumeType: BlockStorageType.ULTRASSD_LRS,
  sizeGb: 4096,
  iops: 160000,
  throughput: 2000,
  availabilityZone: "1",
  encryption: {
    enabled: true,
    kmsKeyId: "https://vault.azure.net/keys/ultra-disk-key/version"
  },
  multiAttach: true, // Shared disk capability
  deleteOnTermination: false
});

// GCP Extreme Persistent Disk
const gcpExtremeDisk = new BlockStorage(this, "extreme-disk", {
  provider: CloudProvider.GCP,
  region: "us-central1",
  name: "extreme-disk",
  volumeName: "extreme-performance-disk",
  volumeType: BlockStorageType.PD_EXTREME,
  sizeGb: 2000,
  iops: 100000,
  availabilityZone: "us-central1-a",
  encryption: {
    enabled: true,
    kmsKeyId: "projects/my-project/locations/us-central1/keyRings/disk-ring/cryptoKeys/extreme-key"
  },
  snapshot: {
    autoSnapshot: true,
    snapshotSchedule: {
      frequency: "daily",
      hour: 3
    },
    retentionDays: 14
  },
  deleteOnTermination: false
});

// Advanced block storage operations
const snapshotId = await awsEbsVolume.createSnapshot("production-backup-001");
await awsEbsVolume.resizeVolume(1500);

const attachmentConfig: VolumeAttachmentConfig = {
  instanceId: "i-1234567890abcdef0",
  deviceName: "/dev/sdf",
  deleteOnTermination: false
};
await awsEbsVolume.attachVolume(attachmentConfig);

const metrics = await awsEbsVolume.getVolumeMetrics();
console.log(`Volume performance: ${metrics.volumeReadOps + metrics.volumeWriteOps} IOPS`);

const performance = await awsEbsVolume.testVolumePerformance();
console.log(`Achieved throughput: ${performance.readThroughput + performance.writeThroughput} MB/s`);

// Modify volume performance
await awsEbsVolume.modifyVolume({
  iops: 10000,
  throughput: 750
});

// Azure Premium SSD with performance tiers
const azurePremiumSsd = new BlockStorage(this, "premium-ssd", {
  provider: CloudProvider.AZURE,
  region: "East US",
  name: "premium-ssd",
  volumeName: "production-premium-disk",
  volumeType: BlockStorageType.PREMIUM_LRS,
  sizeGb: 1024, // P30 tier: 5,000 IOPS, 200 MB/s
  encryption: {
    enabled: true,
    kmsKeyId: "https://vault.azure.net/keys/disk-encryption-key/version"
  },
  snapshot: {
    autoSnapshot: true,
    snapshotSchedule: {
      frequency: "weekly",
      dayOfWeek: 0, // Sunday
      hour: 2
    },
    retentionDays: 90
  }
});

// GCP Balanced Persistent Disk for general workloads
const gcpBalancedDisk = new BlockStorage(this, "balanced-disk", {
  provider: CloudProvider.GCP,
  region: "us-central1",
  name: "balanced-disk",
  volumeName: "production-balanced-disk",
  volumeType: BlockStorageType.PD_BALANCED,
  sizeGb: 1000, // 6,000 IOPS, 280 MB/s
  availabilityZone: "us-central1-a",
  encryption: {
    enabled: true,
    kmsKeyId: "projects/my-project/locations/us-central1/keyRings/disk-ring/cryptoKeys/disk-key"
  },
  multiAttach: false, // Single-writer mode
  deleteOnTermination: false
});
```

### Archive Storage Services

Long-term, cost-effective archive storage with unified support for AWS Glacier, Azure Archive Storage, and GCP Cloud Storage Archive tiers:

#### Advanced Archive Storage Features

- **Multiple Archive Tiers**: Instant, Standard, Deep Archive, Cool, Nearline, Coldline across all providers
- **Cost Optimization**: Intelligent tiering and automated lifecycle management
- **Compliance Features**: Object lock, legal hold, and regulatory compliance support
- **Encryption**: Customer-managed keys with enterprise-grade security
- **Retrieval Management**: Configurable retrieval tiers and policies with cost controls
- **Inventory and Monitoring**: Automated reporting and comprehensive metrics
- **Cross-Region Replication**: Disaster recovery and geographic distribution
- **Notification Systems**: Real-time alerts for archive events and job completion

```typescript
import {
  ArchiveStorage,
  CloudProvider,
  ArchiveStorageType,
  ArchiveStorageClass,
  ArchiveRetrievalTier,
  ArchiveJobType,
  ArchiveNotificationEvent,
  ArchiveEncryptionType,
  ArchiveEncryptionAlgorithm,
  ArchiveLifecycleRuleStatus,
  ArchiveInventoryFrequency,
  ArchiveInventoryFormat
} from "@raysamcdklib/multi-cloud-cdk";

// AWS Glacier with compliance features
const awsGlacierVault = new ArchiveStorage(this, "compliance-vault", {
  provider: CloudProvider.AWS,
  region: "us-east-1",
  name: "compliance-vault",
  containerName: "compliance-deep-archive",
  archiveType: ArchiveStorageType.GLACIER_DEEP_ARCHIVE,
  storageClass: ArchiveStorageClass.DEEP_ARCHIVE,
  description: "Compliance archive for regulatory requirements",

  // Customer-managed encryption
  encryption: {
    enabled: true,
    type: ArchiveEncryptionType.CUSTOMER_MANAGED,
    kmsKeyId: "arn:aws:kms:us-east-1:123456789012:key/compliance-key-id",
    algorithm: ArchiveEncryptionAlgorithm.AWS_KMS
  },

  // Compliance and legal hold
  compliance: {
    objectLock: {
      enabled: true,
      mode: "COMPLIANCE",
      defaultRetention: {
        mode: "COMPLIANCE",
        years: 7
      }
    },
    retention: {
      retentionPeriod: 2555, // 7 years
      retentionMode: "COMPLIANCE"
    }
  },

  // Retrieval policies with cost controls
  retrieval: {
    defaultTier: ArchiveRetrievalTier.STANDARD,
    retrievalPolicy: {
      policyDocument: JSON.stringify({
        rules: [{ strategy: "BytesPerHour", bytesPerHour: 1073741824 }]
      }),
      retrievalByteQuota: 10737418240, // 10GB quota
      freeTierType: "FreeTier"
    }
  },

  // Automated inventory management
  inventory: {
    enabled: true,
    frequency: ArchiveInventoryFrequency.DAILY,
    format: ArchiveInventoryFormat.CSV,
    destination: {
      bucketName: "glacier-inventory-bucket",
      prefix: "vault-inventories/"
    }
  },

  minimumStorageDuration: 180,
  earlyDeletionProtection: true
});

// Azure Archive Storage with lifecycle management
const azureArchiveStorage = new ArchiveStorage(this, "azure-lifecycle", {
  provider: CloudProvider.AZURE,
  region: "East US",
  name: "azure-lifecycle",
  containerName: "lifecycledata001",
  archiveType: ArchiveStorageType.AZURE_HOT,
  description: "Azure storage with automatic lifecycle transitions",

  // Intelligent lifecycle management
  lifecycle: {
    enabled: true,
    rules: [
      {
        id: "azure-archive-lifecycle",
        status: ArchiveLifecycleRuleStatus.ENABLED,
        filter: {
          prefix: "archive/",
          tags: { "archive": "true" }
        },
        transitions: [
          { days: 30, storageClass: ArchiveStorageClass.COOL },
          { days: 90, storageClass: ArchiveStorageClass.ARCHIVE }
        ]
      }
    ]
  },

  // Versioning with automatic cleanup
  versioning: {
    enabled: true,
    versionExpiration: {
      noncurrentVersionExpirationDays: 365,
      noncurrentVersionTransitionDays: 30,
      noncurrentVersionStorageClass: ArchiveStorageClass.ARCHIVE
    }
  },

  // Cost optimization features
  costOptimization: {
    intelligentTiering: true,
    storageClassAnalysis: {
      enabled: true,
      exportDestination: {
        bucketName: "storage-analytics",
        prefix: "lifecycle-analysis/"
      }
    }
  },

  minimumStorageDuration: 180
});

// GCP Cloud Storage Archive with cross-region replication
const gcpArchiveStorage = new ArchiveStorage(this, "gcp-replicated", {
  provider: CloudProvider.GCP,
  region: "us-central1",
  name: "gcp-replicated",
  containerName: "replicated-archive-bucket",
  archiveType: ArchiveStorageType.ARCHIVE,
  storageClass: ArchiveStorageClass.ARCHIVE_GCP,
  description: "GCP Archive with cross-region replication",

  // Customer-managed encryption
  encryption: {
    enabled: true,
    type: ArchiveEncryptionType.CUSTOMER_MANAGED,
    kmsKeyId: "projects/my-project/locations/us-central1/keyRings/archive-ring/cryptoKeys/archive-key"
  },

  // Intelligent tiering (Autoclass)
  costOptimization: {
    intelligentTiering: true, // Autoclass
    requesterPays: false
  },

  // Cross-region disaster recovery
  replication: {
    enabled: true,
    destinationRegion: "us-east1",
    destinationContainer: "archive-backup-bucket",
    crossRegionReplication: true
  },

  // Pub/Sub notifications
  notifications: {
    enabled: true,
    topicArn: "projects/my-project/topics/storage-notifications",
    events: [
      ArchiveNotificationEvent.ARCHIVE_COMPLETED,
      ArchiveNotificationEvent.ARCHIVE_INITIATED
    ]
  },

  minimumStorageDuration: 365
});

// Advanced archive operations
const archiveId = await awsGlacierVault.uploadArchive(
  Buffer.from("Important production data"),
  "Production database backup - 2024-01-15"
);

const retrievalJobId = await awsGlacierVault.initiateRetrievalJob({
  jobType: ArchiveJobType.ARCHIVE_RETRIEVAL,
  archiveId: archiveId,
  tier: ArchiveRetrievalTier.STANDARD,
  description: "Retrieve for disaster recovery"
});

const jobStatus = await awsGlacierVault.getJobStatus(retrievalJobId);
console.log(`Retrieval status: ${jobStatus.statusCode}`);

const inventoryJobId = await awsGlacierVault.initiateInventoryJob();
const archives = await awsGlacierVault.listArchives(undefined, 100);
const metrics = await awsGlacierVault.getStorageMetrics();

console.log(`Archive vault contains ${metrics.numberOfArchives} archives`);
console.log(`Total storage: ${(metrics.sizeInBytes / 1024 / 1024 / 1024).toFixed(2)} GB`);
```

## API Reference

### ComputeInstance

The main class for creating compute instances across cloud providers.

#### Constructor

```typescript
new ComputeInstance(scope: Construct, id: string, config: ComputeInstanceConfig)
```

#### Methods

- `getInstanceId(): string` - Get the instance ID
- `getPublicIp(): string | undefined` - Get public IP address
- `getPrivateIp(): string` - Get private IP address
- `getInstanceOutput(): ComputeInstanceOutput` - Get complete instance information

### Utility Functions

- `getInstanceType(provider, size)` - Get provider-specific instance type
- `getOSImage(provider, os, region)` - Get provider-specific OS image
- `isRegionSupported(provider, region)` - Check if region is supported

## Development

### Building

```bash
npm run build
```

### Testing

```bash
npm test
```

### Synthesizing Terraform

```bash
npm run synth
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## License

This project is licensed under the MPL-2.0 License.

## Roadmap

- [ ] Storage abstraction (S3, Blob Storage, Cloud Storage)
- [ ] Networking abstraction (VPC, Virtual Networks)
- [ ] Database abstraction (RDS, SQL Database, Cloud SQL)
- [ ] Load balancer abstraction
- [ ] Auto-scaling groups
- [ ] Kubernetes cluster abstraction
- [ ] Serverless function abstraction
