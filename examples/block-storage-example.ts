#!/usr/bin/env node
import { App, TerraformStack } from "cdktf";
import { Construct } from "constructs";
import { 
  BlockStorage, 
  CloudProvider,
  BlockStorageType,
  VolumeAttachmentConfig
} from "../src";

class BlockStorageStack extends TerraformStack {
  constructor(scope: Construct, id: string) {
    super(scope, id);

    // AWS EBS Examples
    const awsGp3Volume = new BlockStorage(this, "aws-gp3-volume", {
      provider: CloudProvider.AWS,
      region: "us-east-1",
      name: "aws-gp3-volume",
      volumeName: "production-app-data",
      volumeType: BlockStorageType.GP3,
      sizeGb: 500,
      iops: 5000,
      throughput: 250,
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
      deleteOnTermination: false,
      tags: {
        Environment: "production",
        Application: "web-app",
        Team: "platform"
      }
    });

    const awsIo2Volume = new BlockStorage(this, "aws-io2-volume", {
      provider: CloudProvider.AWS,
      region: "us-east-1",
      name: "aws-io2-volume",
      volumeName: "database-storage",
      volumeType: BlockStorageType.IO2,
      sizeGb: 1000,
      iops: 10000,
      availabilityZone: "us-east-1a",
      encryption: {
        enabled: true,
        kmsKeyId: "arn:aws:kms:us-east-1:123456789012:key/12345678-1234-1234-1234-123456789012"
      },
      multiAttach: false, // Database volumes typically don't need multi-attach
      deleteOnTermination: false,
      tags: {
        Environment: "production",
        Application: "database",
        Team: "data"
      }
    });

    const awsSt1Volume = new BlockStorage(this, "aws-st1-volume", {
      provider: CloudProvider.AWS,
      region: "us-east-1",
      name: "aws-st1-volume",
      volumeName: "log-archive-storage",
      volumeType: BlockStorageType.ST1,
      sizeGb: 2000,
      availabilityZone: "us-east-1b",
      encryption: {
        enabled: true
      },
      snapshot: {
        autoSnapshot: true,
        snapshotSchedule: {
          frequency: "weekly",
          dayOfWeek: 0, // Sunday
          hour: 1
        },
        retentionDays: 90
      },
      deleteOnTermination: true,
      tags: {
        Environment: "production",
        Application: "logging",
        Team: "platform"
      }
    });

    // Azure Managed Disks Examples
    const azurePremiumSsd = new BlockStorage(this, "azure-premium-ssd", {
      provider: CloudProvider.AZURE,
      region: "East US",
      name: "azure-premium-ssd",
      volumeName: "production-premium-disk",
      volumeType: BlockStorageType.PREMIUM_LRS,
      sizeGb: 512,
      availabilityZone: "1",
      encryption: {
        enabled: true,
        kmsKeyId: "https://vault.azure.net/keys/disk-encryption-key/version"
      },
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
        application: "web-app",
        team: "platform"
      }
    });

    const azureUltraSsd = new BlockStorage(this, "azure-ultra-ssd", {
      provider: CloudProvider.AZURE,
      region: "East US",
      name: "azure-ultra-ssd",
      volumeName: "high-performance-disk",
      volumeType: BlockStorageType.ULTRASSD_LRS,
      sizeGb: 1024,
      iops: 50000,
      throughput: 1000,
      availabilityZone: "1",
      encryption: {
        enabled: true,
        kmsKeyId: "https://vault.azure.net/keys/ultra-disk-key/version"
      },
      multiAttach: false,
      deleteOnTermination: false,
      tags: {
        environment: "production",
        application: "database",
        team: "data"
      }
    });

