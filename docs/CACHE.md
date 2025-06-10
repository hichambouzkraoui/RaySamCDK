# Cache Services

The Multi-Cloud CDK library provides comprehensive caching capabilities across AWS ElastiCache, Azure Cache for Redis, and GCP Memorystore. This unified abstraction allows you to deploy and manage high-performance caching solutions consistently across all cloud providers.

## Overview

The cache services provide:

- **Unified API** across AWS, Azure, and GCP
- **Multiple cache engines** (Redis and Memcached)
- **High availability** with multi-AZ deployment
- **Clustering and sharding** for horizontal scaling
- **Encryption** at rest and in transit
- **Authentication and authorization** with fine-grained access control
- **Backup and snapshot** capabilities
- **Monitoring and metrics** integration
- **Parameter groups** for custom configuration

## Supported Services

| Provider | Service | Engines | Description |
|----------|---------|---------|-------------|
| AWS | ElastiCache | Redis, Memcached | Fully managed in-memory caching service |
| Azure | Azure Cache for Redis | Redis | Fully managed Redis service with enterprise features |
| GCP | Memorystore | Redis, Memcached | Fully managed in-memory data store service |

## Basic Usage

### Redis Cache

```typescript
import { Cache, CloudProvider, CacheEngine, CacheNodeType } from "@raysamcdklib/multi-cloud-cdk";

const redisCache = new Cache(this, "production-redis", {
  provider: CloudProvider.AWS,
  region: "us-east-1",
  name: "production-redis",
  clusterName: "app-redis-cluster",
  description: "Production Redis cache",
  engine: CacheEngine.REDIS,
  engineVersion: "6.2",
  nodeType: CacheNodeType.R5_LARGE,
  numCacheNodes: 3,
  port: 6379
});
```

### Memcached Cache

```typescript
const memcachedCache = new Cache(this, "session-memcached", {
  provider: CloudProvider.AWS,
  region: "us-east-1",
  name: "session-memcached",
  clusterName: "session-cache",
  description: "Session storage cache",
  engine: CacheEngine.MEMCACHED,
  engineVersion: "1.6",
  nodeType: CacheNodeType.M5_LARGE,
  numCacheNodes: 3,
  port: 11211
});
```

## Advanced Configuration

### Redis Clustering and Replication

```typescript
const clusteredRedis = new Cache(this, "clustered-redis", {
  provider: CloudProvider.AWS,
  region: "us-east-1",
  name: "clustered-redis",
  clusterName: "redis-cluster",
  engine: CacheEngine.REDIS,
  nodeType: CacheNodeType.R5_XLARGE,
  replication: {
    replicationGroupId: "redis-replication-group",
    description: "Redis replication group",
    numCacheClusters: 6,
    automaticFailoverEnabled: true,
    multiAzEnabled: true
  },
  clustering: {
    clusterModeEnabled: true,
    numShards: 3,
    replicasPerShard: 2,
    shards: [
      {
        shardId: "shard-001",
        nodeGroupId: "ng-001",
        primaryAvailabilityZone: "us-east-1a",
        replicaAvailabilityZones: ["us-east-1b", "us-east-1c"],
        slots: "0-5461"
      },
      {
        shardId: "shard-002",
        nodeGroupId: "ng-002",
        primaryAvailabilityZone: "us-east-1b",
        replicaAvailabilityZones: ["us-east-1a", "us-east-1c"],
        slots: "5462-10922"
      },
      {
        shardId: "shard-003",
        nodeGroupId: "ng-003",
        primaryAvailabilityZone: "us-east-1c",
        replicaAvailabilityZones: ["us-east-1a", "us-east-1b"],
        slots: "10923-16383"
      }
    ]
  }
});
```

### Encryption and Security

```typescript
const secureCache = new Cache(this, "secure-redis", {
  provider: CloudProvider.AWS,
  region: "us-east-1",
  name: "secure-redis",
  clusterName: "secure-redis-cluster",
  engine: CacheEngine.REDIS,
  nodeType: CacheNodeType.R5_LARGE,
  encryption: {
    atRestEnabled: true,
    inTransitEnabled: true,
    kmsKeyId: "arn:aws:kms:us-east-1:123456789012:key/12345678-1234-1234-1234-123456789012",
    authToken: "my-secure-auth-token"
  },
  authentication: {
    enabled: true,
    authToken: "my-secure-auth-token",
    users: [
      {
        userId: "app-user",
        userName: "application-user",
        engine: "redis",
        accessString: "on ~* +@all -flushall -flushdb",
        passwords: ["secure-password-123"]
      },
      {
        userId: "readonly-user",
        userName: "readonly-user",
        engine: "redis",
        accessString: "on ~* +@read -@write",
        passwords: ["readonly-password-456"]
      }
    ],
    userGroups: [
      {
        userGroupId: "redis-users",
        engine: "redis",
        userIds: ["app-user", "readonly-user"]
      }
    ]
  }
});
```

