/**
 * Multi-Cloud CDK Library - Base Resource
 * 
 * This file defines the base abstract class for all cloud resources
 * providing common functionality and interface.
 */

import { Construct } from "constructs";
import { BaseResourceConfig, CloudProvider } from "./types";

/**
 * Abstract base class for all multi-cloud resources
 * 
 * This class provides common functionality and enforces a consistent
 * interface across all cloud resource implementations.
 */
export abstract class BaseResource extends Construct {
  protected readonly config: BaseResourceConfig;
  protected readonly provider: CloudProvider;
  protected readonly region: string;
  protected readonly tags: Record<string, string>;
  protected readonly resourceName: string;

  constructor(scope: Construct, id: string, config: BaseResourceConfig) {
    super(scope, id);
    
    this.config = config;
    this.provider = config.provider;
    this.region = config.region;
    this.tags = config.tags || {};
    this.resourceName = config.name || id;
    
    // Add default tags
    this.tags["ManagedBy"] = "MultiCloudCDK";
    this.tags["Provider"] = this.provider;
    this.tags["Region"] = this.region;
    
    // Validate configuration
    this.validateConfig();
    
    // Create the actual cloud resource
    this.createResource();
  }

  /**
   * Validates the resource configuration
   * Override in subclasses for specific validation logic
   */
  protected validateConfig(): void {
    if (!this.provider) {
      throw new Error("Provider is required");
    }
    
    if (!this.region) {
      throw new Error("Region is required");
    }
    
    if (!Object.values(CloudProvider).includes(this.provider)) {
      throw new Error(`Unsupported provider: ${this.provider}`);
    }
  }

  /**
   * Abstract method to create the actual cloud resource
   * Must be implemented by subclasses
   */
  protected abstract createResource(): void;

  /**
   * Get the provider-specific resource identifier
   */
  public abstract getResourceId(): string;

  /**
   * Get the provider-specific resource ARN/URI/ID
   */
  public abstract getResourceArn(): string;

  /**
   * Get resource tags/labels
   */
  public getTags(): Record<string, string> {
    return { ...this.tags };
  }

  /**
   * Get the cloud provider
   */
  public getProvider(): CloudProvider {
    return this.provider;
  }

  /**
   * Get the region
   */
  public getRegion(): string {
    return this.region;
  }

  /**
   * Get the resource name
   */
  public getResourceName(): string {
    return this.resourceName;
  }

  /**
   * Add or update tags
   */
  public addTags(newTags: Record<string, string>): void {
    Object.assign(this.tags, newTags);
  }

  /**
   * Generate a provider-specific resource name
   * Ensures naming conventions are followed for each cloud provider
   */
  protected generateResourceName(baseName: string): string {
    const sanitizedName = baseName.toLowerCase().replace(/[^a-z0-9-]/g, "-");
    
    switch (this.provider) {
      case CloudProvider.AWS:
        // AWS allows alphanumeric and hyphens, max 255 chars
        return sanitizedName.substring(0, 255);
        
      case CloudProvider.AZURE:
        // Azure allows alphanumeric, hyphens, underscores, periods
        return sanitizedName.replace(/-/g, "_").substring(0, 80);
        
      case CloudProvider.GCP:
        // GCP allows lowercase letters, numbers, and hyphens
        return sanitizedName.substring(0, 63);
        
      default:
        return sanitizedName;
    }
  }

  /**
   * Get provider-specific default tags format
   */
  protected getProviderTags(): Record<string, string> {
    switch (this.provider) {
      case CloudProvider.AWS:
        // AWS uses Tags
        return this.tags;
        
      case CloudProvider.AZURE:
        // Azure uses tags (same format)
        return this.tags;
        
      case CloudProvider.GCP:
        // GCP uses labels (must be lowercase)
        const gcpLabels: Record<string, string> = {};
        Object.entries(this.tags).forEach(([key, value]) => {
          gcpLabels[key.toLowerCase().replace(/[^a-z0-9_-]/g, "_")] = 
            value.toLowerCase().replace(/[^a-z0-9_-]/g, "_");
        });
        return gcpLabels;
        
      default:
        return this.tags;
    }
  }
}
