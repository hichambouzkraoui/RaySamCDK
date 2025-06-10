/**
 * Multi-Cloud CDK Library - Notification Service
 *
 * This file contains the main Notification class that abstracts
 * notification services across AWS SNS, Azure Service Bus/Event Grid, and GCP Cloud Pub/Sub.
 */

import { Construct } from 'constructs';
import { BaseResource } from '../core/base-resource';
import { CloudProvider } from '../core/types';
import {
  NotificationConfig,
  NotificationOutput,
  SubscriptionOutput,
  MessageConfig,
  NotificationSubscriptionConfig,
  NotificationType,
  SubscriptionProtocol,
  DEFAULT_NOTIFICATION_CONFIG,
} from './notification-config';
import { DEFAULT_REGIONS } from '../core/instance-mappings';

// Provider-specific implementations
import { AwsNotification } from './providers/aws-notification';
import { AzureNotification } from './providers/azure-notification';
import { GcpNotification } from './providers/gcp-notification';

/**
 * Multi-cloud notification service abstraction
 *
 * This class provides a unified interface for notification services across:
 * - AWS SNS (Simple Notification Service)
 * - Azure Service Bus and Event Grid
 * - GCP Cloud Pub/Sub
 */
export class Notification extends BaseResource {
  private providerNotification!: AwsNotification | AzureNotification | GcpNotification;

  constructor(scope: Construct, id: string, config: NotificationConfig) {
    // Merge with default configuration
    const mergedConfig = { ...DEFAULT_NOTIFICATION_CONFIG, ...config };

    super(scope, id, mergedConfig);
  }

  /**
   * Validates the notification configuration
   */
  protected validateConfig(): void {
    super.validateConfig();

    // Get the config from the base class
    const config = this.config as NotificationConfig;
    // Validate topic name
    if (!config.topicName || config.topicName.trim().length === 0) {
      throw new Error('Topic name is required');
    }

    // Validate topic name format
    if (!/^[a-zA-Z0-9_-]+$/.test(config.topicName)) {
      throw new Error(
        'Topic name can only contain alphanumeric characters, hyphens, and underscores'
      );
    }

    // Validate topic name length
    if (config.topicName.length > 256) {
      throw new Error('Topic name cannot exceed 256 characters');
    }

    // Validate FIFO topic name (AWS specific)
    if (config.notificationType === NotificationType.FIFO_TOPIC) {
      if (!config.topicName.endsWith('.fifo')) {
        throw new Error("FIFO topic names must end with '.fifo'");
      }
    }

    // Validate region support
    const supportedRegions = DEFAULT_REGIONS[this.provider];
    if (!supportedRegions.includes(config.region)) {
      throw new Error(`Region ${config.region} is not supported for provider ${this.provider}`);
    }

    // Validate subscriptions
    if (config.subscriptions) {
      config.subscriptions.forEach((subscription, index) => {
        if (!subscription.name || subscription.name.trim().length === 0) {
          throw new Error(`Subscription ${index} name is required`);
        }
        // Endpoint is not required for pull subscriptions (GCP) or certain protocols
        if (
          subscription.protocol !== SubscriptionProtocol.PULL &&
          (!subscription.endpoint || subscription.endpoint.trim().length === 0)
        ) {
          throw new Error(`Subscription ${index} endpoint is required`);
        }
      });
    }

    // Validate message size
    if (config.maxMessageSize && config.maxMessageSize > 262144) {
      throw new Error('Maximum message size cannot exceed 256 KB (262144 bytes)');
    }

    // Provider-specific validations
    this.validateProviderSpecificConfig(config);
  }

  /**
   * Validates provider-specific configuration
   */
  private validateProviderSpecificConfig(config: NotificationConfig): void {
    switch (this.provider) {
      case CloudProvider.AWS:
        this.validateAwsConfig(config);
        break;
      case CloudProvider.AZURE:
        this.validateAzureConfig(config);
        break;
      case CloudProvider.GCP:
        this.validateGcpConfig(config);
        break;
    }
  }

  /**
   * Validates AWS-specific configuration
   */
  private validateAwsConfig(config: NotificationConfig): void {
    // AWS SNS topic name validation
    if (config.topicName.length > 256) {
      throw new Error('AWS SNS topic name cannot exceed 256 characters');
    }

    // Validate FIFO configuration
    if (config.notificationType === NotificationType.FIFO_TOPIC) {
      if (!config.fifoConfig?.enabled) {
        throw new Error('FIFO configuration must be enabled for FIFO topics');
      }
    }
  }

  /**
   * Validates Azure-specific configuration
   */
  private validateAzureConfig(config: NotificationConfig): void {
    // Azure Service Bus topic name validation
    if (config.topicName.length > 260) {
      throw new Error('Azure Service Bus topic name cannot exceed 260 characters');
    }

    // Validate Event Grid configuration
    if (config.notificationType === NotificationType.EVENT_GRID) {
      if (!config.eventGridConfig) {
        console.warn('Event Grid configuration is recommended for Event Grid topics');
      }
    }

    // Validate Service Bus configuration
    if (config.notificationType === NotificationType.SERVICE_BUS) {
      if (!config.serviceBusConfig) {
        console.warn('Service Bus configuration is recommended for Service Bus topics');
      }
    }
  }

  /**
   * Validates GCP-specific configuration
   */
  private validateGcpConfig(config: NotificationConfig): void {
    // GCP Pub/Sub topic name validation
    if (config.topicName.length > 255) {
      throw new Error('GCP Pub/Sub topic name cannot exceed 255 characters');
    }

    // Topic name must start with a letter
    if (!/^[a-zA-Z]/.test(config.topicName)) {
      throw new Error('GCP Pub/Sub topic name must start with a letter');
    }
  }

