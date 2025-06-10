/**
 * Multi-Cloud CDK Library - Object Storage
 * 
 * This file contains the main ObjectStorage class that abstracts
 * object storage across AWS S3, Azure Blob Storage, and GCP Cloud Storage.
 */

import { Construct } from "constructs";
import { BaseResource } from "../core/base-resource";
import { CloudProvider } from "../core/types";
import { 
  ObjectStorageConfig, 
  ObjectStorageOutput, 
  DEFAULT_OBJECT_STORAGE_CONFIG 
} from "./object-storage-config";
import { DEFAULT_REGIONS } from "../core/instance-mappings";

// Provider-specific implementations
import { AwsObjectStorage } from "./providers/aws-object-storage";
import { AzureObjectStorage } from "./providers/azure-object-storage";
import { GcpObjectStorage } from "./providers/gcp-object-storage";

/**
 * Multi-cloud object storage abstraction
 * 
 * This class provides a unified interface for creating object storage
 * across AWS S3, Azure Blob Storage, and GCP Cloud Storage.
 */
export class ObjectStorage extends BaseResource {
  private providerStorage!: AwsObjectStorage | AzureObjectStorage | GcpObjectStorage;
  private storageOutput?: ObjectStorageOutput;

  constructor(scope: Construct, id: string, config: ObjectStorageConfig) {
    // Merge with defaults
    const mergedConfig = {
      ...DEFAULT_OBJECT_STORAGE_CONFIG,
      ...config,
      // Ensure region is set
      region: config.region || DEFAULT_REGIONS[config.provider]
    } as ObjectStorageConfig;

    super(scope, id, mergedConfig);
  }

  /**
   * Validates object storage-specific configuration
   */
  protected validateConfig(): void {
    super.validateConfig();
    
    // Get the config from the base class
    const config = this.config as ObjectStorageConfig;
    
    // Validate bucket name
    if (!config.bucketName) {
      throw new Error("Bucket name is required");
    }
    
    // Validate bucket name format (basic validation)
    const bucketNameRegex = /^[a-z0-9][a-z0-9\-]*[a-z0-9]$/;
    if (config.bucketName.length < 3 || config.bucketName.length > 63) {
      throw new Error("Bucket name must be between 3 and 63 characters");
    }
    
    if (!bucketNameRegex.test(config.bucketName)) {
      throw new Error("Bucket name must contain only lowercase letters, numbers, and hyphens");
    }
    
    // Validate lifecycle rules
    if (config.lifecycleRules) {
      config.lifecycleRules.forEach((rule, index) => {
        if (!rule.id) {
          throw new Error(`Lifecycle rule ${index} must have an ID`);
        }
        if (!rule.status) {
          throw new Error(`Lifecycle rule ${rule.id} must have a status`);
        }
      });
    }
    
    // Validate CORS rules
    if (config.cors?.rules) {
      config.cors.rules.forEach((rule, index) => {
        if (!rule.allowedOrigins?.length) {
          throw new Error(`CORS rule ${index} must have at least one allowed origin`);
        }
        if (!rule.allowedMethods?.length) {
          throw new Error(`CORS rule ${index} must have at least one allowed method`);
        }
      });
    }
  }

  /**
   * Creates the provider-specific object storage
   */
  protected createResource(): void {
    // Get the config from the base class
    const config = this.config as ObjectStorageConfig;

    // Create provider-specific storage
    switch (this.provider) {
      case CloudProvider.AWS:
        this.providerStorage = new AwsObjectStorage(this, "aws-s3", config);
        break;
        
      case CloudProvider.AZURE:
        this.providerStorage = new AzureObjectStorage(this, "azure-blob", config);
        break;
        
      case CloudProvider.GCP:
        this.providerStorage = new GcpObjectStorage(this, "gcp-storage", config);
        break;
        
      default:
        throw new Error(`Unsupported provider: ${this.provider}`);
    }
  }

  /**
   * Get the provider-specific resource ID
   */
  public getResourceId(): string {
    return this.providerStorage.getResourceId();
  }

  /**
   * Get the provider-specific resource ARN/URI
   */
  public getResourceArn(): string {
    return this.providerStorage.getResourceArn();
  }

  /**
   * Get object storage output information
   */
  public getStorageOutput(): ObjectStorageOutput {
    if (!this.storageOutput) {
      this.storageOutput = this.providerStorage.getStorageOutput();
    }
    return this.storageOutput;
  }

  /**
   * Get the bucket/container ID
   */
  public getBucketId(): string {
    return this.getStorageOutput().bucketId;
  }

  /**
   * Get the bucket/container name
   */
  public getBucketName(): string {
    return this.getStorageOutput().bucketName;
  }

  /**
   * Get the bucket/container ARN
   */
  public getBucketArn(): string {
    return this.getStorageOutput().arn;
  }

  /**
   * Get the domain name
   */
  public getDomainName(): string {
    return this.getStorageOutput().domainName;
  }

  /**
   * Get the website endpoint (if enabled)
   */
  public getWebsiteEndpoint(): string | undefined {
    return this.getStorageOutput().websiteEndpoint;
  }

  /**
   * Get the bucket URL
   */
  public getBucketUrl(): string {
    return this.getStorageOutput().url;
  }

  /**
   * Upload an object to the storage (conceptual - would need implementation)
   */
  public uploadObject(key: string, content: string | Buffer): void {
    if ('uploadObject' in this.providerStorage) {
      (this.providerStorage as any).uploadObject(key, content);
    } else {
      throw new Error(`Upload operation not supported for provider ${this.provider}`);
    }
  }

  /**
   * Download an object from the storage (conceptual - would need implementation)
   */
  public downloadObject(key: string): Promise<Buffer> {
    if ('downloadObject' in this.providerStorage) {
      return (this.providerStorage as any).downloadObject(key);
    } else {
      throw new Error(`Download operation not supported for provider ${this.provider}`);
    }
  }

  /**
   * Delete an object from the storage (conceptual - would need implementation)
   */
  public deleteObject(key: string): void {
    if ('deleteObject' in this.providerStorage) {
      (this.providerStorage as any).deleteObject(key);
    } else {
      throw new Error(`Delete operation not supported for provider ${this.provider}`);
    }
  }

  /**
   * List objects in the storage (conceptual - would need implementation)
   */
  public listObjects(prefix?: string): Promise<string[]> {
    if ('listObjects' in this.providerStorage) {
      return (this.providerStorage as any).listObjects(prefix);
    } else {
      throw new Error(`List operation not supported for provider ${this.provider}`);
    }
  }
}

// Re-export types for convenience
export { CloudProvider } from "../core/types";
export { ObjectStorageConfig, ObjectStorageOutput } from "./object-storage-config";
