# Block Storage Services

The Multi-Cloud CDK library provides comprehensive block storage capabilities across AWS EBS, Azure Managed Disks, and GCP Persistent Disks. This unified abstraction allows you to deploy and manage high-performance block storage consistently across all cloud providers.

## Overview

The block storage services provide:

- **Unified API** across AWS, Azure, and GCP
- **Multiple storage types** (SSD, HDD, NVMe, Ultra)
- **Performance optimization** with configurable IOPS and throughput
- **Encryption** at rest with customer-managed keys
- **Snapshot management** with automated scheduling
- **Multi-attach support** for shared storage scenarios
- **Volume resizing** and modification capabilities
- **Performance monitoring** and testing

## Supported Services

| Provider | Service | Types | Description |
|----------|---------|-------|-------------|
| AWS | EBS | GP2, GP3, IO1, IO2, ST1, SC1 | Elastic Block Store with various performance tiers |
| Azure | Managed Disks | Standard HDD, Standard SSD, Premium SSD, Ultra SSD | Managed disk storage with different performance levels |
| GCP | Persistent Disks | Standard, Balanced, SSD, Extreme | Persistent block storage with automatic scaling |

## Basic Usage

### AWS EBS

```typescript
import { BlockStorage, CloudProvider, BlockStorageType } from "@raysamcdklib/multi-cloud-cdk";

const ebsVolume = new BlockStorage(this, "production-volume", {
  provider: CloudProvider.AWS,
  region: "us-east-1",
  name: "production-volume",
  volumeName: "app-data-volume",
  volumeType: BlockStorageType.GP3,
  sizeGb: 500,
  iops: 5000,
  throughput: 250,
  availabilityZone: "us-east-1a"
});
```

### Azure Managed Disks

```typescript
const azureDisk = new BlockStorage(this, "premium-disk", {
  provider: CloudProvider.AZURE,
  region: "East US",
  name: "premium-disk",
  volumeName: "production-premium-disk",
  volumeType: BlockStorageType.PREMIUM_LRS,
  sizeGb: 512,
  availabilityZone: "1"
});
```

### GCP Persistent Disks

```typescript
const gcpDisk = new BlockStorage(this, "balanced-disk", {
  provider: CloudProvider.GCP,
  region: "us-central1",
  name: "balanced-disk",
  volumeName: "production-balanced-disk",
  volumeType: BlockStorageType.PD_BALANCED,
  sizeGb: 500,
  availabilityZone: "us-central1-a"
});
```

## Advanced Configuration

### High-Performance AWS EBS IO2

```typescript
const highPerformanceEbs = new BlockStorage(this, "database-volume", {
  provider: CloudProvider.AWS,
  region: "us-east-1",
  name: "database-volume",
  volumeName: "database-storage",
  volumeType: BlockStorageType.IO2,
  sizeGb: 2000,
  iops: 20000,
  availabilityZone: "us-east-1a",
  
  // Encryption configuration
  encryption: {
    enabled: true,
    kmsKeyId: "arn:aws:kms:us-east-1:123456789012:key/12345678-1234-1234-1234-123456789012"
  },
  
  // Snapshot configuration
  snapshot: {
    autoSnapshot: true,
    snapshotSchedule: {
      frequency: "daily",
      hour: 2,
      retentionCount: 7
    },
    retentionDays: 30
  },
  
  deleteOnTermination: false,
  
  tags: {
    Environment: "production",
    Application: "database",
    Team: "data"
  }
});
```

### Azure Ultra SSD with Maximum Performance

```typescript
const ultraSsd = new BlockStorage(this, "ultra-performance", {
  provider: CloudProvider.AZURE,
  region: "East US",
  name: "ultra-performance",
  volumeName: "ultra-high-performance",
  volumeType: BlockStorageType.ULTRASSD_LRS,
  sizeGb: 4096,
  iops: 160000,
  throughput: 2000,
  availabilityZone: "1",
  
  // Customer-managed encryption
  encryption: {
    enabled: true,
    kmsKeyId: "https://vault.azure.net/keys/ultra-disk-key/version"
  },
  
  // Multi-attach for shared storage
  multiAttach: true,
  
  deleteOnTermination: false,
  
  tags: {
    environment: "production",
    application: "high-performance-computing",
    team: "research"
  }
});
```

### GCP Extreme Persistent Disk

```typescript
const extremeDisk = new BlockStorage(this, "extreme-disk", {
  provider: CloudProvider.GCP,
  region: "us-central1",
  name: "extreme-disk",
  volumeName: "extreme-performance-disk",
  volumeType: BlockStorageType.PD_EXTREME,
  sizeGb: 2000,
  iops: 100000,
  availabilityZone: "us-central1-a",
  
  // Customer-managed encryption
  encryption: {
    enabled: true,
    kmsKeyId: "projects/my-project/locations/us-central1/keyRings/disk-ring/cryptoKeys/extreme-key"
  },
  
  // Automated snapshots
  snapshot: {
    autoSnapshot: true,
    snapshotSchedule: {
      frequency: "daily",
      hour: 3
    },
    retentionDays: 14
  },
  
  deleteOnTermination: false,
  
  tags: {
    environment: "production",
    application: "database",
    team: "data"
  }
});
```

