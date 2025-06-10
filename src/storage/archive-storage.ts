import { Construct } from 'constructs';
import { BaseResource } from '../core/base-resource';
import { CloudProvider, BaseResourceConfig } from '../core/types';
import {
  ArchiveStorageConfig,
  ArchiveStorageOutput,
  ArchiveStorageType,
  ArchiveJobConfig,
  DEFAULT_ARCHIVE_STORAGE_CONFIG,
} from './archive-storage-config';
import { AwsArchiveStorage } from './providers/aws-archive-storage';
import { AzureArchiveStorage } from './providers/azure-archive-storage';
import { GcpArchiveStorage } from './providers/gcp-archive-storage';

/**
 * Multi-cloud archive storage service
 *
 * Provides unified archive storage capabilities across AWS Glacier,
 * Azure Archive Storage, and GCP Cloud Storage Nearline/Coldline.
 */
export class ArchiveStorage extends BaseResource {
  protected readonly config: ArchiveStorageConfig;
  private readonly providerArchiveStorage:
    | AwsArchiveStorage
    | AzureArchiveStorage
    | GcpArchiveStorage;

  constructor(scope: Construct, id: string, config: ArchiveStorageConfig) {
    // Create base resource config from archive storage config
    const baseConfig: BaseResourceConfig = {
      provider: config.provider,
      region: config.region,
      name: config.name,
      tags: config.tags,
    };

    super(scope, id, baseConfig);

    // Merge with default configuration
    this.config = {
      ...DEFAULT_ARCHIVE_STORAGE_CONFIG,
      ...config,
    };

    // Validate configuration
    this.validateArchiveStorageConfig(this.config);

    // Create provider-specific archive storage service
    switch (this.config.provider) {
      case CloudProvider.AWS:
        this.providerArchiveStorage = new AwsArchiveStorage(scope, `${id}-aws`, this.config);
        break;
      case CloudProvider.AZURE:
        this.providerArchiveStorage = new AzureArchiveStorage(scope, `${id}-azure`, this.config);
        break;
      case CloudProvider.GCP:
        this.providerArchiveStorage = new GcpArchiveStorage(scope, `${id}-gcp`, this.config);
        break;
      default:
        throw new Error(`Unsupported cloud provider: ${this.config.provider}`);
    }
  }

  /**
   * Create archive storage resources
   */
  protected createResource(): void {
    // Resources are created by provider-specific implementations
    console.log(`Archive storage container ${this.config.containerName} created successfully`);
  }

  /**
   * Get archive storage resource ID
   */
  public getResourceId(): string {
    const output = this.getArchiveStorageOutput();
    return output.containerId;
  }

  /**
   * Get archive storage resource ARN
   */
  public getResourceArn(): string {
    const output = this.getArchiveStorageOutput();
    return output.arn;
  }

  /**
   * Validate base resource configuration
   */
  protected validateConfig(): void {
    // Base validation is handled by validateArchiveStorageConfig
  }

  /**
   * Validate archive storage configuration
   */
  private validateArchiveStorageConfig(config: ArchiveStorageConfig): void {
    // Validate required fields
    if (!config.containerName || config.containerName.trim().length === 0) {
      throw new Error('Container name is required');
    }

    if (!config.region || config.region.trim().length === 0) {
      throw new Error('Region is required');
    }

    // Validate container name format
    const namePattern = /^[a-z0-9][a-z0-9-]*[a-z0-9]$/;
    if (!namePattern.test(config.containerName)) {
      throw new Error(
        'Container name must start and end with a letter or number and contain only lowercase letters, numbers, and hyphens'
      );
    }

    // Validate container name length
    if (config.containerName.length < 3 || config.containerName.length > 63) {
      throw new Error('Container name must be between 3 and 63 characters');
    }

    // Provider-specific validations
    if (config.provider === CloudProvider.AWS) {
      this.validateAwsConfig(config);
    } else if (config.provider === CloudProvider.AZURE) {
      this.validateAzureConfig(config);
    } else if (config.provider === CloudProvider.GCP) {
      this.validateGcpConfig(config);
    }

    // Validate minimum storage duration
    if (config.minimumStorageDuration !== undefined) {
      if (config.minimumStorageDuration < 0 || config.minimumStorageDuration > 365) {
        throw new Error('Minimum storage duration must be between 0 and 365 days');
      }
    }

    // Validate lifecycle configuration
    if (config.lifecycle?.rules) {
      config.lifecycle.rules.forEach((rule, index) => {
        if (!rule.id || rule.id.trim().length === 0) {
          throw new Error(`Lifecycle rule at index ${index} must have an ID`);
        }

        if (rule.transitions) {
          rule.transitions.forEach((transition, tIndex) => {
            if (!transition.days && !transition.date) {
              throw new Error(
                `Lifecycle transition at rule ${index}, transition ${tIndex} must specify either days or date`
              );
            }

            if (transition.days && transition.days < 0) {
              throw new Error(`Lifecycle transition days must be non-negative`);
            }
          });
        }
      });
    }

    // Validate retrieval configuration
    if (config.retrieval?.retrievalPolicy?.retrievalByteQuota !== undefined) {
      if (config.retrieval.retrievalPolicy.retrievalByteQuota < 0) {
        throw new Error('Retrieval byte quota must be non-negative');
      }
    }

    // Validate inventory configuration
    if (config.inventory?.enabled && !config.inventory.destination?.bucketName) {
      throw new Error('Inventory destination bucket name is required when inventory is enabled');
    }

    // Validate replication configuration
    if (config.replication?.enabled && !config.replication.destinationRegion) {
      throw new Error('Destination region is required when replication is enabled');
    }

    // Validate compliance configuration
    if (config.compliance?.retention?.retentionPeriod !== undefined) {
      if (
        config.compliance.retention.retentionPeriod < 1 ||
        config.compliance.retention.retentionPeriod > 36500
      ) {
        throw new Error('Retention period must be between 1 and 36500 days');
      }
    }

    // Validate multipart upload configuration
    if (config.multipartUpload) {
      if (
        config.multipartUpload.multipartThreshold &&
        config.multipartUpload.multipartThreshold < 5242880
      ) {
        throw new Error('Multipart threshold must be at least 5MB');
      }

      if (
        config.multipartUpload.multipartChunksize &&
        config.multipartUpload.multipartChunksize < 5242880
      ) {
        throw new Error('Multipart chunk size must be at least 5MB');
      }

      if (config.multipartUpload.maxConcurrency && config.multipartUpload.maxConcurrency < 1) {
        throw new Error('Max concurrency must be at least 1');
      }
    }
  }

