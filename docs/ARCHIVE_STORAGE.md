# Archive Storage Services

The Multi-Cloud CDK library provides comprehensive archive storage capabilities across AWS Glacier, Azure Archive Storage, and GCP Cloud Storage Nearline/Coldline/Archive. This unified abstraction allows you to deploy and manage long-term, cost-effective storage consistently across all cloud providers.

## Overview

The archive storage services provide:

- **Unified API** across AWS, Azure, and GCP
- **Multiple archive tiers** (Instant, Standard, Deep Archive, Cool, Nearline, Coldline)
- **Cost optimization** with intelligent tiering and lifecycle management
- **Encryption** at rest with customer-managed keys
- **Compliance features** with object lock and legal hold
- **Retrieval management** with configurable tiers and policies
- **Inventory and monitoring** with automated reporting
- **Cross-region replication** for disaster recovery
- **Notification systems** for archive events

## Supported Services

| Provider | Service | Storage Classes | Description |
|----------|---------|----------------|-------------|
| AWS | Glacier | Instant Retrieval, Flexible Retrieval, Deep Archive | Long-term archive with multiple retrieval options |
| Azure | Blob Storage | Hot, Cool, Archive | Tiered storage with automatic lifecycle management |
| GCP | Cloud Storage | Nearline, Coldline, Archive | Multi-regional archive with immediate access |

## Basic Usage

### AWS Glacier

```typescript
import { ArchiveStorage, CloudProvider, ArchiveStorageType } from "@raysamcdklib/multi-cloud-cdk";

const glacierVault = new ArchiveStorage(this, "production-vault", {
  provider: CloudProvider.AWS,
  region: "us-east-1",
  name: "production-vault",
  containerName: "production-archive-vault",
  archiveType: ArchiveStorageType.GLACIER,
  description: "Production data archive vault"
});
```

### Azure Archive Storage

```typescript
const azureArchive = new ArchiveStorage(this, "azure-archive", {
  provider: CloudProvider.AZURE,
  region: "East US",
  name: "azure-archive",
  containerName: "archivedata001",
  archiveType: ArchiveStorageType.AZURE_ARCHIVE,
  description: "Azure Archive tier for long-term retention"
});
```

### GCP Cloud Storage Archive

```typescript
const gcpArchive = new ArchiveStorage(this, "gcp-archive", {
  provider: CloudProvider.GCP,
  region: "us-central1",
  name: "gcp-archive",
  containerName: "production-archive-bucket",
  archiveType: ArchiveStorageType.ARCHIVE,
  description: "GCP Archive storage for long-term retention"
});
```

## Advanced Configuration

### AWS Glacier with Compliance Features

```typescript
const complianceVault = new ArchiveStorage(this, "compliance-vault", {
  provider: CloudProvider.AWS,
  region: "us-east-1",
  name: "compliance-vault",
  containerName: "compliance-deep-archive",
  archiveType: ArchiveStorageType.GLACIER_DEEP_ARCHIVE,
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
  
  // Retrieval policies
  retrieval: {
    defaultTier: ArchiveRetrievalTier.STANDARD,
    retrievalPolicy: {
      policyDocument: JSON.stringify({
        rules: [
          {
            strategy: "BytesPerHour",
            bytesPerHour: 1073741824 // 1GB per hour
          }
        ]
      }),
      retrievalByteQuota: 10737418240, // 10GB quota
      freeTierType: "FreeTier"
    }
  },
  
  // Notifications
  notifications: {
    enabled: true,
    topicArn: "arn:aws:sns:us-east-1:123456789012:glacier-notifications",
    events: [
      ArchiveNotificationEvent.ARCHIVE_COMPLETED,
      ArchiveNotificationEvent.RETRIEVAL_COMPLETED
    ]
  },
  
  // Inventory management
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
```

### Azure Archive with Lifecycle Management