    const azureStandardSsd = new BlockStorage(this, "azure-standard-ssd", {
      provider: CloudProvider.AZURE,
      region: "East US",
      name: "azure-standard-ssd",
      volumeName: "development-disk",
      volumeType: BlockStorageType.STANDARDSSD_LRS,
      sizeGb: 256,
      encryption: {
        enabled: true
      },
      snapshot: {
        autoSnapshot: true,
        snapshotSchedule: {
          frequency: "weekly",
          dayOfWeek: 6, // Saturday
          hour: 2
        },
        retentionDays: 7
      },
      deleteOnTermination: true,
      tags: {
        environment: "development",
        application: "web-app",
        team: "development"
      }
    });

    // GCP Persistent Disk Examples
    const gcpBalancedDisk = new BlockStorage(this, "gcp-balanced-disk", {
      provider: CloudProvider.GCP,
      region: "us-central1",
      name: "gcp-balanced-disk",
      volumeName: "production-balanced-disk",
      volumeType: BlockStorageType.PD_BALANCED,
      sizeGb: 500,
      availabilityZone: "us-central1-a",
      encryption: {
        enabled: true,
        kmsKeyId: "projects/my-project/locations/us-central1/keyRings/disk-ring/cryptoKeys/disk-key"
      },
      snapshot: {
        autoSnapshot: true,
        snapshotSchedule: {
          frequency: "daily",
          hour: 4
        },
        retentionDays: 21
      },
      deleteOnTermination: false,
      tags: {
        environment: "production",
        application: "web-app",
        team: "platform"
      }
    });

    const gcpSsdDisk = new BlockStorage(this, "gcp-ssd-disk", {
      provider: CloudProvider.GCP,
      region: "us-central1",
      name: "gcp-ssd-disk",
      volumeName: "high-performance-ssd",
      volumeType: BlockStorageType.PD_SSD,
      sizeGb: 1000,
      availabilityZone: "us-central1-b",
      encryption: {
        enabled: true,
        kmsKeyId: "projects/my-project/locations/us-central1/keyRings/ssd-ring/cryptoKeys/ssd-key"
      },
      multiAttach: true, // Enable multi-writer for shared storage
      deleteOnTermination: false,
      tags: {
        environment: "production",
        application: "shared-storage",
        team: "platform"
      }
    });

    const gcpExtremeDisk = new BlockStorage(this, "gcp-extreme-disk", {
      provider: CloudProvider.GCP,
      region: "us-central1",
      name: "gcp-extreme-disk",
      volumeName: "extreme-performance-disk",
      volumeType: BlockStorageType.PD_EXTREME,
      sizeGb: 2000,
      iops: 80000,
      availabilityZone: "us-central1-c",
      encryption: {
        enabled: true,
        kmsKeyId: "projects/my-project/locations/us-central1/keyRings/extreme-ring/cryptoKeys/extreme-key"
      },
      deleteOnTermination: false,
      tags: {
        environment: "production",
        application: "database",
        team: "data"
      }
    });

    const gcpStandardDisk = new BlockStorage(this, "gcp-standard-disk", {
      provider: CloudProvider.GCP,
      region: "us-central1",
      name: "gcp-standard-disk",
      volumeName: "archive-storage",
      volumeType: BlockStorageType.PD_STANDARD,
      sizeGb: 5000,
      availabilityZone: "us-central1-a",
      encryption: {
        enabled: true
      },
      snapshot: {
        autoSnapshot: true,
        snapshotSchedule: {
          frequency: "monthly",
          dayOfMonth: 1,
          hour: 0
        },
        retentionDays: 365
      },
      deleteOnTermination: true,
      tags: {
        environment: "production",
        application: "archive",
        team: "platform"
      }
    });

    // Output block storage information
    console.log("\n=== Block Storage Services ===");
    
    const awsGp3Output = awsGp3Volume.getBlockStorageOutput();
    console.log(`\nAWS EBS GP3: ${awsGp3Output.volumeId}`);
    console.log(`Volume Type: ${awsGp3Output.volumeType}`);
    console.log(`Size: ${awsGp3Output.sizeGb} GB`);
    console.log(`IOPS: ${awsGp3Output.iops}`);
    console.log(`Throughput: ${awsGp3Output.throughput} MB/s`);
    console.log(`Encrypted: ${awsGp3Output.encrypted}`);
    console.log(`AZ: ${awsGp3Output.availabilityZone}`);