## Volume Types and Performance

### AWS EBS Volume Types

#### GP3 (General Purpose SSD)
- **Use case**: General purpose workloads
- **Size**: 1 GB - 16 TB
- **Baseline**: 3,000 IOPS, 125 MB/s
- **Max**: 16,000 IOPS, 1,000 MB/s
- **Cost**: Balanced performance and cost

```typescript
const gp3Volume = new BlockStorage(this, "gp3-volume", {
  provider: CloudProvider.AWS,
  volumeType: BlockStorageType.GP3,
  sizeGb: 1000,
  iops: 8000,
  throughput: 500
});
```

#### IO2 (Provisioned IOPS SSD)
- **Use case**: I/O intensive workloads
- **Size**: 4 GB - 64 TB
- **IOPS**: Up to 64,000 (1,000:1 ratio)
- **Durability**: 99.999%
- **Multi-attach**: Supported

```typescript
const io2Volume = new BlockStorage(this, "io2-volume", {
  provider: CloudProvider.AWS,
  volumeType: BlockStorageType.IO2,
  sizeGb: 2000,
  iops: 32000,
  multiAttach: true
});
```

### Azure Managed Disk Types

#### Premium SSD
- **Use case**: Production workloads
- **Size**: 32 GB - 32 TB
- **Performance tiers**: P4 to P80
- **IOPS**: Up to 20,000
- **Throughput**: Up to 900 MB/s

```typescript
const premiumSsd = new BlockStorage(this, "premium-ssd", {
  provider: CloudProvider.AZURE,
  volumeType: BlockStorageType.PREMIUM_LRS,
  sizeGb: 1024 // P30 tier: 5,000 IOPS, 200 MB/s
});
```

#### Ultra SSD
- **Use case**: Ultra-high performance
- **Size**: 4 GB - 64 TB
- **IOPS**: 2 - 160,000 (configurable)
- **Throughput**: 1 - 2,000 MB/s (configurable)
- **Latency**: Sub-millisecond

```typescript
const ultraSsd = new BlockStorage(this, "ultra-ssd", {
  provider: CloudProvider.AZURE,
  volumeType: BlockStorageType.ULTRASSD_LRS,
  sizeGb: 1024,
  iops: 80000,
  throughput: 1200
});
```

### GCP Persistent Disk Types

#### Balanced Persistent Disk
- **Use case**: General purpose workloads
- **Size**: 10 GB - 64 TB
- **IOPS**: 6 per GB (max 80,000)
- **Throughput**: 0.28 MB/s per GB (max 1,200 MB/s)

```typescript
const balancedDisk = new BlockStorage(this, "balanced-disk", {
  provider: CloudProvider.GCP,
  volumeType: BlockStorageType.PD_BALANCED,
  sizeGb: 1000 // 6,000 IOPS, 280 MB/s
});
```

#### Extreme Persistent Disk
- **Use case**: Highest performance
- **Size**: 500 GB - 64 TB
- **IOPS**: 10,000 - 100,000 (configurable)
- **Throughput**: Based on IOPS (max 4,000 MB/s)

```typescript
const extremeDisk = new BlockStorage(this, "extreme-disk", {
  provider: CloudProvider.GCP,
  volumeType: BlockStorageType.PD_EXTREME,
  sizeGb: 2000,
  iops: 50000 // 200 MB/s throughput
});
```

## Operations

### Volume Management

```typescript
// Create snapshot
const snapshotId = await blockStorage.createSnapshot("backup-20231201");

// Resize volume
await blockStorage.resizeVolume(1000);

// Attach to instance
await blockStorage.attachVolume({
  instanceId: "i-1234567890abcdef0",
  deviceName: "/dev/sdf",
  deleteOnTermination: false
});

// Detach from instance
await blockStorage.detachVolume();

// Delete snapshot
await blockStorage.deleteSnapshot(snapshotId);
```

### Performance Modification

```typescript
// Modify AWS EBS volume
await blockStorage.modifyVolume({
  volumeType: BlockStorageType.GP3,
  iops: 10000,
  throughput: 500
});

// Modify Azure Ultra SSD
await blockStorage.modifyVolume({
  iops: 100000,
  throughput: 1500
});

// Modify GCP Extreme disk
await blockStorage.modifyVolume({
  iops: 80000
});
```

### Monitoring and Performance Testing

