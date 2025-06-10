import { Construct } from 'constructs';
import { BaseResource } from '../core/base-resource';
import { CloudProvider, BaseResourceConfig } from '../core/types';
import {
  BlockStorageConfig,
  BlockStorageOutput,
  BlockStorageType,
  VolumeAttachmentConfig,
  DEFAULT_BLOCK_STORAGE_CONFIG,
} from './block-storage-config';
import { AwsBlockStorage } from './providers/aws-block-storage';
import { AzureBlockStorage } from './providers/azure-block-storage';
import { GcpBlockStorage } from './providers/gcp-block-storage';

/**
 * Multi-cloud block storage service
 *
 * Provides unified block storage capabilities across AWS EBS,
 * Azure Managed Disks, and GCP Persistent Disks.
 */
export class BlockStorage extends BaseResource {
  protected readonly config: BlockStorageConfig;
  private readonly providerBlockStorage: AwsBlockStorage | AzureBlockStorage | GcpBlockStorage;

  constructor(scope: Construct, id: string, config: BlockStorageConfig) {
    // Create base resource config from block storage config
    const baseConfig: BaseResourceConfig = {
      provider: config.provider,
      region: config.region,
      name: config.name,
      tags: config.tags,
    };

    super(scope, id, baseConfig);

    // Merge with default configuration
    this.config = {
      ...DEFAULT_BLOCK_STORAGE_CONFIG,
      ...config,
    };

    // Validate configuration
    this.validateBlockStorageConfig(this.config);

    // Create provider-specific block storage service
    switch (this.config.provider) {
      case CloudProvider.AWS:
        this.providerBlockStorage = new AwsBlockStorage(scope, `${id}-aws`, this.config);
        break;
      case CloudProvider.AZURE:
        this.providerBlockStorage = new AzureBlockStorage(scope, `${id}-azure`, this.config);
        break;
      case CloudProvider.GCP:
        this.providerBlockStorage = new GcpBlockStorage(scope, `${id}-gcp`, this.config);
        break;
      default:
        throw new Error(`Unsupported cloud provider: ${this.config.provider}`);
    }
  }

  /**
   * Create block storage resources
   */
  protected createResource(): void {
    // Resources are created by provider-specific implementations
    console.log(`Block storage volume ${this.config.volumeName} created successfully`);
  }

  /**
   * Get block storage resource ID
   */
  public getResourceId(): string {
    const output = this.getBlockStorageOutput();
    return output.volumeId;
  }

  /**
   * Get block storage resource ARN
   */
  public getResourceArn(): string {
    const output = this.getBlockStorageOutput();
    return output.arn;
  }

  /**
   * Validate base resource configuration
   */
  protected validateConfig(): void {
    // Base validation is handled by validateBlockStorageConfig
  }

  /**
   * Validate block storage configuration
   */
  private validateBlockStorageConfig(config: BlockStorageConfig): void {
    // Validate required fields
    if (!config.volumeName || config.volumeName.trim().length === 0) {
      throw new Error('Volume name is required');
    }

    if (!config.region || config.region.trim().length === 0) {
      throw new Error('Region is required');
    }

    if (!config.sizeGb || config.sizeGb <= 0) {
      throw new Error('Volume size must be greater than 0');
    }

    // Validate volume name format
    const namePattern = /^[a-zA-Z0-9][a-zA-Z0-9-_]*$/;
    if (!namePattern.test(config.volumeName)) {
      throw new Error(
        'Volume name must start with a letter or number and contain only letters, numbers, hyphens, and underscores'
      );
    }

    // Validate volume name length
    if (config.volumeName.length > 255) {
      throw new Error('Volume name cannot exceed 255 characters');
    }

    // Provider-specific validations
    if (config.provider === CloudProvider.AWS) {
      this.validateAwsConfig(config);
    } else if (config.provider === CloudProvider.AZURE) {
      this.validateAzureConfig(config);
    } else if (config.provider === CloudProvider.GCP) {
      this.validateGcpConfig(config);
    }

    // Validate IOPS configuration
    if (config.iops) {
      if (config.iops < 100 || config.iops > 64000) {
        throw new Error('IOPS must be between 100 and 64000');
      }

      // Check if volume type supports IOPS
      const iopsVolumeTypes = [
        BlockStorageType.IO1,
        BlockStorageType.IO2,
        BlockStorageType.GP3,
        BlockStorageType.ULTRASSD_LRS,
        BlockStorageType.PD_EXTREME,
      ];

      if (config.volumeType && !iopsVolumeTypes.includes(config.volumeType)) {
        console.warn(
          `IOPS configuration may not be supported for volume type: ${config.volumeType}`
        );
      }
    }

    // Validate throughput configuration
    if (config.throughput) {
      if (config.throughput < 125 || config.throughput > 1000) {
        throw new Error('Throughput must be between 125 and 1000 MB/s');
      }

      // Check if volume type supports throughput
      const throughputVolumeTypes = [BlockStorageType.GP3, BlockStorageType.ULTRASSD_LRS];

      if (config.volumeType && !throughputVolumeTypes.includes(config.volumeType)) {
        console.warn(
          `Throughput configuration may not be supported for volume type: ${config.volumeType}`
        );
      }
    }

    // Validate snapshot configuration
    if (config.snapshot?.snapshotSchedule) {
      const schedule = config.snapshot.snapshotSchedule;

      if (schedule.hour !== undefined && (schedule.hour < 0 || schedule.hour > 23)) {
        throw new Error('Snapshot schedule hour must be between 0 and 23');
      }

      if (schedule.dayOfWeek !== undefined && (schedule.dayOfWeek < 0 || schedule.dayOfWeek > 6)) {
        throw new Error('Snapshot schedule day of week must be between 0 and 6');
      }

      if (
        schedule.dayOfMonth !== undefined &&
        (schedule.dayOfMonth < 1 || schedule.dayOfMonth > 31)
      ) {
        throw new Error('Snapshot schedule day of month must be between 1 and 31');
      }
    }

    if (config.snapshot?.retentionDays !== undefined) {
      if (config.snapshot.retentionDays < 1 || config.snapshot.retentionDays > 365) {
        throw new Error('Snapshot retention days must be between 1 and 365');
      }
    }
  }

