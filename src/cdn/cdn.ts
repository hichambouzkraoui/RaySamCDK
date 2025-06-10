/**
 * Multi-Cloud CDK Library - CDN
 *
 * This file contains the main CDN class that abstracts
 * content delivery networks across AWS CloudFront, Azure CDN, and GCP Cloud CDN.
 */

import { Construct } from 'constructs';
import { BaseResource } from '../core/base-resource';
import { CloudProvider } from '../core/types';
import {
  CdnConfig,
  CdnOutput,
  InvalidationConfig,
  InvalidationOutput,
  DEFAULT_CDN_CONFIG,
} from './cdn-config';
import { DEFAULT_REGIONS } from '../core/instance-mappings';

// Provider-specific implementations
import { AwsCdn } from './providers/aws-cdn';
import { AzureCdn } from './providers/azure-cdn';
import { GcpCdn } from './providers/gcp-cdn';

/**
 * Multi-cloud CDN abstraction
 *
 * This class provides a unified interface for creating CDN distributions
 * across AWS CloudFront, Azure CDN, and GCP Cloud CDN.
 */
export class Cdn extends BaseResource {
  private providerCdn!: AwsCdn | AzureCdn | GcpCdn;
  private cdnOutput?: CdnOutput;

  constructor(scope: Construct, id: string, config: CdnConfig) {
    // Merge with defaults
    const mergedConfig = {
      ...DEFAULT_CDN_CONFIG,
      ...config,
      // Ensure region is set
      region: config.region || DEFAULT_REGIONS[config.provider],
      // Merge default cache behavior
      defaultCacheBehavior: {
        ...DEFAULT_CDN_CONFIG.defaultCacheBehavior,
        ...config.defaultCacheBehavior,
      },
    } as CdnConfig;

    super(scope, id, mergedConfig);
  }

  /**
   * Validates CDN-specific configuration
   */
  protected validateConfig(): void {
    super.validateConfig();

    // Get the config from the base class
    const config = this.config as CdnConfig;

    // Validate distribution name
    if (!config.distributionName) {
      throw new Error('Distribution name is required for CDN');
    }

    // Validate distribution name format (basic validation)
    const nameRegex = /^[a-zA-Z0-9][a-zA-Z0-9-]*[a-zA-Z0-9]$/;
    if (config.distributionName.length < 1 || config.distributionName.length > 128) {
      throw new Error('Distribution name must be between 1 and 128 characters');
    }

    if (!nameRegex.test(config.distributionName)) {
      throw new Error(
        'Distribution name must start and end with alphanumeric characters and contain only letters, numbers, and hyphens'
      );
    }

    // Validate origins
    if (!config.origins || config.origins.length === 0) {
      throw new Error('At least one origin is required for CDN distribution');
    }

    config.origins.forEach((origin, index) => {
      if (!origin.id) {
        throw new Error(`Origin ${index} must have an ID`);
      }
      if (!origin.domainName) {
        throw new Error(`Origin ${origin.id} must have a domain name`);
      }

      // Validate domain name format
      const domainRegex =
        /^[a-zA-Z0-9]([a-zA-Z0-9\-]{0,61}[a-zA-Z0-9])?(\.[a-zA-Z0-9]([a-zA-Z0-9\-]{0,61}[a-zA-Z0-9])?)*$/;
      if (!domainRegex.test(origin.domainName)) {
        throw new Error(`Invalid domain name format for origin ${origin.id}: ${origin.domainName}`);
      }
    });

    // Validate default cache behavior
    if (!config.defaultCacheBehavior) {
      throw new Error('Default cache behavior is required for CDN distribution');
    }

    if (!config.defaultCacheBehavior.targetOriginId) {
      throw new Error('Default cache behavior must have a target origin ID');
    }

    // Validate that target origin exists
    const targetOriginExists = config.origins.some(
      origin => origin.id === config.defaultCacheBehavior.targetOriginId
    );
    if (!targetOriginExists) {
      throw new Error(
        `Target origin ID ${config.defaultCacheBehavior.targetOriginId} not found in origins list`
      );
    }

    // Validate cache behaviors
    if (config.cacheBehaviors) {
      config.cacheBehaviors.forEach((behavior, index) => {
        if (!behavior.pathPattern) {
          throw new Error(`Cache behavior ${index} must have a path pattern`);
        }
        if (!behavior.targetOriginId) {
          throw new Error(`Cache behavior ${index} must have a target origin ID`);
        }

        // Validate that target origin exists
        const behaviorOriginExists = config.origins.some(
          origin => origin.id === behavior.targetOriginId
        );
        if (!behaviorOriginExists) {
          throw new Error(
            `Target origin ID ${behavior.targetOriginId} for cache behavior ${index} not found in origins list`
          );
        }
      });
    }

    // Validate custom error pages
    if (config.customErrorPages) {
      config.customErrorPages.forEach((errorPage, index) => {
        if (!errorPage.errorCode) {
          throw new Error(`Custom error page ${index} must have an error code`);
        }
        if (errorPage.errorCode < 400 || errorPage.errorCode > 599) {
          throw new Error(`Custom error page ${index} error code must be between 400 and 599`);
        }
      });
    }

    // Validate aliases (CNAMEs)
    if (config.aliases) {
      config.aliases.forEach((alias, index) => {
        const domainRegex =
          /^[a-zA-Z0-9]([a-zA-Z0-9\-]{0,61}[a-zA-Z0-9])?(\.[a-zA-Z0-9]([a-zA-Z0-9\-]{0,61}[a-zA-Z0-9])?)*$/;
        if (!domainRegex.test(alias)) {
          throw new Error(`Invalid alias domain name format at index ${index}: ${alias}`);
        }
      });
    }

    // Validate TTL values
    if (config.defaultCacheBehavior.ttl) {
      const ttl = config.defaultCacheBehavior.ttl;
      if (ttl.minTtl !== undefined && ttl.minTtl < 0) {
        throw new Error('Minimum TTL cannot be negative');
      }
      if (ttl.defaultTtl !== undefined && ttl.defaultTtl < 0) {
        throw new Error('Default TTL cannot be negative');
      }
      if (ttl.maxTtl !== undefined && ttl.maxTtl < 0) {
        throw new Error('Maximum TTL cannot be negative');
      }
      if (ttl.minTtl !== undefined && ttl.defaultTtl !== undefined && ttl.minTtl > ttl.defaultTtl) {
        throw new Error('Minimum TTL cannot be greater than default TTL');
      }
      if (ttl.defaultTtl !== undefined && ttl.maxTtl !== undefined && ttl.defaultTtl > ttl.maxTtl) {
        throw new Error('Default TTL cannot be greater than maximum TTL');
      }
    }
  }