    const awsIo2Output = awsIo2Volume.getBlockStorageOutput();
    console.log(`\nAWS EBS IO2: ${awsIo2Output.volumeId}`);
    console.log(`Volume Type: ${awsIo2Output.volumeType}`);
    console.log(`Size: ${awsIo2Output.sizeGb} GB`);
    console.log(`IOPS: ${awsIo2Output.iops}`);

    const azurePremiumOutput = azurePremiumSsd.getBlockStorageOutput();
    console.log(`\nAzure Premium SSD: ${azurePremiumOutput.volumeId}`);
    console.log(`Volume Type: ${azurePremiumOutput.volumeType}`);
    console.log(`Size: ${azurePremiumOutput.sizeGb} GB`);
    console.log(`Encrypted: ${azurePremiumOutput.encrypted}`);

    const azureUltraOutput = azureUltraSsd.getBlockStorageOutput();
    console.log(`\nAzure Ultra SSD: ${azureUltraOutput.volumeId}`);
    console.log(`Volume Type: ${azureUltraOutput.volumeType}`);
    console.log(`Size: ${azureUltraOutput.sizeGb} GB`);
    console.log(`IOPS: ${azureUltraOutput.iops}`);
    console.log(`Throughput: ${azureUltraOutput.throughput} MB/s`);

    const gcpBalancedOutput = gcpBalancedDisk.getBlockStorageOutput();
    console.log(`\nGCP Balanced Disk: ${gcpBalancedOutput.volumeId}`);
    console.log(`Volume Type: ${gcpBalancedOutput.volumeType}`);
    console.log(`Size: ${gcpBalancedOutput.sizeGb} GB`);
    console.log(`Encrypted: ${gcpBalancedOutput.encrypted}`);

    const gcpExtremeOutput = gcpExtremeDisk.getBlockStorageOutput();
    console.log(`\nGCP Extreme Disk: ${gcpExtremeOutput.volumeId}`);
    console.log(`Volume Type: ${gcpExtremeOutput.volumeType}`);
    console.log(`Size: ${gcpExtremeOutput.sizeGb} GB`);
    console.log(`IOPS: ${gcpExtremeOutput.iops}`);

