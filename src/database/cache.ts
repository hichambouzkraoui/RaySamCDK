import { Construct } from 'constructs';
import { BaseResource } from '../core/base-resource';
import { CloudProvider, BaseResourceConfig } from '../core/types';
import {
  CacheConfig,
  CacheOutput,
  CacheEngine,
  CacheParameter,
  CacheUser,
  CacheUserGroup,
  DEFAULT_CACHE_CONFIG,
} from './cache-config';
import { AwsCache } from './providers/aws-cache';
import { AzureCache } from './providers/azure-cache';
import { GcpCache } from './providers/gcp-cache';

/**
 * Multi-cloud cache service
 *
 * Provides unified caching capabilities across AWS ElastiCache,
 * Azure Cache for Redis, and GCP Memorystore.
 */
export class Cache extends BaseResource {
  protected readonly config: CacheConfig;
  private readonly providerCache: AwsCache | AzureCache | GcpCache;

  constructor(scope: Construct, id: string, config: CacheConfig) {
    // Create base resource config from cache config
    const baseConfig: BaseResourceConfig = {
      provider: config.provider,
      region: config.region,
      name: config.name,
      tags: config.tags,
    };

    super(scope, id, baseConfig);

    // Merge with default configuration
    this.config = {
      ...DEFAULT_CACHE_CONFIG,
      ...config,
    };

    // Validate configuration
    this.validateCacheConfig(this.config);

    // Create provider-specific cache service
    switch (this.config.provider) {
      case CloudProvider.AWS:
        this.providerCache = new AwsCache(scope, `${id}-aws`, this.config);
        break;
      case CloudProvider.AZURE:
        this.providerCache = new AzureCache(scope, `${id}-azure`, this.config);
        break;
      case CloudProvider.GCP:
        this.providerCache = new GcpCache(scope, `${id}-gcp`, this.config);
        break;
      default:
        throw new Error(`Unsupported cloud provider: ${this.config.provider}`);
    }
  }

  /**
   * Create cache resources
   */
  protected createResource(): void {
    // Resources are created by provider-specific implementations
    console.log(`Cache service ${this.config.clusterName} created successfully`);
  }

  /**
   * Get cache resource ID
   */
  public getResourceId(): string {
    const output = this.getCacheOutput();
    return output.clusterId;
  }

  /**
   * Get cache resource ARN
   */
  public getResourceArn(): string {
    const output = this.getCacheOutput();
    return output.arn;
  }

  /**
   * Validate base resource configuration
   */
  protected validateConfig(): void {
    // Base validation is handled by validateCacheConfig
  }