  /**
   * Validate AWS-specific configuration
   */
  private validateAwsConfig(config: ArchiveStorageConfig): void {
    // Validate Glacier-specific settings
    if (
      config.archiveType === ArchiveStorageType.GLACIER ||
      config.archiveType === ArchiveStorageType.GLACIER_DEEP_ARCHIVE
    ) {
      // Validate vault name (AWS Glacier uses vaults)
      const vaultNamePattern = /^[a-zA-Z0-9][a-zA-Z0-9._-]*[a-zA-Z0-9]$/;
      if (!vaultNamePattern.test(config.containerName)) {
        throw new Error(
          'AWS Glacier vault name must start and end with alphanumeric characters and contain only letters, numbers, periods, hyphens, and underscores'
        );
      }
    }

    // Validate S3 Glacier storage classes
    if (
      config.archiveType === ArchiveStorageType.GLACIER_INSTANT_RETRIEVAL ||
      config.archiveType === ArchiveStorageType.GLACIER_FLEXIBLE_RETRIEVAL
    ) {
      // These are S3 storage classes, so bucket naming rules apply
      const bucketNamePattern = /^[a-z0-9][a-z0-9.-]*[a-z0-9]$/;
      if (!bucketNamePattern.test(config.containerName)) {
        throw new Error(
          'S3 bucket name must start and end with lowercase letters or numbers and contain only lowercase letters, numbers, periods, and hyphens'
        );
      }

      // Additional S3 bucket name validations
      if (config.containerName.includes('..')) {
        throw new Error('S3 bucket name cannot contain consecutive periods');
      }

      if (config.containerName.includes('.-') || config.containerName.includes('-.')) {
        throw new Error('S3 bucket name cannot contain periods adjacent to hyphens');
      }
    }

    // Validate notification configuration for AWS
    if (
      config.notifications?.topicArn &&
      !config.notifications.topicArn.startsWith('arn:aws:sns:')
    ) {
      throw new Error('AWS notification topic ARN must be a valid SNS topic ARN');
    }
  }

  /**
   * Validate Azure-specific configuration
   */
  private validateAzureConfig(config: ArchiveStorageConfig): void {
    // Validate Azure storage account naming rules
    const storageAccountPattern = /^[a-z0-9]{3,24}$/;
    if (!storageAccountPattern.test(config.containerName)) {
      throw new Error(
        'Azure storage account name must be 3-24 characters long and contain only lowercase letters and numbers'
      );
    }

    // Validate Azure-specific archive types
    const azureArchiveTypes = [
      ArchiveStorageType.AZURE_ARCHIVE,
      ArchiveStorageType.AZURE_COOL,
      ArchiveStorageType.AZURE_HOT,
    ];

    if (config.archiveType && !azureArchiveTypes.includes(config.archiveType)) {
      throw new Error(`Archive type ${config.archiveType} is not supported for Azure provider`);
    }

    // Validate minimum storage duration for Azure Archive
    if (
      config.archiveType === ArchiveStorageType.AZURE_ARCHIVE &&
      config.minimumStorageDuration !== undefined &&
      config.minimumStorageDuration < 180
    ) {
      throw new Error('Azure Archive storage has a minimum storage duration of 180 days');
    }

    // Validate Azure Cool storage minimum duration
    if (
      config.archiveType === ArchiveStorageType.AZURE_COOL &&
      config.minimumStorageDuration !== undefined &&
      config.minimumStorageDuration < 30
    ) {
      throw new Error('Azure Cool storage has a minimum storage duration of 30 days');
    }
  }