```typescript
// Get volume metrics
const metrics = await blockStorage.getVolumeMetrics();
console.log(`Read IOPS: ${metrics.readIops}`);
console.log(`Write IOPS: ${metrics.writeIops}`);
console.log(`Read Latency: ${metrics.readLatency}ms`);

// Test volume performance
const performance = await blockStorage.testVolumePerformance();
console.log(`Achieved IOPS: ${performance.readIops + performance.writeIops}`);
console.log(`Achieved Throughput: ${performance.readThroughput + performance.writeThroughput} MB/s`);
```

## Encryption and Security

### Customer-Managed Keys

```typescript
// AWS with KMS
const awsEncrypted = new BlockStorage(this, "aws-encrypted", {
  provider: CloudProvider.AWS,
  encryption: {
    enabled: true,
    kmsKeyId: "arn:aws:kms:us-east-1:123456789012:key/12345678-1234-1234-1234-123456789012"
  }
});

// Azure with Key Vault
const azureEncrypted = new BlockStorage(this, "azure-encrypted", {
  provider: CloudProvider.AZURE,
  encryption: {
    enabled: true,
    kmsKeyId: "https://vault.azure.net/keys/disk-encryption-key/version"
  }
});

// GCP with Cloud KMS
const gcpEncrypted = new BlockStorage(this, "gcp-encrypted", {
  provider: CloudProvider.GCP,
  encryption: {
    enabled: true,
    kmsKeyId: "projects/my-project/locations/us-central1/keyRings/disk-ring/cryptoKeys/disk-key"
  }
});
```

## Snapshot Management

### Automated Snapshots

```typescript
const snapshotConfig = new BlockStorage(this, "snapshot-volume", {
  provider: CloudProvider.AWS,
  volumeName: "production-data",
  sizeGb: 500,
  snapshot: {
    autoSnapshot: true,
    snapshotSchedule: {
      frequency: "daily",
      hour: 2, // 2 AM
      retentionCount: 7
    },
    retentionDays: 30
  }
});
```

### Weekly and Monthly Snapshots

```typescript
// Weekly snapshots
const weeklySnapshots = new BlockStorage(this, "weekly-volume", {
  provider: CloudProvider.AZURE,
  volumeName: "weekly-backup",
  sizeGb: 1000,
  snapshot: {
    autoSnapshot: true,
    snapshotSchedule: {
      frequency: "weekly",
      dayOfWeek: 0, // Sunday
      hour: 1
    },
    retentionDays: 90
  }
});

// Monthly snapshots
const monthlySnapshots = new BlockStorage(this, "monthly-volume", {
  provider: CloudProvider.GCP,
  volumeName: "monthly-archive",
  sizeGb: 2000,
  snapshot: {
    autoSnapshot: true,
    snapshotSchedule: {
      frequency: "monthly",
      dayOfMonth: 1, // First day of month
      hour: 0
    },
    retentionDays: 365
  }
});
```

## Multi-Attach and Shared Storage

### Shared Storage Configuration

```typescript
// AWS Multi-Attach (IO1/IO2 only)
const sharedEbs = new BlockStorage(this, "shared-ebs", {
  provider: CloudProvider.AWS,
  volumeType: BlockStorageType.IO2,
  sizeGb: 1000,
  iops: 10000,
  multiAttach: true
});

// Azure Shared Disk (Premium/Ultra SSD)
const sharedAzure = new BlockStorage(this, "shared-azure", {
  provider: CloudProvider.AZURE,
  volumeType: BlockStorageType.PREMIUM_LRS,
  sizeGb: 1024,
  multiAttach: true
});

// GCP Multi-Writer (Standard/SSD)
const sharedGcp = new BlockStorage(this, "shared-gcp", {
  provider: CloudProvider.GCP,
  volumeType: BlockStorageType.PD_SSD,
  sizeGb: 1000,
  multiAttach: true
});
```

## Best Practices

1. **Choose the right volume type**:
   - **GP3/Balanced**: General purpose workloads
   - **IO2/Premium SSD/SSD**: High-performance applications
   - **Ultra SSD/Extreme**: Ultra-high performance databases
   - **ST1/Standard**: Sequential workloads and archives

2. **Size for performance**:
   - Consider IOPS and throughput scaling with size
   - Provision adequate IOPS for your workload
   - Monitor performance metrics regularly

3. **Implement proper encryption**:
   - Always enable encryption at rest
   - Use customer-managed keys for sensitive data
   - Rotate encryption keys regularly

4. **Plan snapshot strategy**:
   - Automate snapshot creation
   - Set appropriate retention periods
   - Test restore procedures regularly

5. **Monitor and optimize**:
   - Track IOPS, throughput, and latency
   - Right-size volumes based on usage
   - Use performance testing to validate configuration

6. **Consider availability**:
   - Use multi-attach for shared storage scenarios
   - Deploy across availability zones for redundancy
   - Plan for disaster recovery

## Examples

See the [block storage example](../examples/block-storage-example.ts) for a complete implementation demonstrating all features across AWS EBS, Azure Managed Disks, and GCP Persistent Disks.