  /**
   * Validate cache configuration
   */
  private validateCacheConfig(config: CacheConfig): void {
    // Validate required fields
    if (!config.clusterName || config.clusterName.trim().length === 0) {
      throw new Error('Cache cluster name is required');
    }

    if (!config.region || config.region.trim().length === 0) {
      throw new Error('Region is required');
    }

    // Validate cluster name format
    const namePattern = /^[a-zA-Z][a-zA-Z0-9-]*$/;
    if (!namePattern.test(config.clusterName)) {
      throw new Error(
        'Cache cluster name must start with a letter and contain only letters, numbers, and hyphens'
      );
    }

    // Validate cluster name length
    if (config.clusterName.length > 50) {
      throw new Error('Cache cluster name cannot exceed 50 characters');
    }

    // Validate engine-specific configurations
    if (config.engine === CacheEngine.REDIS || config.engine?.startsWith('redis')) {
      // Redis-specific validations
      if (config.port && (config.port < 1024 || config.port > 65535)) {
        throw new Error('Redis port must be between 1024 and 65535');
      }

      // Validate Redis clustering
      if (config.clustering?.clusterModeEnabled) {
        if (!config.clustering.numShards || config.clustering.numShards < 1) {
          throw new Error('Number of shards must be at least 1 for Redis cluster mode');
        }
        if (config.clustering.replicasPerShard && config.clustering.replicasPerShard > 5) {
          throw new Error('Maximum 5 replicas per shard allowed for Redis');
        }
      }

      // Validate Redis replication
      if (config.replication) {
        if (config.replication.numCacheClusters && config.replication.numCacheClusters > 6) {
          throw new Error('Maximum 6 cache clusters allowed in Redis replication group');
        }
        if (config.replication.numNodeGroups && config.replication.numNodeGroups > 500) {
          throw new Error('Maximum 500 node groups allowed in Redis replication group');
        }
      }
    } else if (config.engine === CacheEngine.MEMCACHED || config.engine?.startsWith('memcached')) {
      // Memcached-specific validations
      if (config.port && (config.port < 1024 || config.port > 65535)) {
        throw new Error('Memcached port must be between 1024 and 65535');
      }

      if (config.numCacheNodes && config.numCacheNodes > 40) {
        throw new Error('Maximum 40 cache nodes allowed for Memcached');
      }

      // Memcached doesn't support certain features
      if (config.replication) {
        throw new Error('Replication is not supported for Memcached');
      }
      if (config.clustering?.clusterModeEnabled) {
        throw new Error('Cluster mode is not supported for Memcached');
      }
      if (config.encryption?.inTransitEnabled) {
        console.warn('In-transit encryption is not supported for Memcached');
      }
    }

    // Validate node configuration
    if (config.numCacheNodes && config.numCacheNodes < 1) {
      throw new Error('Number of cache nodes must be at least 1');
    }

    // Validate availability zones
    if (config.availabilityZones && config.numCacheNodes) {
      if (config.availabilityZones.length > config.numCacheNodes) {
        throw new Error('Number of availability zones cannot exceed number of cache nodes');
      }
    }

    // Validate backup configuration
    if (config.backup) {
      if (config.backup.retentionPeriod < 0 || config.backup.retentionPeriod > 35) {
        throw new Error('Backup retention period must be between 0 and 35 days');
      }
    }

    // Validate snapshot configuration
    if (config.snapshot) {
      if (
        config.snapshot.snapshotRetentionLimit &&
        (config.snapshot.snapshotRetentionLimit < 0 || config.snapshot.snapshotRetentionLimit > 35)
      ) {
        throw new Error('Snapshot retention limit must be between 0 and 35 days');
      }
    }

    // Validate authentication
    if (config.authentication?.enabled) {
      if (config.engine === CacheEngine.MEMCACHED || config.engine?.startsWith('memcached')) {
        throw new Error('Authentication is not supported for Memcached');
      }

      if (config.authentication.users) {
        config.authentication.users.forEach((user, index) => {
          if (!user.userId || user.userId.trim().length === 0) {
            throw new Error(`User at index ${index} must have a user ID`);
          }
          if (!user.userName || user.userName.trim().length === 0) {
            throw new Error(`User '${user.userId}' must have a user name`);
          }
          if (!user.accessString || user.accessString.trim().length === 0) {
            throw new Error(`User '${user.userId}' must have an access string`);
          }
        });
      }

      if (config.authentication.userGroups) {
        config.authentication.userGroups.forEach((group, index) => {
          if (!group.userGroupId || group.userGroupId.trim().length === 0) {
            throw new Error(`User group at index ${index} must have a user group ID`);
          }
        });
      }
    }

    // Validate encryption
    if (config.encryption) {
      if (config.engine === CacheEngine.MEMCACHED || config.engine?.startsWith('memcached')) {
        if (config.encryption.atRestEnabled) {
          console.warn('Encryption at rest is not supported for Memcached');
        }
        if (config.encryption.inTransitEnabled) {
          console.warn('Encryption in transit is not supported for Memcached');
        }
      }
    }

    // Validate parameter group
    if (config.parameterGroup?.parameters) {
      config.parameterGroup.parameters.forEach((param, index) => {
        if (!param.name || param.name.trim().length === 0) {
          throw new Error(`Parameter at index ${index} must have a name`);
        }
        if (param.value === undefined || param.value === null) {
          throw new Error(`Parameter '${param.name}' must have a value`);
        }
      });
    }

    // Validate subnet configuration
    if (config.subnetIds && config.subnetIds.length < 2) {
      console.warn(
        'At least 2 subnets in different availability zones are recommended for high availability'
      );
    }

    // Provider-specific validations
    if (config.provider === CloudProvider.AWS) {
      // AWS-specific validations
      if (config.globalDatastore && config.engine !== CacheEngine.REDIS) {
        throw new Error('Global datastore is only supported for Redis on AWS');
      }
    } else if (config.provider === CloudProvider.AZURE) {
      // Azure-specific validations
      if (config.engine !== CacheEngine.REDIS && !config.engine?.startsWith('redis')) {
        throw new Error('Azure Cache for Redis only supports Redis engine');
      }
      if (config.clustering?.clusterModeEnabled) {
        console.warn('Redis clustering on Azure requires Premium tier');
      }
    } else if (config.provider === CloudProvider.GCP) {
      // GCP-specific validations
      if (config.dataTieringEnabled) {
        console.warn('Data tiering on GCP Memorystore requires specific instance types');
      }
    }
  }

