/**
 * Multi-Cloud CDK Library - Queue Deployment Example
 * 
 * This file demonstrates how to use the multi-cloud CDK library
 * to deploy messaging queues across AWS SQS, Azure Queue Storage, and GCP Cloud Pub/Sub.
 */

import { Construct } from "constructs";
import { App, TerraformStack } from "cdktf";
import { 
  // Core types
  CloudProvider,
  
  // Queue services
  Queue,
  QueueType,
  QueueEncryptionType,
  MessageAttributeDataType,
  
  // Queue configurations
  QueueConfig
} from "../src";

class QueueStack extends TerraformStack {
  constructor(scope: Construct, id: string) {
    super(scope, id);

    // Deploy queue infrastructure across all three cloud providers
    this.deployAwsSqs();
    this.deployAzureQueueStorage();
    this.deployGcpPubSub();
  }

  /**
   * Deploy queue infrastructure to AWS SQS
   */
  private deployAwsSqs(): void {
    console.log("=== Deploying to AWS SQS ===");

    // 1. Create standard SQS queue for order processing
    const awsOrderQueue = new Queue(this, "aws-order-queue", {
      provider: CloudProvider.AWS,
      region: "us-east-1",
      name: "aws-order-queue",
      queueName: "order-processing-queue",
      description: "Queue for processing customer orders",
      queueType: QueueType.STANDARD,
      messageRetention: {
        retentionPeriodSeconds: 1209600 // 14 days
      },
      visibilityTimeout: {
        timeoutSeconds: 300 // 5 minutes
      },
      messageDelivery: {
        deliveryDelaySeconds: 0,
        receiveMessageWaitTimeSeconds: 20, // Long polling
        retryPolicy: {
          minimumBackoffSeconds: 2,
          maximumBackoffSeconds: 300,
          maxRetryAttempts: 3,
          retryDelayMultiplier: 2.0
        }
      },
      deadLetterQueue: {
        enabled: true,
        maxReceiveCount: 3,
        retentionPeriodSeconds: 1209600
      },
      encryption: {
        enabled: true,
        encryptionType: QueueEncryptionType.KMS,
        kmsKeyId: "arn:aws:kms:us-east-1:123456789012:key/12345678-1234-1234-1234-123456789012",
        keyRotationEnabled: true,
        dataKeyReusePeriodSeconds: 300
      },
      monitoring: {
        enabled: true,
        metricsEnabled: true,
        loggingEnabled: true,
        alarms: [
          {
            name: "HighMessageCount",
            metricName: "ApproximateNumberOfMessages",
            comparisonOperator: "GreaterThanThreshold",
            threshold: 1000,
            evaluationPeriods: 2,
            periodSeconds: 300,
            alarmActions: ["arn:aws:sns:us-east-1:123456789012:alerts"]
          }
        ]
      },
      maxMessageSize: 262144, // 256 KB
      maxReceiveCount: 3,
      tags: {
        Environment: "production",
        Service: "order-processing",
        Provider: "aws"
      }
    });

    // 2. Create FIFO SQS queue for payment processing
    const awsPaymentQueue = new Queue(this, "aws-payment-queue", {
      provider: CloudProvider.AWS,
      region: "us-east-1",
      name: "aws-payment-queue",
      queueName: "payment-processing-queue.fifo",
      description: "FIFO queue for processing payments in order",
      queueType: QueueType.FIFO,
      fifoConfig: {
        enabled: true,
        contentBasedDeduplication: true,
        deduplicationScope: "messageGroup",
        fifoThroughputLimit: "perMessageGroupId"
      },
      messageRetention: {
        retentionPeriodSeconds: 345600 // 4 days
      },
      visibilityTimeout: {
        timeoutSeconds: 60 // 1 minute
      },
      deadLetterQueue: {
        enabled: true,
        maxReceiveCount: 5
      },
      encryption: {
        enabled: true,
        encryptionType: QueueEncryptionType.SERVICE_MANAGED
      },
      tags: {
        Environment: "production",
        Service: "payment-processing",
        Provider: "aws",
        Type: "fifo"
      }
    });

    console.log(`✅ AWS SQS Standard Queue: ${awsOrderQueue.getQueueArn()}`);
    console.log(`✅ AWS SQS FIFO Queue: ${awsPaymentQueue.getQueueArn()}`);
  }