  /**
   * Validate GCP-specific configuration
   */
  private validateGcpConfig(config: ArchiveStorageConfig): void {
    // Validate GCP bucket naming rules
    const bucketNamePattern = /^[a-z0-9][a-z0-9._-]*[a-z0-9]$/;
    if (!bucketNamePattern.test(config.containerName)) {
      throw new Error(
        'GCP bucket name must start and end with lowercase letters or numbers and contain only lowercase letters, numbers, periods, hyphens, and underscores'
      );
    }

    // Additional GCP bucket name validations
    if (config.containerName.includes('..')) {
      throw new Error('GCP bucket name cannot contain consecutive periods');
    }

    if (config.containerName.startsWith('goog') || config.containerName.includes('google')) {
      throw new Error("GCP bucket name cannot start with 'goog' or contain 'google'");
    }

    // Validate GCP-specific archive types
    const gcpArchiveTypes = [
      ArchiveStorageType.NEARLINE,
      ArchiveStorageType.COLDLINE,
      ArchiveStorageType.ARCHIVE,
    ];

    if (config.archiveType && !gcpArchiveTypes.includes(config.archiveType)) {
      throw new Error(`Archive type ${config.archiveType} is not supported for GCP provider`);
    }

    // Validate minimum storage duration for GCP storage classes
    if (
      config.archiveType === ArchiveStorageType.NEARLINE &&
      config.minimumStorageDuration !== undefined &&
      config.minimumStorageDuration < 30
    ) {
      throw new Error('GCP Nearline storage has a minimum storage duration of 30 days');
    }

    if (
      config.archiveType === ArchiveStorageType.COLDLINE &&
      config.minimumStorageDuration !== undefined &&
      config.minimumStorageDuration < 90
    ) {
      throw new Error('GCP Coldline storage has a minimum storage duration of 90 days');
    }

    if (
      config.archiveType === ArchiveStorageType.ARCHIVE &&
      config.minimumStorageDuration !== undefined &&
      config.minimumStorageDuration < 365
    ) {
      throw new Error('GCP Archive storage has a minimum storage duration of 365 days');
    }
  }

  /**
   * Get archive storage output information
   */
  public getArchiveStorageOutput(): ArchiveStorageOutput {
    return this.providerArchiveStorage.getArchiveStorageOutput();
  }

  /**
   * Upload archive
   */
  public async uploadArchive(archiveData: Buffer | string, description?: string): Promise<string> {
    return this.providerArchiveStorage.uploadArchive(archiveData, description);
  }

  /**
   * Delete archive
   */
  public async deleteArchive(archiveId: string): Promise<void> {
    return this.providerArchiveStorage.deleteArchive(archiveId);
  }

  /**
   * Initiate archive retrieval job
   */
  public async initiateRetrievalJob(jobConfig: ArchiveJobConfig): Promise<string> {
    return this.providerArchiveStorage.initiateRetrievalJob(jobConfig);
  }

  /**
   * Get job status
   */
  public async getJobStatus(jobId: string): Promise<any> {
    return this.providerArchiveStorage.getJobStatus(jobId);
  }

  /**
   * Get job output
   */
  public async getJobOutput(jobId: string): Promise<any> {
    return this.providerArchiveStorage.getJobOutput(jobId);
  }

  /**
   * List archives
   */
  public async listArchives(marker?: string, limit?: number): Promise<any> {
    return this.providerArchiveStorage.listArchives(marker, limit);
  }

  /**
   * Initiate inventory job
   */
  public async initiateInventoryJob(): Promise<string> {
    return this.providerArchiveStorage.initiateInventoryJob();
  }

  /**
   * Set vault/container access policy
   */
  public async setAccessPolicy(policyDocument: string): Promise<void> {
    return this.providerArchiveStorage.setAccessPolicy(policyDocument);
  }

  /**
   * Get vault/container access policy
   */
  public async getAccessPolicy(): Promise<string> {
    return this.providerArchiveStorage.getAccessPolicy();
  }

  /**
   * Set vault/container notifications
   */
  public async setNotifications(notificationConfig: any): Promise<void> {
    return this.providerArchiveStorage.setNotifications(notificationConfig);
  }

  /**
   * Get vault/container notifications
   */
  public async getNotifications(): Promise<any> {
    return this.providerArchiveStorage.getNotifications();
  }

  /**
   * Get archive storage metrics
   */
  public async getStorageMetrics(): Promise<any> {
    return this.providerArchiveStorage.getStorageMetrics();
  }

  /**
   * Test archive storage connectivity
   */
  public async testConnectivity(): Promise<boolean> {
    return this.providerArchiveStorage.testConnectivity();
  }
}
