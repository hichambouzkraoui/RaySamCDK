#!/usr/bin/env node
import { App, TerraformStack } from "cdktf";
import { Construct } from "constructs";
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
} from "../src";

class ArchiveStorageStack extends TerraformStack {
  constructor(scope: Construct, id: string) {
    super(scope, id);

    // AWS Glacier Examples
    const awsGlacierVault = new ArchiveStorage(this, "aws-glacier-vault", {
      provider: CloudProvider.AWS,
      region: "us-east-1",
      name: "aws-glacier-vault",
      containerName: "production-archive-vault",
      archiveType: ArchiveStorageType.GLACIER,
      storageClass: ArchiveStorageClass.GLACIER,
      description: "Production data archive vault for long-term storage",
      
      // Encryption configuration
      encryption: {
        enabled: true,
        type: ArchiveEncryptionType.KMS_MANAGED,
        kmsKeyId: "arn:aws:kms:us-east-1:123456789012:key/12345678-1234-1234-1234-123456789012",
        algorithm: ArchiveEncryptionAlgorithm.AES256
      },
      
      // Notification configuration
      notifications: {
        enabled: true,
        topicArn: "arn:aws:sns:us-east-1:123456789012:glacier-notifications",
        events: [
          ArchiveNotificationEvent.ARCHIVE_COMPLETED,
          ArchiveNotificationEvent.RETRIEVAL_COMPLETED,
          ArchiveNotificationEvent.INVENTORY_COMPLETED
        ],
        format: "JSON"
      },
      
      // Retrieval configuration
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
        },
        dataRetrievalPolicy: {
          bytesPerHour: 1073741824,
          freeTierActivated: true
        }
      },
      
      // Inventory configuration
      inventory: {
        enabled: true,
        frequency: ArchiveInventoryFrequency.DAILY,
        format: ArchiveInventoryFormat.CSV,
        destination: {
          bucketName: "glacier-inventory-bucket",
          prefix: "vault-inventories/",
          encryption: {
            enabled: true,
            type: ArchiveEncryptionType.KMS_MANAGED,
            algorithm: ArchiveEncryptionAlgorithm.AES256
          }
        }
      },
      
      // Monitoring configuration
      monitoring: {
        enabled: true,
        cloudWatchMetricsEnabled: true,
        logging: {
          accessLogging: true,
          logBucket: "glacier-access-logs",
          logPrefix: "vault-logs/"
        }
      },
      
      minimumStorageDuration: 90,
      earlyDeletionProtection: true,
      
      tags: {
        Environment: "production",
        Application: "data-archive",
        Team: "platform",
        CostCenter: "infrastructure"
      }
    });

    const awsGlacierDeepArchive = new ArchiveStorage(this, "aws-deep-archive", {
      provider: CloudProvider.AWS,
      region: "us-east-1",
      name: "aws-deep-archive",
      containerName: "compliance-deep-archive",
      archiveType: ArchiveStorageType.GLACIER_DEEP_ARCHIVE,
      storageClass: ArchiveStorageClass.DEEP_ARCHIVE,
      description: "Compliance and regulatory data archive for 7+ year retention",
      
      // Enhanced encryption for compliance
      encryption: {
        enabled: true,
        type: ArchiveEncryptionType.CUSTOMER_MANAGED,
        kmsKeyId: "arn:aws:kms:us-east-1:123456789012:key/compliance-key-id",
        algorithm: ArchiveEncryptionAlgorithm.AWS_KMS
      },
      
      // Compliance configuration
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
          retentionPeriod: 2555, // 7 years in days
          retentionMode: "COMPLIANCE"
        }
      },
      
      // Lifecycle management
      lifecycle: {
        enabled: true,
        rules: [
          {
            id: "compliance-lifecycle",
            status: ArchiveLifecycleRuleStatus.ENABLED,
            expiration: {
              days: 2555 // 7 years
            }
          }
        ]
      },
      
      minimumStorageDuration: 180,
      earlyDeletionProtection: true,
      
      tags: {
        Environment: "production",
        Application: "compliance-archive",
        Team: "legal",
        Compliance: "SOX-GDPR-HIPAA"
      }
    });

    const awsGlacierInstantRetrieval = new ArchiveStorage(this, "aws-instant-retrieval", {
      provider: CloudProvider.AWS,
      region: "us-east-1",
      name: "aws-instant-retrieval",
      containerName: "backup-instant-access",
      archiveType: ArchiveStorageType.GLACIER_INSTANT_RETRIEVAL,
      storageClass: ArchiveStorageClass.GLACIER_IR,
      description: "Backup data requiring immediate access",
      
      // Lifecycle transitions
      lifecycle: {
        enabled: true,
        rules: [
          {
            id: "backup-lifecycle",
            status: ArchiveLifecycleRuleStatus.ENABLED,
            transitions: [
              {
                days: 30,
                storageClass: ArchiveStorageClass.GLACIER
              },
              {
                days: 90,
                storageClass: ArchiveStorageClass.DEEP_ARCHIVE
              }
            ]
          }
        ]
      },
      
      minimumStorageDuration: 90,
      
      tags: {
        Environment: "production",
        Application: "backup",
        Team: "platform"
      }
    });

    // Azure Archive Storage Examples
    const azureArchiveStorage = new ArchiveStorage(this, "azure-archive", {
      provider: CloudProvider.AZURE,
      region: "East US",
      name: "azure-archive",
      containerName: "archivedata001",
      archiveType: ArchiveStorageType.AZURE_ARCHIVE,
      storageClass: ArchiveStorageClass.ARCHIVE,
      description: "Azure Archive tier for long-term data retention",
      
      // Encryption with customer-managed keys
      encryption: {
        enabled: true,
        type: ArchiveEncryptionType.CUSTOMER_MANAGED,
        kmsKeyId: "https://vault.azure.net/keys/archive-encryption-key/version",
        algorithm: ArchiveEncryptionAlgorithm.AES256
      },
      
      // Lifecycle management for Azure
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
      
      // Versioning and soft delete
      versioning: {
        enabled: true,
        versionExpiration: {
          noncurrentVersionExpirationDays: 365,
          noncurrentVersionTransitionDays: 30,
          noncurrentVersionStorageClass: ArchiveStorageClass.ARCHIVE
        }
      },
      
      // Monitoring with Azure Monitor
      monitoring: {
        enabled: true,
        cloudWatchMetricsEnabled: true,
        logging: {
          accessLogging: true,
          logFormat: "w3c-extended"
        }
      },
      
      minimumStorageDuration: 180,
      earlyDeletionProtection: true,
      
      tags: {
        environment: "production",
        application: "data-archive",
        team: "platform"
      }
    });

    const azureCoolStorage = new ArchiveStorage(this, "azure-cool", {
      provider: CloudProvider.AZURE,
      region: "East US",
      name: "azure-cool",
      containerName: "cooldata001",
      archiveType: ArchiveStorageType.AZURE_COOL,
      storageClass: ArchiveStorageClass.COOL,
      description: "Azure Cool tier for infrequently accessed data",
      
      // Cost optimization
      costOptimization: {
        intelligentTiering: true,
        storageClassAnalysis: {
          enabled: true,
          exportDestination: {
            bucketName: "storage-analytics",
            prefix: "cool-tier-analysis/",
            format: ArchiveInventoryFormat.CSV
          }
        }
      },
      
      minimumStorageDuration: 30,
      
      tags: {
        environment: "production",
        application: "backup",
        team: "platform"
      }
    });

    // GCP Cloud Storage Archive Examples
    const gcpArchiveStorage = new ArchiveStorage(this, "gcp-archive", {
      provider: CloudProvider.GCP,
      region: "us-central1",
      name: "gcp-archive",
      containerName: "production-archive-bucket",
      archiveType: ArchiveStorageType.ARCHIVE,
      storageClass: ArchiveStorageClass.ARCHIVE_GCP,
      description: "GCP Archive storage for long-term data retention",
      
      // Customer-managed encryption keys
      encryption: {
        enabled: true,
        type: ArchiveEncryptionType.CUSTOMER_MANAGED,
        kmsKeyId: "projects/my-project/locations/us-central1/keyRings/archive-ring/cryptoKeys/archive-key",
        algorithm: ArchiveEncryptionAlgorithm.AES256
      },
      
      // Lifecycle management
      lifecycle: {
        enabled: true,
        rules: [
          {
            id: "gcp-archive-lifecycle",
            status: ArchiveLifecycleRuleStatus.ENABLED,
            filter: {
              prefix: "archive/",
              objectSizeGreaterThan: 1048576 // 1MB
            },
            transitions: [
              {
                days: 30,
                storageClass: ArchiveStorageClass.NEARLINE
              },
              {
                days: 90,
                storageClass: ArchiveStorageClass.COLDLINE
              },
              {
                days: 365,
                storageClass: ArchiveStorageClass.ARCHIVE_GCP
              }
            ]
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
      
      // Versioning
      versioning: {
        enabled: true,
        versionExpiration: {
          noncurrentVersionExpirationDays: 730 // 2 years
        }
      },
      
      // Cost optimization with Autoclass
      costOptimization: {
        intelligentTiering: true, // Autoclass
        requesterPays: false
      },
      
      // Cross-region replication
      replication: {
        enabled: true,
        destinationRegion: "us-east1",
        destinationContainer: "archive-backup-bucket",
        crossRegionReplication: true
      },
      
      minimumStorageDuration: 365,
      earlyDeletionProtection: true,
      
      tags: {
        environment: "production",
        application: "data-archive",
        team: "platform"
      }
    });

    const gcpNearlineStorage = new ArchiveStorage(this, "gcp-nearline", {
      provider: CloudProvider.GCP,
      region: "us-central1",
      name: "gcp-nearline",
      containerName: "nearline-backup-bucket",
      archiveType: ArchiveStorageType.NEARLINE,
      storageClass: ArchiveStorageClass.NEARLINE,
      description: "GCP Nearline storage for monthly access patterns",
      
      minimumStorageDuration: 30,
      
      tags: {
        environment: "production",
        application: "backup",
        team: "platform"
      }
    });

    const gcpColdlineStorage = new ArchiveStorage(this, "gcp-coldline", {
      provider: CloudProvider.GCP,
      region: "us-central1",
      name: "gcp-coldline",
      containerName: "coldline-archive-bucket",
      archiveType: ArchiveStorageType.COLDLINE,
      storageClass: ArchiveStorageClass.COLDLINE,
      description: "GCP Coldline storage for quarterly access patterns",
      
      minimumStorageDuration: 90,
      
      tags: {
        environment: "production",
        application: "archive",
        team: "platform"
      }
    });

    // Output archive storage information
    console.log("\n=== Archive Storage Services ===");
    
    const awsGlacierOutput = awsGlacierVault.getArchiveStorageOutput();
    console.log(`\nAWS Glacier Vault: ${awsGlacierOutput.containerId}`);
    console.log(`Container Name: ${awsGlacierOutput.containerName}`);
    console.log(`Archive Type: ${awsGlacierOutput.archiveType}`);
    console.log(`Storage Class: ${awsGlacierOutput.storageClass}`);
    console.log(`Region: ${awsGlacierOutput.region}`);
    console.log(`Endpoint: ${awsGlacierOutput.endpoint}`);
    console.log(`ARN: ${awsGlacierOutput.arn}`);
    console.log(`Encrypted: ${awsGlacierOutput.encrypted}`);

    const awsDeepArchiveOutput = awsGlacierDeepArchive.getArchiveStorageOutput();
    console.log(`\nAWS Deep Archive: ${awsDeepArchiveOutput.containerId}`);
    console.log(`Container Name: ${awsDeepArchiveOutput.containerName}`);
    console.log(`Archive Type: ${awsDeepArchiveOutput.archiveType}`);
    console.log(`Storage Class: ${awsDeepArchiveOutput.storageClass}`);

    const azureArchiveOutput = azureArchiveStorage.getArchiveStorageOutput();
    console.log(`\nAzure Archive Storage: ${azureArchiveOutput.containerId}`);
    console.log(`Container Name: ${azureArchiveOutput.containerName}`);
    console.log(`Archive Type: ${azureArchiveOutput.archiveType}`);
    console.log(`Storage Class: ${azureArchiveOutput.storageClass}`);
    console.log(`Endpoint: ${azureArchiveOutput.endpoint}`);

    const gcpArchiveOutput = gcpArchiveStorage.getArchiveStorageOutput();
    console.log(`\nGCP Archive Storage: ${gcpArchiveOutput.containerId}`);
    console.log(`Container Name: ${gcpArchiveOutput.containerName}`);
    console.log(`Archive Type: ${gcpArchiveOutput.archiveType}`);
    console.log(`Storage Class: ${gcpArchiveOutput.storageClass}`);
    console.log(`Endpoint: ${gcpArchiveOutput.endpoint}`);

    // Demonstrate archive storage operations
    this.demonstrateArchiveOperations(awsGlacierVault, azureArchiveStorage, gcpArchiveStorage);
  }

  private async demonstrateArchiveOperations(
    awsArchive: ArchiveStorage, 
    azureArchive: ArchiveStorage, 
    gcpArchive: ArchiveStorage
  ) {
    console.log("\n=== Archive Storage Operations Demo ===");

    try {
      // Upload archives
      const awsArchiveId = await awsArchive.uploadArchive(
        Buffer.from("Important production data for long-term storage"),
        "Production database backup - 2024-01-15"
      );
      console.log(`✅ AWS: Uploaded archive ${awsArchiveId}`);

      const azureArchiveId = await azureArchive.uploadArchive(
        "Critical business documents and compliance data",
        "Compliance archive - Q4 2023"
      );
      console.log(`✅ Azure: Uploaded archive ${azureArchiveId}`);

      const gcpArchiveId = await gcpArchive.uploadArchive(
        Buffer.from("Historical analytics data and reports"),
        "Analytics archive - 2023 annual data"
      );
      console.log(`✅ GCP: Uploaded archive ${gcpArchiveId}`);

      // Initiate retrieval jobs
      const awsRetrievalJobId = await awsArchive.initiateRetrievalJob({
        jobType: ArchiveJobType.ARCHIVE_RETRIEVAL,
        archiveId: awsArchiveId,
        tier: ArchiveRetrievalTier.STANDARD,
        description: "Retrieve production backup for disaster recovery"
      });
      console.log(`📥 AWS: Initiated retrieval job ${awsRetrievalJobId}`);

      const azureRetrievalJobId = await azureArchive.initiateRetrievalJob({
        jobType: ArchiveJobType.ARCHIVE_RETRIEVAL,
        archiveId: azureArchiveId,
        tier: ArchiveRetrievalTier.STANDARD,
        description: "Retrieve compliance data for audit"
      });
      console.log(`📥 Azure: Initiated rehydration job ${azureRetrievalJobId}`);

      const gcpRetrievalJobId = await gcpArchive.initiateRetrievalJob({
        jobType: ArchiveJobType.ARCHIVE_RETRIEVAL,
        archiveId: gcpArchiveId,
        description: "Retrieve analytics data for reporting"
      });
      console.log(`📥 GCP: Initiated retrieval job ${gcpRetrievalJobId}`);

      // Check job status
      const awsJobStatus = await awsArchive.getJobStatus(awsRetrievalJobId);
      console.log(`📊 AWS Job Status: ${awsJobStatus.statusCode} - ${awsJobStatus.statusMessage}`);

      const azureJobStatus = await azureArchive.getJobStatus(azureRetrievalJobId);
      console.log(`📊 Azure Job Status: ${azureJobStatus.status} - ${azureJobStatus.statusMessage}`);

      const gcpJobStatus = await gcpArchive.getJobStatus(gcpRetrievalJobId);
      console.log(`📊 GCP Job Status: ${gcpJobStatus.status} - ${gcpJobStatus.statusMessage}`);

      // List archives
      const awsArchivesList = await awsArchive.listArchives(undefined, 10);
      console.log(`📋 AWS: Found ${awsArchivesList.archiveList.length} archives`);

      const azureArchivesList = await azureArchive.listArchives(undefined, 10);
      console.log(`📋 Azure: Found ${azureArchivesList.blobs.length} blobs`);

      const gcpArchivesList = await gcpArchive.listArchives(undefined, 10);
      console.log(`📋 GCP: Found ${gcpArchivesList.objects.length} objects`);

      // Initiate inventory jobs
      const awsInventoryJobId = await awsArchive.initiateInventoryJob();
      console.log(`📊 AWS: Initiated inventory job ${awsInventoryJobId}`);

      const azureInventoryJobId = await azureArchive.initiateInventoryJob();
      console.log(`📊 Azure: Initiated inventory job ${azureInventoryJobId}`);

      const gcpInventoryJobId = await gcpArchive.initiateInventoryJob();
      console.log(`📊 GCP: Initiated inventory job ${gcpInventoryJobId}`);

      // Get storage metrics
      const awsMetrics = await awsArchive.getStorageMetrics();
      console.log(`📈 AWS Metrics: ${awsMetrics.numberOfArchives} archives, ${(awsMetrics.sizeInBytes / 1024 / 1024 / 1024).toFixed(2)} GB`);

      const azureMetrics = await azureArchive.getStorageMetrics();
      console.log(`📈 Azure Metrics: ${azureMetrics.blobCount} blobs, ${(azureMetrics.totalSizeInBytes / 1024 / 1024 / 1024).toFixed(2)} GB`);

      const gcpMetrics = await gcpArchive.getStorageMetrics();
      console.log(`📈 GCP Metrics: ${gcpMetrics.objectCount} objects, ${(gcpMetrics.totalSizeInBytes / 1024 / 1024 / 1024).toFixed(2)} GB`);

      // Test connectivity
      const awsConnectivity = await awsArchive.testConnectivity();
      console.log(`🔗 AWS Connectivity: ${awsConnectivity ? 'OK' : 'Failed'}`);

      const azureConnectivity = await azureArchive.testConnectivity();
      console.log(`🔗 Azure Connectivity: ${azureConnectivity ? 'OK' : 'Failed'}`);

      const gcpConnectivity = await gcpArchive.testConnectivity();
      console.log(`🔗 GCP Connectivity: ${gcpConnectivity ? 'OK' : 'Failed'}`);

      // Access policy management
      const awsPolicy = await awsArchive.getAccessPolicy();
      console.log(`🔐 AWS: Retrieved access policy (${awsPolicy.length} characters)`);

      const azurePolicy = await azureArchive.getAccessPolicy();
      console.log(`🔐 Azure: Retrieved access policy (${azurePolicy.length} characters)`);

      const gcpPolicy = await gcpArchive.getAccessPolicy();
      console.log(`🔐 GCP: Retrieved IAM policy (${gcpPolicy.length} characters)`);

      // Notification management
      const awsNotifications = await awsArchive.getNotifications();
      console.log(`🔔 AWS: Notifications configured for ${awsNotifications.events.length} events`);

      const azureNotifications = await azureArchive.getNotifications();
      console.log(`🔔 Azure: Event Grid configured for ${azureNotifications.events.length} events`);

      const gcpNotifications = await gcpArchive.getNotifications();
      console.log(`🔔 GCP: Pub/Sub configured for ${gcpNotifications.events.length} events`);

    } catch (error) {
      console.error(`❌ Error in archive storage operations: ${error}`);
    }
  }
}

const app = new App();
new ArchiveStorageStack(app, "archive-storage-example");
app.synth();