  /**
   * Creates the provider-specific notification service
   */
  protected createResource(): void {
    // Get the config from the base class
    const config = this.config as NotificationConfig;

    // Create provider-specific notification service
    switch (this.provider) {
      case CloudProvider.AWS:
        this.providerNotification = new AwsNotification(this, 'aws-sns', config);
        break;

      case CloudProvider.AZURE:
        this.providerNotification = new AzureNotification(this, 'azure-notification', config);
        break;

      case CloudProvider.GCP:
        this.providerNotification = new GcpNotification(this, 'gcp-pubsub', config);
        break;

      default:
        throw new Error(`Unsupported provider: ${this.provider}`);
    }

    // Call createResource on the provider implementation
    this.providerNotification.createResource();
  }

  /**
   * Get the provider-specific resource ID
   */
  public getResourceId(): string {
    return this.providerNotification.getResourceId();
  }

  /**
   * Get the provider-specific resource ARN/URI
   */
  public getResourceArn(): string {
    return this.getTopicArn();
  }

  /**
   * Get the notification output
   */
  public getNotificationOutput(): NotificationOutput {
    return this.providerNotification.getNotificationOutput();
  }

  /**
   * Get the topic ARN/ID
   */
  public getTopicArn(): string {
    return this.getNotificationOutput().topicArn;
  }

  /**
   * Get the topic URL
   */
  public getTopicUrl(): string | undefined {
    return this.getNotificationOutput().topicUrl;
  }

  /**
   * Get the topic name
   */
  public getTopicName(): string {
    return this.getNotificationOutput().topicName;
  }

  /**
   * Get subscription ARNs
   */
  public getSubscriptionArns(): string[] {
    return this.getNotificationOutput().subscriptionArns;
  }

  /**
   * Get the number of confirmed subscriptions
   */
  public getSubscriptionsConfirmed(): number {
    return this.getNotificationOutput().subscriptionsConfirmed;
  }

  /**
   * Get the number of pending subscriptions
   */
  public getSubscriptionsPending(): number {
    return this.getNotificationOutput().subscriptionsPending;
  }

  /**
   * Publish message to topic
   */
  public publishMessage(messageConfig: MessageConfig): string {
    if ('publishMessage' in this.providerNotification) {
      return (this.providerNotification as any).publishMessage(messageConfig);
    } else {
      throw new Error(`Publish message operation not supported for provider ${this.provider}`);
    }
  }

  /**
   * Subscribe to topic
   */
  public subscribe(subscriptionConfig: NotificationSubscriptionConfig): string {
    if ('subscribe' in this.providerNotification) {
      return (this.providerNotification as any).subscribe(subscriptionConfig);
    } else {
      throw new Error(`Subscribe operation not supported for provider ${this.provider}`);
    }
  }

  /**
   * Unsubscribe from topic
   */
  public unsubscribe(subscriptionArn: string): void {
    if ('unsubscribe' in this.providerNotification) {
      (this.providerNotification as any).unsubscribe(subscriptionArn);
    } else {
      throw new Error(`Unsubscribe operation not supported for provider ${this.provider}`);
    }
  }

  /**
   * Get subscription attributes
   */
  public getSubscriptionAttributes(subscriptionArn: string): { [key: string]: string } {
    if ('getSubscriptionAttributes' in this.providerNotification) {
      return (this.providerNotification as any).getSubscriptionAttributes(subscriptionArn);
    } else {
      throw new Error(
        `Get subscription attributes operation not supported for provider ${this.provider}`
      );
    }
  }

  /**
   * Set subscription attributes
   */
  public setSubscriptionAttributes(
    subscriptionArn: string,
    attributes: { [key: string]: string }
  ): void {
    if ('setSubscriptionAttributes' in this.providerNotification) {
      (this.providerNotification as any).setSubscriptionAttributes(subscriptionArn, attributes);
    } else {
      throw new Error(
        `Set subscription attributes operation not supported for provider ${this.provider}`
      );
    }
  }

  /**
   * Confirm subscription
   */
  public confirmSubscription(token: string, authenticateOnUnsubscribe?: boolean): string {
    if ('confirmSubscription' in this.providerNotification) {
      return (this.providerNotification as any).confirmSubscription(
        token,
        authenticateOnUnsubscribe
      );
    } else {
      throw new Error(`Confirm subscription operation not supported for provider ${this.provider}`);
    }
  }

  /**
   * List subscriptions
   */
  public listSubscriptions(): SubscriptionOutput[] {
    if ('listSubscriptions' in this.providerNotification) {
      return (this.providerNotification as any).listSubscriptions();
    } else {
      throw new Error(`List subscriptions operation not supported for provider ${this.provider}`);
    }
  }

  /**
   * Get topic attributes
   */
  public getTopicAttributes(): { [key: string]: string } {
    if ('getTopicAttributes' in this.providerNotification) {
      return (this.providerNotification as any).getTopicAttributes();
    } else {
      throw new Error(`Get topic attributes operation not supported for provider ${this.provider}`);
    }
  }

  /**
   * Set topic attributes
   */
  public setTopicAttributes(attributes: { [key: string]: string }): void {
    if ('setTopicAttributes' in this.providerNotification) {
      (this.providerNotification as any).setTopicAttributes(attributes);
    } else {
      throw new Error(`Set topic attributes operation not supported for provider ${this.provider}`);
    }
  }
}