```typescript
const azureLifecycleArchive = new ArchiveStorage(this, "azure-lifecycle", {
  provider: CloudProvider.AZURE,
  region: "East US",
  name: "azure-lifecycle",
  containerName: "lifecycledata001",
  archiveType: ArchiveStorageType.AZURE_HOT,
  description: "Azure storage with automatic lifecycle transitions",
  
  // Lifecycle management
  lifecycle: {
    enabled: true,
    rules: [
      {
        id: "azure-archive-lifecycle",
        status: ArchiveLifecycleRuleStatus.ENABLED,
        filter: {
          prefix: "archive/",
          tags: {
            "archive": "true"
          }
        },
        transitions: [
          {
            days: 30,
            storageClass: ArchiveStorageClass.COOL
          },
          {
            days: 90,
            storageClass: ArchiveStorageClass.ARCHIVE
          }
        ]
      }
    ]
  },
  
  // Versioning with lifecycle
  versioning: {
    enabled: true,
    versionExpiration: {
      noncurrentVersionExpirationDays: 365,
      noncurrentVersionTransitionDays: 30,
      noncurrentVersionStorageClass: ArchiveStorageClass.ARCHIVE
    }
  },
  
  // Cost optimization
  costOptimization: {
    intelligentTiering: true,
    storageClassAnalysis: {
      enabled: true,
      exportDestination: {
        bucketName: "storage-analytics",
        prefix: "lifecycle-analysis/"
      }
    }
  }
});
```

### GCP Archive with Cross-Region Replication

```typescript
const gcpReplicatedArchive = new ArchiveStorage(this, "gcp-replicated", {
  provider: CloudProvider.GCP,
  region: "us-central1",
  name: "gcp-replicated",
  containerName: "replicated-archive-bucket",
  archiveType: ArchiveStorageType.ARCHIVE,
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
  
  // Cross-region replication
  replication: {
    enabled: true,
    destinationRegion: "us-east1",
    destinationContainer: "archive-backup-bucket",
    crossRegionReplication: true,
    rules: [
      {
        id: "disaster-recovery-replication",
        status: ArchiveLifecycleRuleStatus.ENABLED,
        destination: {
          containerName: "archive-backup-bucket",
          storageClass: ArchiveStorageClass.ARCHIVE_GCP
        }
      }
    ]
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
```

## Storage Classes and Retrieval Times

### AWS Glacier Storage Classes

#### Glacier Instant Retrieval
- **Use case**: Archive data requiring immediate access
- **Retrieval time**: Milliseconds
- **Minimum storage duration**: 90 days
- **Cost**: Higher storage cost, lower retrieval cost

```typescript
const instantRetrieval = new ArchiveStorage(this, "instant-retrieval", {
  provider: CloudProvider.AWS,
  archiveType: ArchiveStorageType.GLACIER_INSTANT_RETRIEVAL,
  containerName: "instant-access-vault"
});
```

#### Glacier Flexible Retrieval
- **Use case**: Archive data with occasional access
- **Retrieval time**: 1-5 minutes (expedited), 3-5 hours (standard), 5-12 hours (bulk)
- **Minimum storage duration**: 90 days
- **Cost**: Balanced storage and retrieval costs

```typescript
const flexibleRetrieval = new ArchiveStorage(this, "flexible-retrieval", {
  provider: CloudProvider.AWS,
  archiveType: ArchiveStorageType.GLACIER_FLEXIBLE_RETRIEVAL,
  containerName: "flexible-access-vault"
});
```

#### Glacier Deep Archive
- **Use case**: Long-term archive and digital preservation
- **Retrieval time**: 12 hours (standard), 48 hours (bulk)
- **Minimum storage duration**: 180 days
- **Cost**: Lowest storage cost, highest retrieval cost

```typescript
const deepArchive = new ArchiveStorage(this, "deep-archive", {
  provider: CloudProvider.AWS,
  archiveType: ArchiveStorageType.GLACIER_DEEP_ARCHIVE,
  containerName: "deep-archive-vault"
});
```

### Azure Blob Storage Tiers

#### Hot Tier
- **Use case**: Frequently accessed data
- **Retrieval time**: Immediate
- **Minimum storage duration**: None
- **Cost**: Higher storage cost, lower access cost

#### Cool Tier
- **Use case**: Infrequently accessed data
- **Retrieval time**: Immediate
- **Minimum storage duration**: 30 days
- **Cost**: Lower storage cost, higher access cost than hot

#### Archive Tier
- **Use case**: Rarely accessed data
- **Retrieval time**: 15 hours (standard rehydration)
- **Minimum storage duration**: 180 days
- **Cost**: Lowest storage cost, highest access cost