  /**
   * Get cache output information
   */
  public getCacheOutput(): CacheOutput {
    return this.providerCache.getCacheOutput();
  }

  /**
   * Create cache parameter group
   */
  public createParameterGroup(name: string, family: string, parameters: CacheParameter[]): void {
    this.providerCache.createParameterGroup(name, family, parameters);
  }

  /**
   * Delete cache parameter group
   */
  public deleteParameterGroup(name: string): void {
    this.providerCache.deleteParameterGroup(name);
  }

  /**
   * Create cache subnet group
   */
  public createSubnetGroup(name: string, description: string, subnetIds: string[]): void {
    this.providerCache.createSubnetGroup(name, description, subnetIds);
  }

  /**
   * Delete cache subnet group
   */
  public deleteSubnetGroup(name: string): void {
    this.providerCache.deleteSubnetGroup(name);
  }

  /**
   * Create cache user
   */
  public createUser(user: CacheUser): void {
    this.providerCache.createUser(user);
  }

  /**
   * Delete cache user
   */
  public deleteUser(userId: string): void {
    this.providerCache.deleteUser(userId);
  }

  /**
   * Create cache user group
   */
  public createUserGroup(userGroup: CacheUserGroup): void {
    this.providerCache.createUserGroup(userGroup);
  }

  /**
   * Delete cache user group
   */
  public deleteUserGroup(userGroupId: string): void {
    this.providerCache.deleteUserGroup(userGroupId);
  }

  /**
   * Create snapshot
   */
  public async createSnapshot(snapshotName: string): Promise<void> {
    return this.providerCache.createSnapshot(snapshotName);
  }

  /**
   * Delete snapshot
   */
  public async deleteSnapshot(snapshotName: string): Promise<void> {
    return this.providerCache.deleteSnapshot(snapshotName);
  }

  /**
   * Reboot cache cluster
   */
  public async rebootCluster(nodeIds?: string[]): Promise<void> {
    return this.providerCache.rebootCluster(nodeIds);
  }

  /**
   * Modify cache cluster
   */
  public async modifyCluster(modifications: Partial<CacheConfig>): Promise<void> {
    return this.providerCache.modifyCluster(modifications);
  }

  /**
   * Scale cache cluster
   */
  public async scaleCluster(newNodeCount: number): Promise<void> {
    return this.providerCache.scaleCluster(newNodeCount);
  }

  /**
   * Get cache metrics
   */
  public async getCacheMetrics(): Promise<any> {
    return this.providerCache.getCacheMetrics();
  }

  /**
   * Flush cache data
   */
  public async flushCache(): Promise<void> {
    return this.providerCache.flushCache();
  }

  /**
   * Test cache connectivity
   */
  public async testConnectivity(): Promise<boolean> {
    return this.providerCache.testConnectivity();
  }
}