    // Demonstrate block storage operations
    this.demonstrateBlockStorageOperations(awsGp3Volume, azurePremiumSsd, gcpBalancedDisk);
  }

  private async demonstrateBlockStorageOperations(
    awsVolume: BlockStorage, 
    azureVolume: BlockStorage, 
    gcpVolume: BlockStorage
  ) {
    console.log("\n=== Block Storage Operations Demo ===");

    try {
      // Create snapshots
      const awsSnapshotId = await awsVolume.createSnapshot("production-backup-001");
      console.log(`✅ AWS: Created snapshot ${awsSnapshotId}`);

      const azureSnapshotId = await azureVolume.createSnapshot("azure-backup-001");
      console.log(`✅ Azure: Created snapshot ${azureSnapshotId}`);

      const gcpSnapshotId = await gcpVolume.createSnapshot("gcp-backup-001");
      console.log(`✅ GCP: Created snapshot ${gcpSnapshotId}`);

      // Resize volumes
      await awsVolume.resizeVolume(750);
      console.log("📈 AWS: Resized volume to 750 GB");

      await azureVolume.resizeVolume(1024);
      console.log("📈 Azure: Resized volume to 1024 GB");

      await gcpVolume.resizeVolume(750);
      console.log("📈 GCP: Resized volume to 750 GB");

      // Attach volumes to instances
      const awsAttachment: VolumeAttachmentConfig = {
        instanceId: "i-1234567890abcdef0",
        deviceName: "/dev/sdf",
        deleteOnTermination: false
      };

      await awsVolume.attachVolume(awsAttachment);
      console.log("🔗 AWS: Attached volume to instance");

      const azureAttachment: VolumeAttachmentConfig = {
        instanceId: "azure-vm-12345",
        deviceName: "1", // LUN number for Azure
        deleteOnTermination: false
      };

      await azureVolume.attachVolume(azureAttachment);
      console.log("🔗 Azure: Attached disk to VM");

      const gcpAttachment: VolumeAttachmentConfig = {
        instanceId: "gcp-instance-12345",
        deviceName: "persistent-disk-1",
        deleteOnTermination: false
      };

      await gcpVolume.attachVolume(gcpAttachment);
      console.log("🔗 GCP: Attached disk to instance");

      // Get volume metrics
      const awsMetrics = await awsVolume.getVolumeMetrics();
      console.log(`📊 AWS Metrics: Read IOPS=${awsMetrics.volumeReadOps.toFixed(0)}, Write IOPS=${awsMetrics.volumeWriteOps.toFixed(0)}`);

      const azureMetrics = await azureVolume.getVolumeMetrics();
      console.log(`📊 Azure Metrics: Read IOPS=${azureMetrics.diskReadOps.toFixed(0)}, Write IOPS=${azureMetrics.diskWriteOps.toFixed(0)}`);

      const gcpMetrics = await gcpVolume.getVolumeMetrics();
      console.log(`📊 GCP Metrics: Read Ops=${gcpMetrics.diskReadOpsCount.toFixed(0)}, Write Ops=${gcpMetrics.diskWriteOpsCount.toFixed(0)}`);

      // Test volume performance
      const awsPerformance = await awsVolume.testVolumePerformance();
      console.log(`🚀 AWS Performance: Read=${awsPerformance.readIops.toFixed(0)} IOPS, Write=${awsPerformance.writeIops.toFixed(0)} IOPS`);

      const azurePerformance = await azureVolume.testVolumePerformance();
      console.log(`🚀 Azure Performance: Read=${azurePerformance.readIops.toFixed(0)} IOPS, Write=${azurePerformance.writeIops.toFixed(0)} IOPS`);

      const gcpPerformance = await gcpVolume.testVolumePerformance();
      console.log(`🚀 GCP Performance: Read=${gcpPerformance.readIops.toFixed(0)} IOPS, Write=${gcpPerformance.writeIops.toFixed(0)} IOPS`);

      // Modify volume configurations
      await awsVolume.modifyVolume({
        iops: 6000,
        throughput: 300
      });
      console.log("⚙️ AWS: Modified volume IOPS and throughput");

      await azureVolume.modifyVolume({
        iops: 60000,
        throughput: 1200
      });
      console.log("⚙️ Azure: Modified Ultra SSD performance");

      await gcpVolume.modifyVolume({
        volumeType: BlockStorageType.PD_SSD
      });
      console.log("⚙️ GCP: Modified volume type (requires snapshot restore)");

      // Detach volumes
      await awsVolume.detachVolume();
      console.log("🔌 AWS: Detached volume from instance");

      await azureVolume.detachVolume();
      console.log("🔌 Azure: Detached disk from VM");

      await gcpVolume.detachVolume();
      console.log("🔌 GCP: Detached disk from instance");

      // Clean up snapshots
      await awsVolume.deleteSnapshot(awsSnapshotId);
      console.log("🗑️ AWS: Deleted snapshot");

      await azureVolume.deleteSnapshot(azureSnapshotId);
      console.log("🗑️ Azure: Deleted snapshot");

      await gcpVolume.deleteSnapshot(gcpSnapshotId);
      console.log("🗑️ GCP: Deleted snapshot");

    } catch (error) {
      console.error(`❌ Error in block storage operations: ${error}`);
    }
  }
}

const app = new App();
new BlockStorageStack(app, "block-storage-example");
app.synth();