  /**
   * Validate AWS-specific configuration
   */
  private validateAwsConfig(config: BlockStorageConfig): void {
    // Validate EBS volume size limits
    const minSizes: Record<string, number> = {
      [BlockStorageType.GP2]: 1,
      [BlockStorageType.GP3]: 1,
      [BlockStorageType.IO1]: 4,
      [BlockStorageType.IO2]: 4,
      [BlockStorageType.ST1]: 125,
      [BlockStorageType.SC1]: 125,
    };

    const maxSizes: Record<string, number> = {
      [BlockStorageType.GP2]: 16384,
      [BlockStorageType.GP3]: 16384,
      [BlockStorageType.IO1]: 16384,
      [BlockStorageType.IO2]: 65536,
      [BlockStorageType.ST1]: 16384,
      [BlockStorageType.SC1]: 16384,
    };

    if (config.volumeType) {
      const minSize = minSizes[config.volumeType];
      const maxSize = maxSizes[config.volumeType];

      if (minSize && config.sizeGb < minSize) {
        throw new Error(`${config.volumeType} volumes must be at least ${minSize} GB`);
      }

      if (maxSize && config.sizeGb > maxSize) {
        throw new Error(`${config.volumeType} volumes cannot exceed ${maxSize} GB`);
      }
    }

    // Validate IOPS for AWS volume types
    if (config.iops && config.volumeType) {
      if (
        config.volumeType === BlockStorageType.IO1 ||
        config.volumeType === BlockStorageType.IO2
      ) {
        const maxIops = config.volumeType === BlockStorageType.IO2 ? 64000 : 32000;
        if (config.iops > maxIops) {
          throw new Error(`${config.volumeType} volumes cannot exceed ${maxIops} IOPS`);
        }

        // IOPS to size ratio validation
        const maxRatio = config.volumeType === BlockStorageType.IO2 ? 1000 : 50;
        if (config.iops > config.sizeGb * maxRatio) {
          throw new Error(
            `${config.volumeType} IOPS cannot exceed ${maxRatio}:1 ratio with volume size`
          );
        }
      }
    }
  }

  /**
   * Validate Azure-specific configuration
   */
  private validateAzureConfig(config: BlockStorageConfig): void {
    // Validate Azure Managed Disk size limits
    const minSizes: Record<string, number> = {
      [BlockStorageType.STANDARD_LRS]: 1,
      [BlockStorageType.STANDARDSSD_LRS]: 1,
      [BlockStorageType.PREMIUM_LRS]: 1,
      [BlockStorageType.ULTRASSD_LRS]: 4,
    };

    const maxSizes: Record<string, number> = {
      [BlockStorageType.STANDARD_LRS]: 32767,
      [BlockStorageType.STANDARDSSD_LRS]: 32767,
      [BlockStorageType.PREMIUM_LRS]: 32767,
      [BlockStorageType.ULTRASSD_LRS]: 65536,
    };

    if (config.volumeType) {
      const minSize = minSizes[config.volumeType];
      const maxSize = maxSizes[config.volumeType];

      if (minSize && config.sizeGb < minSize) {
        throw new Error(`${config.volumeType} disks must be at least ${minSize} GB`);
      }

      if (maxSize && config.sizeGb > maxSize) {
        throw new Error(`${config.volumeType} disks cannot exceed ${maxSize} GB`);
      }
    }

    // Ultra SSD specific validations
    if (config.volumeType === BlockStorageType.ULTRASSD_LRS) {
      if (config.iops && (config.iops < 2 || config.iops > 160000)) {
        throw new Error('Ultra SSD IOPS must be between 2 and 160000');
      }

      if (config.throughput && (config.throughput < 1 || config.throughput > 2000)) {
        throw new Error('Ultra SSD throughput must be between 1 and 2000 MB/s');
      }
    }

    // Multi-attach validation
    if (
      config.multiAttach &&
      config.volumeType !== BlockStorageType.PREMIUM_LRS &&
      config.volumeType !== BlockStorageType.ULTRASSD_LRS
    ) {
      throw new Error('Multi-attach is only supported for Premium SSD and Ultra SSD disks');
    }
  }