  /**
   * Deploy queue infrastructure to Azure Queue Storage
   */
  private deployAzureQueueStorage(): void {
    console.log("\n=== Deploying to Azure Queue Storage ===");

    // 1. Create Azure Queue Storage for notification processing
    const azureNotificationQueue = new Queue(this, "azure-notification-queue", {
      provider: CloudProvider.AZURE,
      region: "East US",
      name: "azure-notification-queue",
      queueName: "notification-processing-queue",
      description: "Queue for processing user notifications",
      queueType: QueueType.STANDARD,
      messageRetention: {
        retentionPeriodSeconds: 604800 // 7 days (Azure default)
      },
      visibilityTimeout: {
        timeoutSeconds: 30
      },
      messageDelivery: {
        deliveryDelaySeconds: 0,
        receiveMessageWaitTimeSeconds: 0
      },
      encryption: {
        enabled: true,
        encryptionType: QueueEncryptionType.SERVICE_MANAGED
      },
      monitoring: {
        enabled: true,
        metricsEnabled: true,
        loggingEnabled: true
      },
      maxMessageSize: 65536, // 64 KB (Azure limit)
      maxReceiveCount: 5,
      tags: {
        environment: "production",
        service: "notification-processing",
        provider: "azure"
      }
    });

    // 2. Create Azure Queue Storage for batch job processing
    const azureBatchQueue = new Queue(this, "azure-batch-queue", {
      provider: CloudProvider.AZURE,
      region: "East US",
      name: "azure-batch-queue",
      queueName: "batch-job-processing-queue",
      description: "Queue for batch job processing tasks",
      queueType: QueueType.STANDARD,
      messageRetention: {
        retentionPeriodSeconds: 2592000 // 30 days
      },
      visibilityTimeout: {
        timeoutSeconds: 1800 // 30 minutes for long-running jobs
      },
      monitoring: {
        enabled: true,
        metricsEnabled: true,
        loggingEnabled: false
      },
      tags: {
        environment: "production",
        service: "batch-processing",
        provider: "azure"
      }
    });

    console.log(`✅ Azure Queue Storage Notifications: ${azureNotificationQueue.getQueueArn()}`);
    console.log(`✅ Azure Queue Storage Batch: ${azureBatchQueue.getQueueArn()}`);
  }

  /**
   * Deploy queue infrastructure to GCP Cloud Pub/Sub
   */
  private deployGcpPubSub(): void {
    console.log("\n=== Deploying to GCP Cloud Pub/Sub ===");

    // 1. Create Pub/Sub topic for event streaming
    const gcpEventTopic = new Queue(this, "gcp-event-topic", {
      provider: CloudProvider.GCP,
      region: "us-central1",
      name: "gcp-event-topic",
      queueName: "event-streaming-topic",
      description: "Pub/Sub topic for real-time event streaming",
      queueType: QueueType.TOPIC,
      topicConfig: {
        name: "event-streaming-topic",
        messageStoragePolicy: {
          allowedPersistenceRegions: ["us-central1", "us-east1"]
        },
        schemaSettings: {
          schema: "projects/my-project/schemas/event-schema",
          encoding: "JSON"
        },
        kmsKeyName: "projects/my-project/locations/us-central1/keyRings/pubsub-ring/cryptoKeys/pubsub-key"
      },
      subscriptions: [
        {
          name: "analytics-subscription",
          topicName: "event-streaming-topic",
          ackDeadlineSeconds: 60,
          messageRetentionDurationSeconds: 604800, // 7 days
          retainAckedMessages: false,
          pushConfig: {
            pushEndpoint: "https://analytics.example.com/webhook",
            authentication: {
              type: "oidc-token",
              serviceAccountEmail: "analytics@my-project.iam.gserviceaccount.com",
              audience: "https://analytics.example.com"
            }
          },
          deadLetterPolicy: {
            deadLetterTopic: "projects/my-project/topics/analytics-dlq",
            maxDeliveryAttempts: 5
          },
          retryPolicy: {
            minimumBackoffDuration: "10s",
            maximumBackoffDuration: "600s"
          }
        },
        {
          name: "logging-subscription",
          topicName: "event-streaming-topic",
          ackDeadlineSeconds: 30,
          messageRetentionDurationSeconds: 259200, // 3 days
          pullConfig: {
            maxOutstandingMessages: 1000,
            maxOutstandingBytes: 1048576, // 1 MB
            flowControlSettings: {
              maxOutstandingMessages: 1000,
              limitExceededBehavior: "block"
            }
          }
        }
      ],
      encryption: {
        enabled: true,
        encryptionType: QueueEncryptionType.CLOUD_KMS
      },
      monitoring: {
        enabled: true,
        metricsEnabled: true,
        loggingEnabled: true
      },
      tags: {
        environment: "production",
        service: "event-streaming",
        provider: "gcp"
      }
    });

    // 2. Create Pub/Sub topic for data pipeline
    const gcpDataTopic = new Queue(this, "gcp-data-topic", {
      provider: CloudProvider.GCP,
      region: "us-central1",
      name: "gcp-data-topic",
      queueName: "data-pipeline-topic",
      description: "Pub/Sub topic for data pipeline processing",
      queueType: QueueType.TOPIC,
      topicConfig: {
        name: "data-pipeline-topic",
        messageStoragePolicy: {
          allowedPersistenceRegions: ["us-central1"]
        }
      },
      subscriptions: [
        {
          name: "data-processor-subscription",
          topicName: "data-pipeline-topic",
          ackDeadlineSeconds: 600, // 10 minutes for data processing
          messageRetentionDurationSeconds: 1209600, // 14 days
          filter: 'attributes.eventType="data-ingestion"',
          pullConfig: {
            maxOutstandingMessages: 100,
            flowControlSettings: {
              limitExceededBehavior: "block"
            }
          }
        }
      ],
      tags: {
        environment: "production",
        service: "data-pipeline",
        provider: "gcp"
      }
    });

    console.log(`✅ GCP Pub/Sub Event Topic: ${gcpEventTopic.getQueueArn()}`);
    console.log(`✅ GCP Pub/Sub Data Topic: ${gcpDataTopic.getQueueArn()}`);
  }
}

// Create and synthesize the stack
const app = new App();
new QueueStack(app, "queue-deployment");
app.synth();