### Parameter Groups and Custom Configuration

```typescript
const customCache = new Cache(this, "custom-redis", {
  provider: CloudProvider.AWS,
  region: "us-east-1",
  name: "custom-redis",
  clusterName: "custom-redis-cluster",
  engine: CacheEngine.REDIS,
  nodeType: CacheNodeType.R5_LARGE,
  parameterGroup: {
    family: "redis6.x",
    description: "Custom Redis 6.x parameter group",
    parameters: [
      { name: "maxmemory-policy", value: "allkeys-lru" },
      { name: "timeout", value: "300" },
      { name: "tcp-keepalive", value: "60" },
      { name: "maxclients", value: "10000" },
      { name: "notify-keyspace-events", value: "Ex" },
      { name: "hash-max-ziplist-entries", value: "512" },
      { name: "hash-max-ziplist-value", value: "64" },
      { name: "list-max-ziplist-size", value: "-2" },
      { name: "set-max-intset-entries", value: "512" },
      { name: "zset-max-ziplist-entries", value: "128" }
    ]
  }
});
```

### Networking and Subnet Configuration

```typescript
const vpcCache = new Cache(this, "vpc-redis", {
  provider: CloudProvider.AWS,
  region: "us-east-1",
  name: "vpc-redis",
  clusterName: "vpc-redis-cluster",
  engine: CacheEngine.REDIS,
  nodeType: CacheNodeType.R5_LARGE,
  subnetGroup: {
    name: "redis-subnet-group",
    description: "Redis subnet group for VPC deployment",
    subnetIds: ["subnet-12345678", "subnet-87654321", "subnet-abcdef12"]
  },
  securityGroupIds: ["sg-redis-access"],
  availabilityZones: ["us-east-1a", "us-east-1b", "us-east-1c"],
  preferredAvailabilityZone: "us-east-1a"
});
```

### Backup and Snapshot Configuration

```typescript
const backupCache = new Cache(this, "backup-redis", {
  provider: CloudProvider.AWS,
  region: "us-east-1",
  name: "backup-redis",
  clusterName: "backup-redis-cluster",
  engine: CacheEngine.REDIS,
  nodeType: CacheNodeType.R5_LARGE,
  backup: {
    retentionPeriod: 7,
    backupWindow: "03:00-05:00",
    automaticBackupEnabled: true,
    pointInTimeRecoveryEnabled: true
  },
  snapshot: {
    snapshotName: "production-redis-snapshot",
    snapshotRetentionLimit: 5,
    snapshotWindow: "02:00-04:00",
    finalSnapshotIdentifier: "final-snapshot-before-deletion"
  }
});
```

### Monitoring and Notifications

```typescript
const monitoredCache = new Cache(this, "monitored-redis", {
  provider: CloudProvider.AWS,
  region: "us-east-1",
  name: "monitored-redis",
  clusterName: "monitored-redis-cluster",
  engine: CacheEngine.REDIS,
  nodeType: CacheNodeType.R5_LARGE,
  monitoring: {
    enabled: true,
    cloudWatchMetricsEnabled: true,
    slowLogEnabled: true,
    slowLogThreshold: 10000
  },
  notifications: {
    snsTopicArn: "arn:aws:sns:us-east-1:123456789012:redis-notifications",
    events: [
      "cache-cluster-created",
      "cache-cluster-deleted",
      "cache-node-replace-started",
      "cache-node-replace-complete",
      "replication-group-created"
    ]
  }
});
```

## Provider-Specific Features

### AWS ElastiCache

#### Global Datastore (Cross-Region Replication)

```typescript
const globalCache = new Cache(this, "global-redis", {
  provider: CloudProvider.AWS,
  region: "us-east-1",
  name: "global-redis",
  clusterName: "global-redis-cluster",
  engine: CacheEngine.REDIS,
  nodeType: CacheNodeType.R5_LARGE,
  globalDatastore: {
    globalDatastoreId: "global-redis-datastore",
    description: "Global Redis datastore for multi-region",
    engineVersion: "6.2",
    globalNodeGroups: [
      {
        globalNodeGroupId: "global-ng-001",
        slots: "0-16383",
        regionalConfigurations: [
          {
            replicationGroupId: "us-east-1-redis-rg",
            replicationGroupRegion: "us-east-1"
          },
          {
            replicationGroupId: "eu-west-1-redis-rg",
            replicationGroupRegion: "eu-west-1"
          }
        ]
      }
    ]
  }
});
```

#### Data Tiering (Redis 6.2+)

