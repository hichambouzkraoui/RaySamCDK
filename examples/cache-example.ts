#!/usr/bin/env node
import { App, TerraformStack } from "cdktf";
import { Construct } from "constructs";
import { 
  Cache, 
  CloudProvider,
  CacheEngine,
  CacheNodeType,
  CacheParameter,
  CacheUser,
  CacheUserGroup
} from "../src";

class CacheStack extends TerraformStack {
  constructor(scope: Construct, id: string) {
    super(scope, id);

    // AWS ElastiCache Redis Example
    const awsRedisCache = new Cache(this, "aws-redis-cache", {
      provider: CloudProvider.AWS,
      region: "us-east-1",
      name: "aws-redis-cache",
      clusterName: "production-redis",
      description: "Production Redis cache for AWS",
      engine: CacheEngine.REDIS,
      engineVersion: "6.2",
      nodeType: CacheNodeType.R5_LARGE,
      numCacheNodes: 3,
      port: 6379,
      parameterGroup: {
        family: "redis6.x",
        description: "Custom Redis 6.x parameter group",
        parameters: [
          { name: "maxmemory-policy", value: "allkeys-lru" },
          { name: "timeout", value: "300" },
          { name: "tcp-keepalive", value: "60" },
          { name: "maxclients", value: "10000" }
        ]
      },
      subnetGroup: {
        name: "redis-subnet-group",
        description: "Redis subnet group for VPC",
        subnetIds: ["subnet-12345678", "subnet-87654321", "subnet-abcdef12"]
      },
      securityGroupIds: ["sg-redis-access"],
      availabilityZones: ["us-east-1a", "us-east-1b", "us-east-1c"],
      preferredAvailabilityZone: "us-east-1a",
      maintenanceWindow: "sun:05:00-sun:06:00",
      replication: {
        replicationGroupId: "production-redis-rg",
        description: "Production Redis replication group",
        numCacheClusters: 3,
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
      },
      encryption: {
        atRestEnabled: true,
        inTransitEnabled: true,
        kmsKeyId: "arn:aws:kms:us-east-1:123456789012:key/12345678-1234-1234-1234-123456789012",
        authToken: "my-secure-auth-token"
      },
      authentication: {
        enabled: true,
        authToken: "my-secure-auth-token",
        userGroupIds: ["redis-users"],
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
      },
      backup: {
        retentionPeriod: 7,
        backupWindow: "03:00-05:00",
        automaticBackupEnabled: true,
        pointInTimeRecoveryEnabled: true
      },
      snapshot: {
        snapshotName: "production-redis-snapshot",
        snapshotRetentionLimit: 5,
        snapshotWindow: "02:00-04:00"
      },
      monitoring: {
        enabled: true,
        cloudWatchMetricsEnabled: true,
        slowLogEnabled: true,
        slowLogThreshold: 10000
      },
      notifications: {
        snsTopicArn: "arn:aws:sns:us-east-1:123456789012:redis-notifications",
        events: ["cache-cluster-created", "cache-cluster-deleted", "cache-node-replace-started"]
      },
      autoFailoverEnabled: true,
      multiAzEnabled: true,
      automaticBackupEnabled: true,
      applyImmediately: false,
      autoMinorVersionUpgrade: true,
      dataTieringEnabled: true,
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
                replicationGroupId: "production-redis-rg",
                replicationGroupRegion: "us-east-1"
              }
            ]
          }
        ]
      },
      tags: {
        Environment: "production",
        Application: "web-app",
        Team: "platform"
      }
    });

    // AWS ElastiCache Memcached Example
    const awsMemcachedCache = new Cache(this, "aws-memcached-cache", {
      provider: CloudProvider.AWS,
      region: "us-east-1",
      name: "aws-memcached-cache",
      clusterName: "session-memcached",
      description: "Session storage Memcached cache",
      engine: CacheEngine.MEMCACHED,
      engineVersion: "1.6",
      nodeType: CacheNodeType.M5_LARGE,
      numCacheNodes: 3,
      port: 11211,
      parameterGroup: {
        family: "memcached1.6",
        description: "Custom Memcached 1.6 parameter group",
        parameters: [
          { name: "max_item_size", value: "1048576" },
          { name: "chunk_size_growth_factor", value: "1.25" }
        ]
      },
      availabilityZones: ["us-east-1a", "us-east-1b", "us-east-1c"],
      monitoring: {
        enabled: true,
        cloudWatchMetricsEnabled: true
      },
      tags: {
        Environment: "production",
        Application: "session-store",
        Team: "platform"
      }
    });

    // Azure Cache for Redis Example
    const azureRedisCache = new Cache(this, "azure-redis-cache", {
      provider: CloudProvider.AZURE,
      region: "East US",
      name: "azure-redis-cache",
      clusterName: "production-azure-redis",
      description: "Production Redis cache for Azure",
      engine: CacheEngine.REDIS,
      engineVersion: "6.0",
      nodeType: CacheNodeType.PREMIUM,
      port: 6379,
      subnetIds: ["subnet-azure-redis"],
      securityGroupIds: ["nsg-redis-access"],
      clustering: {
        clusterModeEnabled: true,
        numShards: 3,
        replicasPerShard: 1
      },
      encryption: {
        atRestEnabled: true,
        inTransitEnabled: true,
        kmsKeyId: "https://vault.azure.net/keys/redis-key/version"
      },
      authentication: {
        enabled: true,
        users: [
          {
            userId: "azure-app-user",
            userName: "azure-application-user",
            engine: "redis",
            accessString: "on ~* +@all -flushall"
          }
        ]
      },
      backup: {
        retentionPeriod: 7,
        automaticBackupEnabled: true
      },
      monitoring: {
        enabled: true,
        cloudWatchMetricsEnabled: true
      },
      multiAzEnabled: true,
      tags: {
        Environment: "production",
        Application: "web-app",
        Team: "platform"
      }
    });

    // GCP Memorystore Redis Example
    const gcpRedisCache = new Cache(this, "gcp-redis-cache", {
      provider: CloudProvider.GCP,
      region: "us-central1",
      name: "gcp-redis-cache",
      clusterName: "production-gcp-redis",
      description: "Production Redis cache for GCP",
      engine: CacheEngine.REDIS,
      engineVersion: "6.x",
      nodeType: CacheNodeType.STANDARD,
      port: 6379,
      subnetIds: ["projects/my-project/global/networks/vpc-network"],
      parameterGroup: {
        family: "redis6.x",
        description: "Custom Redis configuration",
        parameters: [
          { name: "maxmemory-policy", value: "allkeys-lru" },
          { name: "notify-keyspace-events", value: "Ex" }
        ]
      },
      encryption: {
        atRestEnabled: true,
        inTransitEnabled: true,
        kmsKeyId: "projects/my-project/locations/us-central1/keyRings/redis-ring/cryptoKeys/redis-key"
      },
      authentication: {
        enabled: true,
        authToken: "gcp-secure-auth-token"
      },
      backup: {
        retentionPeriod: 7,
        automaticBackupEnabled: true
      },
      monitoring: {
        enabled: true,
        cloudWatchMetricsEnabled: true
      },
      multiAzEnabled: true,
      dataTieringEnabled: true,
      tags: {
        environment: "production",
        application: "web-app",
        team: "platform"
      }
    });

    // GCP Memorystore Memcached Example
    const gcpMemcachedCache = new Cache(this, "gcp-memcached-cache", {
      provider: CloudProvider.GCP,
      region: "us-central1",
      name: "gcp-memcached-cache",
      clusterName: "session-gcp-memcached",
      description: "Session storage Memcached cache for GCP",
      engine: CacheEngine.MEMCACHED,
      engineVersion: "1.6",
      nodeType: CacheNodeType.STANDARD,
      numCacheNodes: 2,
      port: 11211,
      availabilityZones: ["us-central1-a", "us-central1-b"],
      parameterGroup: {
        family: "memcached1.6",
        description: "Custom Memcached configuration",
        parameters: [
          { name: "max_item_size", value: "1048576" }
        ]
      },
      monitoring: {
        enabled: true,
        cloudWatchMetricsEnabled: true
      },
      tags: {
        environment: "production",
        application: "session-store",
        team: "platform"
      }
    });

    // Output cache information
    console.log("\n=== Cache Services ===");
    
    const awsRedisOutput = awsRedisCache.getCacheOutput();
    console.log(`\nAWS ElastiCache Redis: ${awsRedisOutput.endpoint}`);
    console.log(`Engine: ${awsRedisOutput.engine} ${awsRedisOutput.engineVersion}`);
    console.log(`Node Type: ${awsRedisOutput.nodeType}`);
    console.log(`Nodes: ${awsRedisOutput.numCacheNodes}`);
    console.log(`Port: ${awsRedisOutput.port}`);
    console.log(`Encryption: At Rest=${awsRedisOutput.encryptionAtRestEnabled}, In Transit=${awsRedisOutput.encryptionInTransitEnabled}`);
    console.log(`Auth: ${awsRedisOutput.authTokenEnabled ? 'Enabled' : 'Disabled'}`);

    const awsMemcachedOutput = awsMemcachedCache.getCacheOutput();
    console.log(`\nAWS ElastiCache Memcached: ${awsMemcachedOutput.endpoint}`);
    console.log(`Engine: ${awsMemcachedOutput.engine} ${awsMemcachedOutput.engineVersion}`);
    console.log(`Nodes: ${awsMemcachedOutput.numCacheNodes}`);

    const azureRedisOutput = azureRedisCache.getCacheOutput();
    console.log(`\nAzure Cache for Redis: ${azureRedisOutput.endpoint}`);
    console.log(`Engine: ${azureRedisOutput.engine} ${azureRedisOutput.engineVersion}`);
    console.log(`Node Type: ${azureRedisOutput.nodeType}`);

    const gcpRedisOutput = gcpRedisCache.getCacheOutput();
    console.log(`\nGCP Memorystore Redis: ${gcpRedisOutput.endpoint}`);
    console.log(`Engine: ${gcpRedisOutput.engine} ${gcpRedisOutput.engineVersion}`);
    console.log(`Node Type: ${gcpRedisOutput.nodeType}`);

    const gcpMemcachedOutput = gcpMemcachedCache.getCacheOutput();
    console.log(`\nGCP Memorystore Memcached: ${gcpMemcachedOutput.endpoint}`);
    console.log(`Engine: ${gcpMemcachedOutput.engine} ${gcpMemcachedOutput.engineVersion}`);
    console.log(`Nodes: ${gcpMemcachedOutput.numCacheNodes}`);

    // Demonstrate cache operations
    this.demonstrateCacheOperations(awsRedisCache, azureRedisCache, gcpRedisCache);
  }

  private async demonstrateCacheOperations(
    awsCache: Cache, 
    azureCache: Cache, 
    gcpCache: Cache
  ) {
    console.log("\n=== Cache Operations Demo ===");

    try {
      // Create parameter groups
      awsCache.createParameterGroup("custom-redis-params", "redis6.x", [
        { name: "maxmemory-policy", value: "allkeys-lru" },
        { name: "timeout", value: "300" }
      ]);
      console.log("✅ AWS: Created parameter group");

      // Create subnet groups
      awsCache.createSubnetGroup("redis-subnets", "Redis subnet group", [
        "subnet-12345678", "subnet-87654321"
      ]);
      console.log("✅ AWS: Created subnet group");

      // Create users and user groups
      const redisUser: CacheUser = {
        userId: "app-user-001",
        userName: "application-user",
        engine: "redis",
        accessString: "on ~* +@all -flushall",
        passwords: ["secure-password"]
      };

      awsCache.createUser(redisUser);
      console.log("✅ AWS: Created cache user");

      const userGroup: CacheUserGroup = {
        userGroupId: "app-users",
        engine: "redis",
        userIds: ["app-user-001"]
      };

      awsCache.createUserGroup(userGroup);
      console.log("✅ AWS: Created user group");

      // Create snapshots
      await awsCache.createSnapshot("production-backup-001");
      console.log("✅ AWS: Created snapshot");

      await azureCache.createSnapshot("azure-backup-001");
      console.log("✅ Azure: Created export");

      await gcpCache.createSnapshot("gcp-backup-001");
      console.log("✅ GCP: Created export");

      // Scale clusters
      await awsCache.scaleCluster(5);
      console.log("📈 AWS: Scaled cluster to 5 nodes");

      await azureCache.scaleCluster(1); // Azure scales by changing SKU
      console.log("📈 Azure: Scaled cache (SKU change)");

      await gcpCache.scaleCluster(3);
      console.log("📈 GCP: Scaled instance");

      // Get cache metrics
      const awsMetrics = await awsCache.getCacheMetrics();
      console.log(`📊 AWS Metrics: CPU=${awsMetrics.cpuUtilization.toFixed(1)}%, Memory=${awsMetrics.memoryUtilization.toFixed(1)}%`);

      const azureMetrics = await azureCache.getCacheMetrics();
      console.log(`📊 Azure Metrics: CPU=${azureMetrics.cpuUtilization.toFixed(1)}%, Connected Clients=${azureMetrics.connectedClients.toFixed(0)}`);

      const gcpMetrics = await gcpCache.getCacheMetrics();
      console.log(`📊 GCP Metrics: CPU=${gcpMetrics.cpuUtilization.toFixed(1)}%, Memory=${gcpMetrics.memoryUtilization.toFixed(1)}%`);

      // Test connectivity
      const awsConnectivity = await awsCache.testConnectivity();
      const azureConnectivity = await azureCache.testConnectivity();
      const gcpConnectivity = await gcpCache.testConnectivity();

      console.log(`🔗 Connectivity: AWS=${awsConnectivity ? '✅' : '❌'}, Azure=${azureConnectivity ? '✅' : '❌'}, GCP=${gcpConnectivity ? '✅' : '❌'}`);

      // Flush caches (use with caution in production!)
      await awsCache.flushCache();
      console.log("🗑️ AWS: Cache flushed");

      // Reboot clusters
      await awsCache.rebootCluster(["node-001", "node-002"]);
      console.log("🔄 AWS: Rebooted specific nodes");

      await azureCache.rebootCluster();
      console.log("🔄 Azure: Rebooted cache");

      await gcpCache.rebootCluster();
      console.log("🔄 GCP: Restarted instance");

      // Modify cluster configurations
      await awsCache.modifyCluster({
        nodeType: CacheNodeType.R5_XLARGE,
        applyImmediately: true
      });
      console.log("⚙️ AWS: Modified cluster configuration");

      // Clean up snapshots
      await awsCache.deleteSnapshot("old-backup");
      console.log("🗑️ AWS: Deleted old snapshot");

    } catch (error) {
      console.error(`❌ Error in cache operations: ${error}`);
    }
  }
}

const app = new App();
new CacheStack(app, "cache-example");
app.synth();
