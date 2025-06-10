// Copyright (c) HashiCorp, Inc
// SPDX-License-Identifier: MPL-2.0

import { Testing } from "cdktf";
import "cdktf/lib/testing/adapters/jest";
import {
  Cache,
  CloudProvider,
} from "../../src";

describe("Cache", () => {
  describe("AWS ElastiCache", () => {
    it("should create basic AWS ElastiCache Redis cluster", () => {
      const synth = Testing.synthScope((scope) => {
        new Cache(scope, "test-aws-redis", {
          provider: CloudProvider.AWS,
          region: "us-east-1",
          clusterName: "test-redis-cluster",
          engine: "redis",
          nodeType: "cache.t3.micro",
          numCacheNodes: 1,
        });
      });

      expect(synth).toBeDefined();
    });

    it("should create AWS ElastiCache Redis with advanced configuration", () => {
      const synth = Testing.synthScope((scope) => {
        new Cache(scope, "test-aws-redis-advanced", {
          provider: CloudProvider.AWS,
          region: "us-west-2",
          clusterName: "prod-redis-cluster",
          engine: "redis",
          engineVersion: "7.0",
          nodeType: "cache.r6g.large",
          numCacheNodes: 3,
          replicationGroupId: "prod-redis-replication-group",
          description: "Production Redis cluster for caching",
          port: 6379,
          parameterGroupName: "default.redis7",
          subnetGroupName: "redis-subnet-group",
          securityGroupIds: ["sg-12345678"],
          maintenanceWindow: "sun:05:00-sun:06:00",
          snapshotRetentionLimit: 7,
          snapshotWindow: "03:00-04:00",
          automaticFailoverEnabled: true,
          multiAzEnabled: true,
          atRestEncryptionEnabled: true,
          transitEncryptionEnabled: true,
          authToken: "my-secure-auth-token",
          kmsKeyId: "arn:aws:kms:us-west-2:123456789012:key/12345678-1234-1234-1234-123456789012",
          logDeliveryConfigurations: [
            {
              destinationType: "cloudwatch-logs",
              destination: "redis-slow-log",
              logFormat: "json",
              logType: "slow-log",
            },
          ],
          tags: {
            Environment: "production",
            Application: "web-cache",
          },
        });
      });

      expect(synth).toBeDefined();
    });

    it("should create AWS ElastiCache Memcached cluster", () => {
      const synth = Testing.synthScope((scope) => {
        new Cache(scope, "test-aws-memcached", {
          provider: CloudProvider.AWS,
          region: "us-east-1",
          clusterName: "test-memcached-cluster",
          engine: "memcached",
          engineVersion: "1.6.17",
          nodeType: "cache.t3.medium",
          numCacheNodes: 2,
          port: 11211,
          azMode: "cross-az",
          preferredAvailabilityZones: ["us-east-1a", "us-east-1b"],
          parameterGroupName: "default.memcached1.6",
          subnetGroupName: "memcached-subnet-group",
          securityGroupIds: ["sg-87654321"],
          maintenanceWindow: "sun:06:00-sun:07:00",
          notificationTopicArn: "arn:aws:sns:us-east-1:123456789012:elasticache-notifications",
        });
      });

      expect(synth).toBeDefined();
    });
  });

  describe("Azure Cache for Redis", () => {
    it("should create basic Azure Cache for Redis", () => {
      const synth = Testing.synthScope((scope) => {
        new Cache(scope, "test-azure-redis", {
          provider: CloudProvider.AZURE,
          region: "East US",
          clusterName: "test-redis-cache",
          engine: "redis",
          skuName: "Basic",
          skuFamily: "C",
          skuCapacity: 1,
        });
      });

      expect(synth).toBeDefined();
    });

    it("should create Azure Cache for Redis with advanced configuration", () => {
      const synth = Testing.synthScope((scope) => {
        new Cache(scope, "test-azure-redis-advanced", {
          provider: CloudProvider.AZURE,
          region: "West Europe",
          clusterName: "prod-redis-cache",
          engine: "redis",
          skuName: "Premium",
          skuFamily: "P",
          skuCapacity: 2,
          redisVersion: "6",
          enableNonSslPort: false,
          minimumTlsVersion: "1.2",
          publicNetworkAccess: "Disabled",
          redisConfiguration: {
            maxmemoryReserved: "125",
            maxmemoryDelta: "125",
            maxmemoryPolicy: "allkeys-lru",
            maxfragmentationmemoryReserved: "125",
            maxclients: "1000",
            preferredDataArchiveAuthMethod: "ManagedIdentity",
            preferredDataPersistenceAuthMethod: "ManagedIdentity",
            zonalConfiguration: "cross-zone",
          },
          patchSchedule: [
            {
              dayOfWeek: "Sunday",
              startHourUtc: 2,
              maintenanceWindow: "PT5H",
            },
          ],
          privateEndpoint: {
            enabled: true,
            subnetId: "/subscriptions/sub-id/resourceGroups/rg/providers/Microsoft.Network/virtualNetworks/vnet/subnets/redis-subnet",
            privateDnsZoneId: "/subscriptions/sub-id/resourceGroups/rg/providers/Microsoft.Network/privateDnsZones/privatelink.redis.cache.windows.net",
          },
          backup: {
            enabled: true,
            frequency: "Daily",
            maxBackupCount: 7,
            storageConnectionString: "DefaultEndpointsProtocol=https;AccountName=backupstorage;AccountKey=key;EndpointSuffix=core.windows.net",
          },
          tags: {
            environment: "production",
            application: "session-store",
          },
        });
      });

      expect(synth).toBeDefined();
    });

    it("should create Azure Cache for Redis with clustering", () => {
      const synth = Testing.synthScope((scope) => {
        new Cache(scope, "test-azure-redis-cluster", {
          provider: CloudProvider.AZURE,
          region: "East US",
          clusterName: "clustered-redis-cache",
          engine: "redis",
          skuName: "Premium",
          skuFamily: "P",
          skuCapacity: 3,
          enableClustering: true,
          shardCount: 3,
          replicasPerMaster: 1,
          zones: ["1", "2", "3"],
          subnetId: "/subscriptions/sub-id/resourceGroups/rg/providers/Microsoft.Network/virtualNetworks/vnet/subnets/redis-subnet",
          staticIP: "10.0.1.100",
        });
      });

      expect(synth).toBeDefined();
    });
  });

  describe("GCP Memorystore", () => {
    it("should create basic GCP Memorystore Redis instance", () => {
      const synth = Testing.synthScope((scope) => {
        new Cache(scope, "test-gcp-redis", {
          provider: CloudProvider.GCP,
          region: "us-central1",
          clusterName: "test-redis-instance",
          engine: "redis",
          tier: "BASIC",
          memorySizeGb: 1,
          redisVersion: "REDIS_7_0",
        });
      });

      expect(synth).toBeDefined();
    });

    it("should create GCP Memorystore Redis with advanced configuration", () => {
      const synth = Testing.synthScope((scope) => {
        new Cache(scope, "test-gcp-redis-advanced", {
          provider: CloudProvider.GCP,
          region: "europe-west1",
          clusterName: "prod-redis-instance",
          engine: "redis",
          tier: "STANDARD_HA",
          memorySizeGb: 5,
          redisVersion: "REDIS_7_0",
          displayName: "Production Redis Instance",
          locationId: "europe-west1-b",
          alternativeLocationId: "europe-west1-c",
          authorizedNetwork: "projects/my-project/global/networks/default",
          connectMode: "DIRECT_PEERING",
          reservedIpRange: "10.0.0.0/29",
          redisConfigs: {
            maxmemoryPolicy: "allkeys-lru",
            notifyKeyspaceEvents: "Ex",
            timeout: "300",
            tcpKeepalive: "60",
          },
          maintenancePolicy: {
            weeklyMaintenanceWindow: [
              {
                day: "SUNDAY",
                startTime: {
                  hours: 2,
                  minutes: 0,
                },
                duration: "PT4H",
              },
            ],
          },
          persistenceConfig: {
            persistenceMode: "RDB",
            rdbSnapshotPeriod: "TWENTY_FOUR_HOURS",
            rdbSnapshotStartTime: "2023-01-01T02:00:00Z",
          },
          transitEncryptionMode: "SERVER_AUTHENTICATION",
          authEnabled: true,
          customerManagedKey: "projects/my-project/locations/europe-west1/keyRings/redis-ring/cryptoKeys/redis-key",
          labels: {
            environment: "production",
            application: "session-cache",
            team: "backend",
          },
        });
      });

      expect(synth).toBeDefined();
    });

    it("should create GCP Memorystore Memcached instance", () => {
      const synth = Testing.synthScope((scope) => {
        new Cache(scope, "test-gcp-memcached", {
          provider: CloudProvider.GCP,
          region: "us-central1",
          clusterName: "test-memcached-instance",
          engine: "memcached",
          nodeCount: 2,
          cpuCount: 1,
          memorySizeGb: 1,
          memcachedVersion: "MEMCACHED_1_6_15",
          zones: ["us-central1-a", "us-central1-b"],
          authorizedNetwork: "projects/my-project/global/networks/default",
          memcachedParameters: {
            params: {
              "listen-backlog": "2048",
              "disable-flush-all": "true",
              "max-item-size": "8388608",
            },
          },
          maintenancePolicy: {
            weeklyMaintenanceWindow: [
              {
                day: "SATURDAY",
                startTime: {
                  hours: 3,
                  minutes: 0,
                },
                duration: "PT2H",
              },
            ],
          },
        });
      });

      expect(synth).toBeDefined();
    });
  });

  describe("Validation", () => {
    it("should throw error for invalid cluster name", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new Cache(scope, "test-invalid-name", {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            clusterName: "invalid..cluster..name",
            engine: "redis",
            nodeType: "cache.t3.micro",
            numCacheNodes: 1,
          });
        });
      }).toThrow("Cluster name must contain only alphanumeric characters and hyphens");
    });

    it("should throw error for missing cluster name", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new Cache(scope, "test-missing-name", {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            clusterName: "",
            engine: "redis",
            nodeType: "cache.t3.micro",
            numCacheNodes: 1,
          });
        });
      }).toThrow("Cluster name is required");
    });

    it("should throw error for invalid engine", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new Cache(scope, "test-invalid-engine", {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            clusterName: "test-cluster",
            engine: "invalid-engine",
            nodeType: "cache.t3.micro",
            numCacheNodes: 1,
          });
        });
      }).toThrow("Unsupported cache engine");
    });

    it("should throw error for invalid node count", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new Cache(scope, "test-invalid-nodes", {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            clusterName: "test-cluster",
            engine: "redis",
            nodeType: "cache.t3.micro",
            numCacheNodes: 0,
          });
        });
      }).toThrow("Number of cache nodes must be greater than 0");
    });

    it("should validate Redis cluster mode requirements", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new Cache(scope, "test-invalid-cluster-mode", {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            clusterName: "test-cluster",
            engine: "redis",
            nodeType: "cache.t3.micro",
            numCacheNodes: 5, // Invalid for Redis without cluster mode
          });
        });
      }).toThrow("Redis clusters without cluster mode can only have 1 node");
    });

    it("should validate memory size", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new Cache(scope, "test-invalid-memory", {
            provider: CloudProvider.GCP,
            region: "us-central1",
            clusterName: "test-redis-instance",
            engine: "redis",
            tier: "BASIC",
            memorySizeGb: 0,
            redisVersion: "REDIS_7_0",
          });
        });
      }).toThrow("Memory size must be greater than 0");
    });

    it("should validate Azure SKU configuration", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new Cache(scope, "test-invalid-sku", {
            provider: CloudProvider.AZURE,
            region: "East US",
            clusterName: "test-redis-cache",
            engine: "redis",
            skuName: "Premium",
            skuFamily: "C", // Invalid family for Premium
            skuCapacity: 1,
          });
        });
      }).toThrow("Premium SKU must use family P");
    });
  });

  describe("Cross-Provider Consistency", () => {
    it("should maintain consistent interface across providers", () => {
      const configs = [
        {
          provider: CloudProvider.AWS,
          region: "us-east-1",
          clusterName: "aws-redis-cluster",
          engine: "redis",
          nodeType: "cache.t3.micro",
          numCacheNodes: 1,
        },
        {
          provider: CloudProvider.AZURE,
          region: "East US",
          clusterName: "azure-redis-cache",
          engine: "redis",
          skuName: "Basic",
          skuFamily: "C",
          skuCapacity: 1,
        },
        {
          provider: CloudProvider.GCP,
          region: "us-central1",
          clusterName: "gcp-redis-instance",
          engine: "redis",
          tier: "BASIC",
          memorySizeGb: 1,
          redisVersion: "REDIS_7_0",
        },
      ];

      configs.forEach((config, index) => {
        const synth = Testing.synthScope((scope) => {
          return new Cache(scope, `test-cache-${index}`, config);
        });

        expect(synth).toBeDefined();
      });
    });

    it("should handle cache engines consistently", () => {
      const engines = ["redis", "memcached"];

      engines.forEach((engine, index) => {
        const awsConfig = {
          provider: CloudProvider.AWS,
          region: "us-east-1",
          clusterName: `aws-${engine}-cluster`,
          engine,
          nodeType: "cache.t3.micro",
          numCacheNodes: 1,
        };

        const synth = Testing.synthScope((scope) => {
          return new Cache(scope, `test-${engine}-${index}`, awsConfig);
        });

        expect(synth).toBeDefined();
      });
    });

    it("should handle performance tiers consistently", () => {
      const performanceTiers = {
        [CloudProvider.AWS]: [
          { nodeType: "cache.t3.micro", numCacheNodes: 1 },
          { nodeType: "cache.r6g.large", numCacheNodes: 1 },
        ],
        [CloudProvider.AZURE]: [
          { skuName: "Basic", skuFamily: "C", skuCapacity: 1 },
          { skuName: "Premium", skuFamily: "P", skuCapacity: 2 },
        ],
        [CloudProvider.GCP]: [
          { tier: "BASIC", memorySizeGb: 1 },
          { tier: "STANDARD_HA", memorySizeGb: 5 },
        ],
      };

      Object.entries(performanceTiers).forEach(([provider, configs]) => {
        configs.forEach((config, index) => {
          const synth = Testing.synthScope((scope) => {
            const baseConfig = {
              provider: provider as CloudProvider,
              region: provider === CloudProvider.AZURE ? "East US" : 
                     provider === CloudProvider.GCP ? "us-central1" : "us-east-1",
              clusterName: `test-${provider}-${index}`,
              engine: "redis",
            };

            const fullConfig = {
              ...baseConfig,
              ...config,
              ...(provider === CloudProvider.GCP && { redisVersion: "REDIS_7_0" }),
            };

            return new Cache(scope, `test-${provider}-${index}`, fullConfig);
          });

          expect(synth).toBeDefined();
        });
      });
    });
  });
});