```typescript
const azureTiers = new ArchiveStorage(this, "azure-tiers", {
  provider: CloudProvider.AZURE,
  archiveType: ArchiveStorageType.AZURE_ARCHIVE,
  containerName: "tiered-storage",
  lifecycle: {
    enabled: true,
    rules: [
      {
        id: "auto-tiering",
        status: ArchiveLifecycleRuleStatus.ENABLED,
        transitions: [
          { days: 30, storageClass: ArchiveStorageClass.COOL },
          { days: 90, storageClass: ArchiveStorageClass.ARCHIVE }
        ]
      }
    ]
  }
});
```

### GCP Cloud Storage Classes

#### Nearline
- **Use case**: Data accessed less than once per month
- **Retrieval time**: Immediate
- **Minimum storage duration**: 30 days
- **Cost**: Lower storage cost than Standard

#### Coldline
- **Use case**: Data accessed less than once per quarter
- **Retrieval time**: Immediate
- **Minimum storage duration**: 90 days
- **Cost**: Lower storage cost than Nearline

#### Archive
- **Use case**: Data accessed less than once per year
- **Retrieval time**: Immediate
- **Minimum storage duration**: 365 days
- **Cost**: Lowest storage cost

```typescript
const gcpTiers = new ArchiveStorage(this, "gcp-tiers", {
  provider: CloudProvider.GCP,
  archiveType: ArchiveStorageType.ARCHIVE,
  containerName: "tiered-archive-bucket",
  lifecycle: {
    enabled: true,
    rules: [
      {
        id: "gcp-tiering",
        status: ArchiveLifecycleRuleStatus.ENABLED,
        transitions: [
          { days: 30, storageClass: ArchiveStorageClass.NEARLINE },
          { days: 90, storageClass: ArchiveStorageClass.COLDLINE },
          { days: 365, storageClass: ArchiveStorageClass.ARCHIVE_GCP }
        ]
      }
    ]
  }
});
```

## Operations

### Archive Management

```typescript
// Upload archive
const archiveId = await archiveStorage.uploadArchive(
  Buffer.from("Important data"),
  "Production backup - 2024-01-15"
);

// Initiate retrieval
const jobId = await archiveStorage.initiateRetrievalJob({
  jobType: ArchiveJobType.ARCHIVE_RETRIEVAL,
  archiveId: archiveId,
  tier: ArchiveRetrievalTier.STANDARD,
  description: "Retrieve for disaster recovery"
});

// Check job status
const status = await archiveStorage.getJobStatus(jobId);
console.log(`Job status: ${status.statusCode}`);

// Get job output (when completed)
if (status.completed) {
  const output = await archiveStorage.getJobOutput(jobId);
  console.log(`Retrieved data: ${output.body.length} bytes`);
}

// Delete archive
await archiveStorage.deleteArchive(archiveId);
```

### Inventory Management

```typescript
// Initiate inventory job
const inventoryJobId = await archiveStorage.initiateInventoryJob();

// List archives
const archives = await archiveStorage.listArchives(undefined, 100);
console.log(`Found ${archives.archiveList?.length || archives.blobs?.length || archives.objects?.length} items`);
```

### Policy and Access Management

```typescript
// Set access policy
const policyDocument = JSON.stringify({
  Version: "2012-10-17",
  Statement: [
    {
      Effect: "Allow",
      Principal: { AWS: "arn:aws:iam::123456789012:root" },
      Action: ["glacier:DescribeVault", "glacier:GetJobOutput"],
      Resource: "*"
    }
  ]
});

await archiveStorage.setAccessPolicy(policyDocument);

// Get current policy
const currentPolicy = await archiveStorage.getAccessPolicy();
console.log(`Current policy: ${currentPolicy}`);
```

### Monitoring and Metrics

```typescript
// Get storage metrics
const metrics = await archiveStorage.getStorageMetrics();
console.log(`Storage size: ${metrics.sizeInBytes || metrics.totalSizeInBytes} bytes`);
console.log(`Archive count: ${metrics.numberOfArchives || metrics.blobCount || metrics.objectCount}`);

// Test connectivity
const isConnected = await archiveStorage.testConnectivity();
console.log(`Connectivity: ${isConnected ? 'OK' : 'Failed'}`);
```

## Encryption and Security