  /**
   * Creates the provider-specific CDN distribution
   */
  protected createResource(): void {
    // Get the config from the base class
    const config = this.config as CdnConfig;

    // Create provider-specific CDN distribution
    switch (this.provider) {
      case CloudProvider.AWS:
        this.providerCdn = new AwsCdn(this, 'aws-cloudfront', config);
        break;

      case CloudProvider.AZURE:
        this.providerCdn = new AzureCdn(this, 'azure-cdn', config);
        break;

      case CloudProvider.GCP:
        this.providerCdn = new GcpCdn(this, 'gcp-cdn', config);
        break;

      default:
        throw new Error(`Unsupported provider: ${this.provider}`);
    }
  }

  /**
   * Get the provider-specific resource ID
   */
  public getResourceId(): string {
    return this.providerCdn.getResourceId();
  }

  /**
   * Get the provider-specific resource ARN/URI
   */
  public getResourceArn(): string {
    return this.providerCdn.getResourceArn();
  }

  /**
   * Get CDN distribution output information
   */
  public getCdnOutput(): CdnOutput {
    if (!this.cdnOutput) {
      this.cdnOutput = this.providerCdn.getCdnOutput();
    }
    return this.cdnOutput;
  }

  /**
   * Get the distribution ID
   */
  public getDistributionId(): string {
    return this.getCdnOutput().distributionId;
  }

  /**
   * Get the distribution name
   */
  public getDistributionName(): string {
    return this.getCdnOutput().distributionName;
  }

  /**
   * Get the distribution domain name
   */
  public getDomainName(): string {
    return this.getCdnOutput().domainName;
  }

  /**
   * Get the distribution ARN
   */
  public getDistributionArn(): string {
    return this.getCdnOutput().arn;
  }

  /**
   * Get the distribution status
   */
  public getStatus(): string {
    return this.getCdnOutput().status;
  }

  /**
   * Check if the distribution is enabled
   */
  public isEnabled(): boolean {
    return this.getCdnOutput().enabled;
  }

  /**
   * Get the distribution aliases
   */
  public getAliases(): string[] {
    return this.getCdnOutput().aliases;
  }

  /**
   * Create an invalidation
   */
  public createInvalidation(invalidationConfig: InvalidationConfig): InvalidationOutput {
    if ('createInvalidation' in this.providerCdn) {
      return (this.providerCdn as any).createInvalidation(invalidationConfig);
    } else {
      throw new Error(`Create invalidation operation not supported for provider ${this.provider}`);
    }
  }

  /**
   * Get invalidation status
   */
  public getInvalidationStatus(invalidationId: string): string {
    if ('getInvalidationStatus' in this.providerCdn) {
      return (this.providerCdn as any).getInvalidationStatus(invalidationId);
    } else {
      throw new Error(
        `Get invalidation status operation not supported for provider ${this.provider}`
      );
    }
  }

  /**
   * List invalidations
   */
  public listInvalidations(): InvalidationOutput[] {
    if ('listInvalidations' in this.providerCdn) {
      return (this.providerCdn as any).listInvalidations();
    } else {
      throw new Error(`List invalidations operation not supported for provider ${this.provider}`);
    }
  }

  /**
   * Get distribution metrics
   */
  public getMetrics(metricNames: string[], startTime: Date, endTime: Date): Promise<any> {
    if ('getMetrics' in this.providerCdn) {
      return (this.providerCdn as any).getMetrics(metricNames, startTime, endTime);
    } else {
      throw new Error(`Get metrics operation not supported for provider ${this.provider}`);
    }
  }

  /**
   * Update distribution configuration
   */
  public updateDistribution(newConfig: Partial<CdnConfig>): void {
    if ('updateDistribution' in this.providerCdn) {
      (this.providerCdn as any).updateDistribution(newConfig);
    } else {
      throw new Error(`Update distribution operation not supported for provider ${this.provider}`);
    }
  }

  /**
   * Enable/disable distribution
   */
  public setEnabled(enabled: boolean): void {
    if ('setEnabled' in this.providerCdn) {
      (this.providerCdn as any).setEnabled(enabled);
    } else {
      throw new Error(`Set enabled operation not supported for provider ${this.provider}`);
    }
  }
}

// Re-export types for convenience
export { CloudProvider } from '../core/types';
export {
  CdnConfig,
  CdnOutput,
  OriginType,
  ViewerProtocolPolicy,
  HttpMethod,
  PriceClass,
  InvalidationConfig,
  InvalidationOutput,
} from './cdn-config';