  /**
   * Validate GCP-specific configuration
   */
  private validateGcpConfig(config: BlockStorageConfig): void {
    // Validate GCP Persistent Disk size limits
    const minSizes: Record<string, number> = {
      [BlockStorageType.PD_STANDARD]: 10,
      [BlockStorageType.PD_BALANCED]: 10,
      [BlockStorageType.PD_SSD]: 10,
      [BlockStorageType.PD_EXTREME]: 500,
    };

    const maxSizes: Record<string, number> = {
      [BlockStorageType.PD_STANDARD]: 65536,
      [BlockStorageType.PD_BALANCED]: 65536,
      [BlockStorageType.PD_SSD]: 65536,
      [BlockStorageType.PD_EXTREME]: 65536,
    };

    if (config.volumeType) {
      const minSize = minSizes[config.volumeType];
      const maxSize = maxSizes[config.volumeType];

      if (minSize && config.sizeGb < minSize) {
        throw new Error(`${config.volumeType} disks must be at least ${minSize} GB`);
      }

      if (maxSize && config.sizeGb > maxSize) {
        throw new Error(`${config.volumeType} disks cannot exceed ${maxSize} GB`);
      }
    }

    // Extreme persistent disk specific validations
    if (config.volumeType === BlockStorageType.PD_EXTREME) {
      if (config.iops && (config.iops < 10000 || config.iops > 100000)) {
        throw new Error('Extreme persistent disk IOPS must be between 10000 and 100000');
      }

      if (!config.iops) {
        throw new Error('IOPS must be specified for Extreme persistent disks');
      }
    }

    // Multi-attach validation (called "multi-writer" in GCP)
    if (config.multiAttach) {
      const supportedTypes = [BlockStorageType.PD_SSD, BlockStorageType.PD_STANDARD];
      if (config.volumeType && !supportedTypes.includes(config.volumeType)) {
        throw new Error('Multi-writer is only supported for pd-ssd and pd-standard disks');
      }
    }
  }

  /**
   * Get block storage output information
   */
  public getBlockStorageOutput(): BlockStorageOutput {
    return this.providerBlockStorage.getBlockStorageOutput();
  }

  /**
   * Create snapshot
   */
  public async createSnapshot(snapshotName: string): Promise<string> {
    return this.providerBlockStorage.createSnapshot(snapshotName);
  }

  /**
   * Delete snapshot
   */
  public async deleteSnapshot(snapshotId: string): Promise<void> {
    return this.providerBlockStorage.deleteSnapshot(snapshotId);
  }

  /**
   * Resize volume
   */
  public async resizeVolume(newSizeGb: number): Promise<void> {
    if (newSizeGb <= this.config.sizeGb) {
      throw new Error('New size must be larger than current size');
    }
    return this.providerBlockStorage.resizeVolume(newSizeGb);
  }

  /**
   * Attach volume to instance
   */
  public async attachVolume(attachmentConfig: VolumeAttachmentConfig): Promise<void> {
    return this.providerBlockStorage.attachVolume(attachmentConfig);
  }

  /**
   * Detach volume from instance
   */
  public async detachVolume(): Promise<void> {
    return this.providerBlockStorage.detachVolume();
  }

  /**
   * Modify volume (change type, IOPS, throughput)
   */
  public async modifyVolume(modifications: Partial<BlockStorageConfig>): Promise<void> {
    return this.providerBlockStorage.modifyVolume(modifications);
  }

  /**
   * Get volume metrics
   */
  public async getVolumeMetrics(): Promise<any> {
    return this.providerBlockStorage.getVolumeMetrics();
  }

  /**
   * Test volume performance
   */
  public async testVolumePerformance(): Promise<any> {
    return this.providerBlockStorage.testVolumePerformance();
  }
}