### Customer-Managed Keys

```typescript
// AWS with KMS
const awsEncrypted = new ArchiveStorage(this, "aws-encrypted", {
  provider: CloudProvider.AWS,
  encryption: {
    enabled: true,
    type: ArchiveEncryptionType.CUSTOMER_MANAGED,
    kmsKeyId: "arn:aws:kms:us-east-1:123456789012:key/12345678-1234-1234-1234-123456789012",
    algorithm: ArchiveEncryptionAlgorithm.AWS_KMS
  }
});

// Azure with Key Vault
const azureEncrypted = new ArchiveStorage(this, "azure-encrypted", {
  provider: CloudProvider.AZURE,
  encryption: {
    enabled: true,
    type: ArchiveEncryptionType.CUSTOMER_MANAGED,
    kmsKeyId: "https://vault.azure.net/keys/archive-encryption-key/version"
  }
});

// GCP with Cloud KMS
const gcpEncrypted = new ArchiveStorage(this, "gcp-encrypted", {
  provider: CloudProvider.GCP,
  encryption: {
    enabled: true,
    type: ArchiveEncryptionType.CUSTOMER_MANAGED,
    kmsKeyId: "projects/my-project/locations/us-central1/keyRings/archive-ring/cryptoKeys/archive-key"
  }
});
```

## Compliance and Legal Hold

### Object Lock and Retention

```typescript
const complianceArchive = new ArchiveStorage(this, "compliance", {
  provider: CloudProvider.AWS,
  archiveType: ArchiveStorageType.GLACIER_DEEP_ARCHIVE,
  compliance: {
    objectLock: {
      enabled: true,
      mode: "COMPLIANCE",
      defaultRetention: {
        mode: "COMPLIANCE",
        years: 7
      }
    },
    legalHold: {
      enabled: true,
      status: "ON"
    },
    retention: {
      retentionPeriod: 2555, // 7 years
      retentionMode: "COMPLIANCE"
    },
    complianceMode: "SEC_RULE_17A_4"
  }
});
```

## Cost Optimization

### Intelligent Tiering and Lifecycle Management

```typescript
const optimizedArchive = new ArchiveStorage(this, "optimized", {
  provider: CloudProvider.GCP,
  costOptimization: {
    intelligentTiering: true, // Autoclass for GCP
    storageClassAnalysis: {
      enabled: true,
      exportDestination: {
        bucketName: "cost-analysis-bucket",
        prefix: "storage-analysis/"
      }
    }
  },
  lifecycle: {
    enabled: true,
    rules: [
      {
        id: "cost-optimization",
        status: ArchiveLifecycleRuleStatus.ENABLED,
        transitions: [
          { days: 30, storageClass: ArchiveStorageClass.NEARLINE },
          { days: 90, storageClass: ArchiveStorageClass.COLDLINE },
          { days: 365, storageClass: ArchiveStorageClass.ARCHIVE_GCP }
        ],
        expiration: {
          days: 2555 // 7 years
        }
      }
    ]
  }
});
```

## Best Practices

1. **Choose the right storage class**:
   - **Instant/Hot**: Frequently accessed archives
   - **Standard/Cool/Nearline**: Monthly access patterns
   - **Deep Archive/Archive/Coldline**: Quarterly to yearly access
   - **Compliance**: Regulatory and legal requirements

2. **Implement lifecycle policies**:
   - Automatically transition data to cheaper storage classes
   - Set appropriate expiration policies
   - Use intelligent tiering when available

3. **Plan retrieval strategies**:
   - Understand retrieval times and costs
   - Use appropriate retrieval tiers
   - Implement retrieval quotas and policies

4. **Ensure compliance**:
   - Enable object lock for regulatory requirements
   - Implement legal hold capabilities
   - Use customer-managed encryption keys

5. **Monitor and optimize costs**:
   - Use storage class analysis
   - Implement cost allocation tags
   - Monitor retrieval patterns and costs

6. **Plan for disaster recovery**:
   - Enable cross-region replication
   - Test restore procedures regularly
   - Maintain inventory and documentation

## Examples

See the [archive storage example](../examples/archive-storage-example.ts) for a complete implementation demonstrating all features across AWS Glacier, Azure Archive Storage, and GCP Cloud Storage Archive tiers.