```typescript
const tieredCache = new Cache(this, "tiered-redis", {
  provider: CloudProvider.AWS,
  region: "us-east-1",
  name: "tiered-redis",
  clusterName: "tiered-redis-cluster",
  engine: CacheEngine.REDIS,
  nodeType: CacheNodeType.R6GD_XLARGE, // Supports data tiering
  dataTieringEnabled: true
});
```

### Azure Cache for Redis

#### Premium Tier Features

```typescript
const azurePremiumCache = new Cache(this, "azure-premium-redis", {
  provider: CloudProvider.AZURE,
  region: "East US",
  name: "azure-premium-redis",
  clusterName: "premium-redis-cluster",
  engine: CacheEngine.REDIS,
  nodeType: CacheNodeType.PREMIUM, // Premium tier
  clustering: {
    clusterModeEnabled: true, // Requires Premium tier
    numShards: 3
  },
  backup: {
    retentionPeriod: 7,
    automaticBackupEnabled: true // RDB persistence
  }
});
```

### GCP Memorystore

#### High Availability Configuration

```typescript
const gcpHACache = new Cache(this, "gcp-ha-redis", {
  provider: CloudProvider.GCP,
  region: "us-central1",
  name: "gcp-ha-redis",
  clusterName: "ha-redis-instance",
  engine: CacheEngine.REDIS,
  nodeType: CacheNodeType.STANDARD, // Standard tier supports HA
  multiAzEnabled: true, // High availability
  availabilityZones: ["us-central1-a", "us-central1-b"]
});
```

## Operations

### Cache Management

```typescript
// Create parameter group
cache.createParameterGroup("custom-params", "redis6.x", [
  { name: "maxmemory-policy", value: "allkeys-lru" },
  { name: "timeout", value: "300" }
]);

// Create subnet group
cache.createSubnetGroup("cache-subnets", "Cache subnet group", [
  "subnet-12345678", "subnet-87654321"
]);

// Create users and user groups
const user: CacheUser = {
  userId: "app-user",
  userName: "application-user",
  engine: "redis",
  accessString: "on ~* +@all -flushall",
  passwords: ["secure-password"]
};

cache.createUser(user);

const userGroup: CacheUserGroup = {
  userGroupId: "app-users",
  engine: "redis",
  userIds: ["app-user"]
};

cache.createUserGroup(userGroup);
```

### Backup and Restore

```typescript
// Create snapshot
await cache.createSnapshot("backup-20231201");

// Delete old snapshot
await cache.deleteSnapshot("backup-20231101");
```

### Scaling and Modification

```typescript
// Scale cluster (add/remove nodes)
await cache.scaleCluster(5);

// Modify cluster configuration
await cache.modifyCluster({
  nodeType: CacheNodeType.R5_XLARGE,
  applyImmediately: true
});

// Reboot cluster
await cache.rebootCluster(); // All nodes
await cache.rebootCluster(["node-001", "node-002"]); // Specific nodes
```

### Monitoring and Metrics

```typescript
// Get cache metrics
const metrics = await cache.getCacheMetrics();
console.log(`CPU: ${metrics.cpuUtilization}%`);
console.log(`Memory: ${metrics.memoryUtilization}%`);
console.log(`Cache Hits: ${metrics.cacheHits}`);
console.log(`Cache Misses: ${metrics.cacheMisses}`);
console.log(`Connected Clients: ${metrics.connectedClients}`);

// Test connectivity
const isConnected = await cache.testConnectivity();
console.log(`Cache connectivity: ${isConnected ? 'OK' : 'Failed'}`);
```

### Cache Operations

```typescript
// Flush cache data (use with caution!)
await cache.flushCache();
```

## Best Practices

1. **Choose the right engine**:
   - **Redis**: For complex data structures, persistence, and advanced features
   - **Memcached**: For simple key-value caching with high throughput

2. **Plan for high availability**:
   - Enable Multi-AZ deployment
   - Use replication groups for Redis
   - Distribute nodes across availability zones

3. **Implement proper security**:
   - Enable encryption at rest and in transit
   - Use authentication and access control
   - Deploy in private subnets with security groups

4. **Configure appropriate backup**:
   - Set reasonable retention periods
   - Schedule backups during low-traffic periods
   - Test restore procedures regularly

5. **Monitor performance**:
   - Set up CloudWatch/Azure Monitor/Cloud Monitoring alerts
   - Monitor key metrics (CPU, memory, cache hit ratio)
   - Use slow log analysis for Redis

6. **Optimize configuration**:
   - Tune memory policies for your use case
   - Configure appropriate timeout values
   - Use parameter groups for consistent settings

7. **Plan for scaling**:
   - Start with appropriate node types
   - Use clustering for horizontal scaling
   - Monitor and scale proactively

## Examples

See the [cache example](../examples/cache-example.ts) for a complete implementation demonstrating all features across AWS ElastiCache, Azure Cache for Redis, and GCP Memorystore.
