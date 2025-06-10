import { Construct } from "constructs";
import { App, TerraformStack } from "cdktf";

// Import our multi-cloud library
import {
  // Core types
  CloudProvider,
  StandardInstanceSize,
  OperatingSystem,
  StorageAccessTier,
  DnsZoneType,
  DnsRecordType,
  DatabaseEngine,
  DatabaseInstanceClass,
  OriginType,
  ViewerProtocolPolicy,
  HttpMethod,
  WorkflowType,
  WorkflowDefinitionFormat,
  WorkflowLogLevel,
  QueueType,
  QueueEncryptionType,
  LoadBalancerType,
  LoadBalancerScheme,
  ListenerProtocol,
  ListenerActionType,
  TargetType,
  TargetGroupProtocol,
  HealthCheckProtocol,

  // Services
  ComputeInstance,
  Vpc,
  ObjectStorage,
  DnsZone,
  Database,
  Cdn,
  Workflow,
  Queue,
  LoadBalancer,
  Notification,
  NotificationType,
  NotificationEncryptionType,
  SubscriptionProtocol
} from "./src";

class MultiCloudInfrastructureStack extends TerraformStack {
  constructor(scope: Construct, id: string) {
    super(scope, id);

    console.log("🚀 Deploying Multi-Cloud Infrastructure Stack");
    console.log("Services: VPC, DNS, Object Storage, Database, CDN, Workflow, Queue, Load Balancer, Compute Instances");
    console.log("Providers: AWS, Azure, GCP");

    // Deploy to AWS
    this.deployAwsInfrastructure();

    // Deploy to Azure
    this.deployAzureInfrastructure();

    // Deploy to GCP
    this.deployGcpInfrastructure();
  }

  private deployAwsInfrastructure(): void {
    console.log("\n=== AWS Infrastructure ===");

    // 1. Create VPC
    const awsVpc = new Vpc(this, "aws-vpc", {
      provider: CloudProvider.AWS,
      region: "us-east-1",
      name: "aws-main-vpc",
      cidrBlock: "10.0.0.0/16",
      subnets: [
        {
          name: "public-subnet",
          cidrBlock: "10.0.1.0/24",
          isPublic: true
        },
        {
          name: "private-subnet",
          cidrBlock: "10.0.2.0/24",
          isPublic: false
        }
      ],
      internetGateway: { enabled: true },
      natGateway: { enabled: true, count: 1 },
      tags: { Environment: "demo", Provider: "aws" }
    });

    // 2. Create DNS zone
    const awsDns = new DnsZone(this, "aws-dns", {
      provider: CloudProvider.AWS,
      region: "us-east-1",
      name: "aws-dns-zone",
      domainName: "aws-demo.example.com",
      zoneType: DnsZoneType.PUBLIC,
      records: [
        {
          name: "www",
          type: DnsRecordType.A,
          values: ["1.2.3.4"],
          ttl: 300
        }
      ],
      tags: { Environment: "demo", Service: "dns" }
    });

    // 3. Create S3 bucket
    const awsStorage = new ObjectStorage(this, "aws-storage", {
      provider: CloudProvider.AWS,
      region: "us-east-1",
      bucketName: "my-multi-cloud-app-aws",
      accessTier: StorageAccessTier.HOT,
      versioning: { enabled: true },
      encryption: { type: "aes256" },
      tags: { Environment: "demo", Purpose: "app-data" }
    });

    // 4. Create RDS PostgreSQL database
    const awsDatabase = new Database(this, "aws-database", {
      provider: CloudProvider.AWS,
      region: "us-east-1",
      name: "aws-app-database",
      instanceName: "aws-demo-postgres",
      engine: DatabaseEngine.POSTGRES,
      instanceClass: DatabaseInstanceClass.SMALL,
      allocatedStorageGb: 20,
      databaseName: "demoapp",
      masterUsername: "dbadmin",
      manageMasterUserPassword: true,
      multiAz: false,
      publiclyAccessible: false,
      backup: { retentionPeriod: 7 },
      encryption: { enabled: true },
      tags: { Environment: "demo", Service: "database" }
    });

    // 5. Create CloudFront CDN
    const awsCdn = new Cdn(this, "aws-cdn", {
      provider: CloudProvider.AWS,
      region: "us-east-1",
      name: "aws-demo-cdn",
      distributionName: "aws-demo-distribution",
      comment: "Demo CloudFront distribution",
      enabled: true,
      origins: [
        {
          id: "s3-origin",
          domainName: awsStorage.getBucketName() + ".s3.amazonaws.com",
          type: OriginType.S3
        }
      ],
      defaultCacheBehavior: {
        targetOriginId: "s3-origin",
        viewerProtocolPolicy: ViewerProtocolPolicy.REDIRECT_TO_HTTPS,
        allowedMethods: [HttpMethod.GET, HttpMethod.HEAD],
        compress: true
      },
      tags: { Environment: "demo", Service: "cdn" }
    });

    // 6. Create Step Functions workflow
    const awsWorkflow = new Workflow(this, "aws-workflow", {
      provider: CloudProvider.AWS,
      region: "us-east-1",
      name: "aws-demo-workflow",
      workflowName: "DemoDataProcessing",
      description: "Demo Step Functions workflow",
      workflowType: WorkflowType.STANDARD,
      definition: {
        format: WorkflowDefinitionFormat.ASL,
        content: {
          Comment: "Simple demo workflow",
          StartAt: "ProcessData",
          States: {
            ProcessData: {
              Type: "Task",
              Resource: "arn:aws:lambda:us-east-1:123456789012:function:ProcessData",
              End: true
            }
          }
        }
      },
      logging: { enabled: true, level: WorkflowLogLevel.ERROR },
      tags: { Environment: "demo", Service: "workflow" }
    });

    // 7. Create SQS queue
    const awsQueue = new Queue(this, "aws-queue", {
      provider: CloudProvider.AWS,
      region: "us-east-1",
      name: "aws-demo-queue",
      queueName: "demo-processing-queue",
      description: "Demo SQS queue for message processing",
      queueType: QueueType.STANDARD,
      messageRetention: { retentionPeriodSeconds: 1209600 },
      visibilityTimeout: { timeoutSeconds: 30 },
      deadLetterQueue: { enabled: true, maxReceiveCount: 3 },
      encryption: { enabled: true, encryptionType: QueueEncryptionType.SERVICE_MANAGED },
      tags: { Environment: "demo", Service: "queue" }
    });

    // 8. Create Application Load Balancer
    const awsLoadBalancer = new LoadBalancer(this, "aws-loadbalancer", {
      provider: CloudProvider.AWS,
      region: "us-east-1",
      name: "aws-demo-alb",
      loadBalancerName: "demo-web-alb",
      description: "Demo Application Load Balancer",
      loadBalancerType: LoadBalancerType.APPLICATION,
      scheme: LoadBalancerScheme.INTERNET_FACING,
      subnetIds: ["subnet-12345678", "subnet-87654321"],
      targetGroups: [{
        name: "demo-web-tg",
        targetType: TargetType.INSTANCE,
        protocol: TargetGroupProtocol.HTTP,
        port: 80,
        vpcId: "vpc-12345678",
        healthCheck: {
          enabled: true,
          protocol: HealthCheckProtocol.HTTP,
          port: "traffic-port",
          path: "/health",
          intervalSeconds: 30,
          timeoutSeconds: 5,
          healthyThresholdCount: 2,
          unhealthyThresholdCount: 2
        }
      }],
      listeners: [{
        port: 80,
        protocol: ListenerProtocol.HTTP,
        defaultActions: [{
          type: ListenerActionType.FORWARD,
          targetGroupArn: "demo-web-tg"
        }]
      }],
      tags: { Environment: "demo", Service: "loadbalancer" }
    });

    // 9. Create SNS notification topic
    const awsNotification = new Notification(this, "aws-notification", {
      provider: CloudProvider.AWS,
      region: "us-east-1",
      topicName: "aws-demo-notifications",
      notificationType: NotificationType.TOPIC,
      displayName: "AWS Demo Notifications",
      description: "Demo AWS SNS topic for application events",
      encryption: {
        enabled: true,
        encryptionType: NotificationEncryptionType.SERVICE_MANAGED
      },
      monitoring: {
        enabled: true,
        metricsEnabled: true,
        loggingEnabled: true
      },
      subscriptions: [
        {
          name: "email-alerts",
          protocol: SubscriptionProtocol.EMAIL,
          endpoint: "admin@example.com",
          filterPolicy: {
            eventType: ["error", "warning"]
          }
        },
        {
          name: "webhook-integration",
          protocol: SubscriptionProtocol.HTTPS,
          endpoint: "https://api.example.com/webhooks/sns",
          rawMessageDelivery: false
        }
      ],
      deadLetterConfig: {
        enabled: true,
        maxReceiveCount: 3
      }
    });

    // 10. Create EC2 instance
    const awsInstance = new ComputeInstance(this, "aws-instance", {
      provider: CloudProvider.AWS,
      region: "us-east-1",
      instanceType: StandardInstanceSize.SMALL,
      operatingSystem: OperatingSystem.UBUNTU,
      name: "aws-web-server",
      network: {
        subnetId: awsVpc.getSubnetId("private-subnet"),
        assignPublicIp: false
      },
      auth: { sshKeyName: "my-aws-key" },
      userData: `#!/bin/bash
        apt-get update && apt-get install -y nginx
        echo "<h1>AWS Multi-Cloud Demo</h1>" > /var/www/html/index.html
        systemctl start nginx && systemctl enable nginx
      `,
      tags: { Environment: "demo", Role: "web-server" }
    });

    console.log(`✅ AWS VPC: ${awsVpc.getVpcId()}`);
    console.log(`✅ AWS DNS: ${awsDns.getDomainName()}`);
    console.log(`✅ AWS S3: ${awsStorage.getBucketName()}`);
    console.log(`✅ AWS Database: ${awsDatabase.getEndpoint()}`);
    console.log(`✅ AWS CDN: ${awsCdn.getDomainName()}`);
    console.log(`✅ AWS Workflow: ${awsWorkflow.getWorkflowArn()}`);
    console.log(`✅ AWS Queue: ${awsQueue.getQueueArn()}`);
    console.log(`✅ AWS Load Balancer: ${awsLoadBalancer.getLoadBalancerArn()}`);
    console.log(`✅ AWS Notification: ${awsNotification.getTopicArn()}`);
    console.log(`✅ AWS EC2: ${awsInstance.getInstanceId()}`);
  }

  private deployAzureInfrastructure(): void {
    console.log("\n=== Azure Infrastructure ===");

    // 1. Create Virtual Network
    const azureVnet = new Vpc(this, "azure-vnet", {
      provider: CloudProvider.AZURE,
      region: "East US",
      name: "azure-main-vnet",
      cidrBlock: "10.1.0.0/16",
      subnets: [
        {
          name: "public-subnet",
          cidrBlock: "10.1.1.0/24",
          isPublic: true
        },
        {
          name: "private-subnet",
          cidrBlock: "10.1.2.0/24",
          isPublic: false
        }
      ],
      natGateway: { enabled: true },
      tags: { environment: "demo", provider: "azure" }
    });

    // 2. Create DNS zone
    const azureDns = new DnsZone(this, "azure-dns", {
      provider: CloudProvider.AZURE,
      region: "East US",
      name: "azure-dns-zone",
      domainName: "azure-demo.example.com",
      zoneType: DnsZoneType.PUBLIC,
      records: [
        {
          name: "www",
          type: DnsRecordType.A,
          values: ["20.1.2.3"],
          ttl: 3600
        }
      ],
      tags: { environment: "demo", service: "dns" }
    });

    // 3. Create Blob Storage
    const azureStorage = new ObjectStorage(this, "azure-storage", {
      provider: CloudProvider.AZURE,
      region: "East US",
      bucketName: "my-multi-cloud-app-azure",
      accessTier: StorageAccessTier.HOT,
      encryption: { type: "aes256" },
      tags: { environment: "demo", purpose: "app-data" }
    });

    // 4. Create Azure SQL Database
    const azureDatabase = new Database(this, "azure-database", {
      provider: CloudProvider.AZURE,
      region: "East US",
      name: "azure-app-database",
      instanceName: "azure-demo-sqlserver",
      engine: DatabaseEngine.SQLSERVER,
      instanceClass: DatabaseInstanceClass.SMALL,
      allocatedStorageGb: 20,
      databaseName: "DemoApp",
      masterUsername: "sqladmin",
      backup: { retentionPeriod: 7 },
      encryption: { enabled: true },
      tags: { environment: "demo", service: "database" }
    });

    // 5. Create Azure CDN
    const azureCdn = new Cdn(this, "azure-cdn", {
      provider: CloudProvider.AZURE,
      region: "East US",
      name: "azure-demo-cdn",
      distributionName: "azure-demo-endpoint",
      comment: "Demo Azure CDN endpoint",
      enabled: true,
      origins: [
        {
          id: "blob-origin",
          domainName: azureStorage.getBucketName() + ".blob.core.windows.net",
          type: OriginType.S3
        }
      ],
      defaultCacheBehavior: {
        targetOriginId: "blob-origin",
        viewerProtocolPolicy: ViewerProtocolPolicy.REDIRECT_TO_HTTPS,
        allowedMethods: [HttpMethod.GET, HttpMethod.HEAD],
        compress: true
      },
      tags: { environment: "demo", service: "cdn" }
    });

    // 6. Create Logic App workflow
    const azureWorkflow = new Workflow(this, "azure-workflow", {
      provider: CloudProvider.AZURE,
      region: "East US",
      name: "azure-demo-workflow",
      workflowName: "DemoLogicApp",
      description: "Demo Logic App workflow",
      workflowType: WorkflowType.LOGIC_APP,
      definition: {
        format: WorkflowDefinitionFormat.LOGIC_APP_JSON,
        content: {
          "$schema": "https://schema.management.azure.com/providers/Microsoft.Logic/schemas/2016-06-01/workflowdefinition.json#",
          "contentVersion": "1.0.0.0",
          "triggers": {
            "manual": {
              "type": "Request",
              "kind": "Http"
            }
          },
          "actions": {
            "Response": {
              "type": "Response",
              "inputs": {
                "statusCode": 200,
                "body": "Hello from Logic App!"
              }
            }
          }
        }
      },
      logging: { enabled: true, level: WorkflowLogLevel.ERROR },
      tags: { environment: "demo", service: "workflow" }
    });

    // 7. Create Azure Queue Storage
    const azureQueue = new Queue(this, "azure-queue", {
      provider: CloudProvider.AZURE,
      region: "East US",
      name: "azure-demo-queue",
      queueName: "demo-processing-queue",
      description: "Demo Azure Queue Storage",
      queueType: QueueType.STANDARD,
      messageRetention: { retentionPeriodSeconds: 604800 },
      visibilityTimeout: { timeoutSeconds: 30 },
      encryption: { enabled: true, encryptionType: QueueEncryptionType.SERVICE_MANAGED },
      tags: { environment: "demo", service: "queue" }
    });

    // 8. Create Azure Load Balancer
    const azureLoadBalancer = new LoadBalancer(this, "azure-loadbalancer", {
      provider: CloudProvider.AZURE,
      region: "East US",
      name: "azure-demo-lb",
      loadBalancerName: "demo-web-lb",
      description: "Demo Azure Load Balancer",
      loadBalancerType: LoadBalancerType.AZURE_LOAD_BALANCER,
      scheme: LoadBalancerScheme.INTERNET_FACING,
      subnetIds: ["subnet-public", "subnet-private"],
      targetGroups: [{
        name: "demo-web-backend-pool",
        targetType: TargetType.INSTANCE,
        protocol: TargetGroupProtocol.TCP,
        port: 80,
        vpcId: "vnet-demo",
        healthCheck: {
          enabled: true,
          protocol: HealthCheckProtocol.HTTP,
          port: "80",
          path: "/health",
          intervalSeconds: 30,
          timeoutSeconds: 5,
          healthyThresholdCount: 2,
          unhealthyThresholdCount: 2
        }
      }],
      listeners: [{
        port: 80,
        protocol: ListenerProtocol.TCP,
        defaultActions: [{
          type: ListenerActionType.FORWARD,
          targetGroupArn: "demo-web-backend-pool"
        }]
      }],
      tags: { environment: "demo", service: "loadbalancer" }
    });

    // 9. Create Service Bus/Event Grid notification
    const azureNotification = new Notification(this, "azure-notification", {
      provider: CloudProvider.AZURE,
      region: "East US",
      topicName: "azure-demo-notifications",
      notificationType: NotificationType.SERVICE_BUS,
      displayName: "Azure Demo Notifications",
      description: "Demo Azure Service Bus topic for application events",
      serviceBusConfig: {
        requiresDuplicateDetection: false,
        enableBatchedOperations: true,
        enableExpress: false,
        enablePartitioning: true,
        maxSizeInMegabytes: 1024,
        supportOrdering: false
      },
      encryption: {
        enabled: true,
        encryptionType: NotificationEncryptionType.SERVICE_MANAGED
      },
      monitoring: {
        enabled: true,
        metricsEnabled: true,
        loggingEnabled: true
      },
      subscriptions: [
        {
          name: "email-alerts",
          protocol: SubscriptionProtocol.EMAIL,
          endpoint: "admin@example.com",
          filterPolicy: {
            eventType: ["error", "warning"]
          }
        },
        {
          name: "webhook-integration",
          protocol: SubscriptionProtocol.WEBHOOK,
          endpoint: "https://api.example.com/webhooks/servicebus"
        }
      ],
      deadLetterConfig: {
        enabled: true,
        maxReceiveCount: 10
      }
    });

    // 10. Create Virtual Machine
    const azureVm = new ComputeInstance(this, "azure-vm", {
      provider: CloudProvider.AZURE,
      region: "East US",
      instanceType: StandardInstanceSize.SMALL,
      operatingSystem: OperatingSystem.UBUNTU,
      name: "azure-web-server",
      network: {
        subnetId: azureVnet.getSubnetId("private-subnet"),
        assignPublicIp: false
      },
      auth: {
        username: "azureuser",
        sshPublicKey: "ssh-rsa AAAAB3NzaC1yc2E... your-key-here"
      },
      userData: `#!/bin/bash
        apt-get update && apt-get install -y nginx
        echo "<h1>Azure Multi-Cloud Demo</h1>" > /var/www/html/index.html
        systemctl start nginx && systemctl enable nginx
      `,
      tags: { environment: "demo", role: "web-server" }
    });

    console.log(`✅ Azure VNet: ${azureVnet.getVpcId()}`);
    console.log(`✅ Azure DNS: ${azureDns.getDomainName()}`);
    console.log(`✅ Azure Blob: ${azureStorage.getBucketName()}`);
    console.log(`✅ Azure Database: ${azureDatabase.getEndpoint()}`);
    console.log(`✅ Azure CDN: ${azureCdn.getDomainName()}`);
    console.log(`✅ Azure Workflow: ${azureWorkflow.getWorkflowArn()}`);
    console.log(`✅ Azure Queue: ${azureQueue.getQueueArn()}`);
    console.log(`✅ Azure Load Balancer: ${azureLoadBalancer.getLoadBalancerArn()}`);
    console.log(`✅ Azure Notification: ${azureNotification.getTopicArn()}`);
    console.log(`✅ Azure VM: ${azureVm.getInstanceId()}`);
  }

  private deployGcpInfrastructure(): void {
    console.log("\n=== GCP Infrastructure ===");

    // 1. Create VPC
    const gcpVpc = new Vpc(this, "gcp-vpc", {
      provider: CloudProvider.GCP,
      region: "us-central1",
      name: "gcp-main-vpc",
      cidrBlock: "10.2.0.0/16",
      subnets: [
        {
          name: "public-subnet",
          cidrBlock: "10.2.1.0/24",
          isPublic: true
        },
        {
          name: "private-subnet",
          cidrBlock: "10.2.2.0/24",
          isPublic: false
        }
      ],
      natGateway: { enabled: true },
      tags: { environment: "demo", provider: "gcp" }
    });

    // 2. Create DNS zone
    const gcpDns = new DnsZone(this, "gcp-dns", {
      provider: CloudProvider.GCP,
      region: "us-central1",
      name: "gcp-dns-zone",
      domainName: "gcp-demo.example.com",
      zoneType: DnsZoneType.PUBLIC,
      records: [
        {
          name: "www",
          type: DnsRecordType.A,
          values: ["35.1.2.3"],
          ttl: 300
        }
      ],
      tags: { environment: "demo", service: "dns" }
    });

    // 3. Create Cloud Storage
    const gcpStorage = new ObjectStorage(this, "gcp-storage", {
      provider: CloudProvider.GCP,
      region: "us-central1",
      bucketName: "my-multi-cloud-app-gcp",
      accessTier: StorageAccessTier.HOT,
      versioning: { enabled: true },
      encryption: { type: "aes256" },
      tags: { environment: "demo", purpose: "app-data" }
    });

    // 4. Create Cloud SQL PostgreSQL database
    const gcpDatabase = new Database(this, "gcp-database", {
      provider: CloudProvider.GCP,
      region: "us-central1",
      name: "gcp-app-database",
      instanceName: "gcp-demo-postgres",
      engine: DatabaseEngine.POSTGRES,
      instanceClass: DatabaseInstanceClass.SMALL,
      allocatedStorageGb: 20,
      databaseName: "demoapp",
      masterUsername: "postgres",
      backup: { retentionPeriod: 7 },
      encryption: { enabled: true },
      tags: { environment: "demo", service: "database" }
    });

    // 5. Create Cloud CDN
    const gcpCdn = new Cdn(this, "gcp-cdn", {
      provider: CloudProvider.GCP,
      region: "us-central1",
      name: "gcp-demo-cdn",
      distributionName: "gcp-demo-distribution",
      comment: "Demo GCP Cloud CDN",
      enabled: true,
      origins: [
        {
          id: "storage-origin",
          domainName: "storage.googleapis.com",
          type: OriginType.S3,
          originPath: "/" + gcpStorage.getBucketName()
        }
      ],
      defaultCacheBehavior: {
        targetOriginId: "storage-origin",
        viewerProtocolPolicy: ViewerProtocolPolicy.REDIRECT_TO_HTTPS,
        allowedMethods: [HttpMethod.GET, HttpMethod.HEAD],
        compress: true
      },
      tags: { environment: "demo", service: "cdn" }
    });

    // 6. Create GCP Workflows
    const gcpWorkflow = new Workflow(this, "gcp-workflow", {
      provider: CloudProvider.GCP,
      region: "us-central1",
      name: "gcp-demo-workflow",
      workflowName: "DemoWorkflow",
      description: "Demo GCP Workflows",
      workflowType: WorkflowType.STANDARD,
      definition: {
        format: WorkflowDefinitionFormat.WORKFLOWS_YAML,
        content: `
main:
  steps:
    - hello:
        return: "Hello from GCP Workflows!"
        `
      },
      logging: { enabled: true, level: WorkflowLogLevel.ERROR },
      tags: { environment: "demo", service: "workflow" }
    });

    // 7. Create Cloud Pub/Sub topic
    const gcpQueue = new Queue(this, "gcp-queue", {
      provider: CloudProvider.GCP,
      region: "us-central1",
      name: "gcp-demo-queue",
      queueName: "demo-processing-topic",
      description: "Demo Cloud Pub/Sub topic",
      queueType: QueueType.TOPIC,
      topicConfig: {
        name: "demo-processing-topic",
        messageStoragePolicy: { allowedPersistenceRegions: ["us-central1"] }
      },
      subscriptions: [{
        name: "demo-subscription",
        topicName: "demo-processing-topic",
        ackDeadlineSeconds: 60,
        pullConfig: { maxOutstandingMessages: 100 }
      }],
      tags: { environment: "demo", service: "queue" }
    });

    // 8. Create Cloud Load Balancer
    const gcpLoadBalancer = new LoadBalancer(this, "gcp-loadbalancer", {
      provider: CloudProvider.GCP,
      region: "us-central1",
      name: "gcp-demo-lb",
      loadBalancerName: "demo-web-lb",
      description: "Demo GCP Cloud Load Balancer",
      loadBalancerType: LoadBalancerType.GCP_HTTP_LOAD_BALANCER,
      scheme: LoadBalancerScheme.INTERNET_FACING,
      subnetIds: ["projects/my-project/regions/us-central1/subnetworks/default", "projects/my-project/regions/us-central1/subnetworks/subnet-2"],
      targetGroups: [{
        name: "demo-web-backend-service",
        targetType: TargetType.INSTANCE,
        protocol: TargetGroupProtocol.HTTP,
        port: 80,
        vpcId: "projects/my-project/global/networks/default",
        healthCheck: {
          enabled: true,
          protocol: HealthCheckProtocol.HTTP,
          port: "80",
          path: "/health",
          intervalSeconds: 30,
          timeoutSeconds: 5,
          healthyThresholdCount: 2,
          unhealthyThresholdCount: 2
        }
      }],
      listeners: [{
        port: 80,
        protocol: ListenerProtocol.HTTP,
        defaultActions: [{
          type: ListenerActionType.FORWARD,
          targetGroupArn: "demo-web-backend-service"
        }]
      }],
      tags: { environment: "demo", service: "loadbalancer" }
    });

    // 9. Create Cloud Pub/Sub notification topic
    const gcpNotification = new Notification(this, "gcp-notification", {
      provider: CloudProvider.GCP,
      region: "us-central1",
      topicName: "gcp-demo-notifications",
      notificationType: NotificationType.TOPIC,
      displayName: "GCP Demo Notifications",
      description: "Demo GCP Cloud Pub/Sub topic for application events",
      messageRetention: {
        retentionPeriodSeconds: 604800 // 7 days
      },
      encryption: {
        enabled: true,
        encryptionType: NotificationEncryptionType.SERVICE_MANAGED
      },
      monitoring: {
        enabled: true,
        metricsEnabled: true,
        loggingEnabled: true
      },
      subscriptions: [
        {
          name: "email-alerts",
          protocol: SubscriptionProtocol.PUSH,
          endpoint: "https://api.example.com/webhooks/pubsub",
          attributes: {
            "x-goog-version": "v1"
          }
        },
        {
          name: "pull-subscription",
          protocol: SubscriptionProtocol.PULL,
          endpoint: "",
          attributes: {
            "ackDeadlineSeconds": "60"
          }
        }
      ],
      deadLetterConfig: {
        enabled: true,
        maxReceiveCount: 5
      }
    });

    // 10. Create Compute Engine instance
    const gcpInstance = new ComputeInstance(this, "gcp-instance", {
      provider: CloudProvider.GCP,
      region: "us-central1",
      instanceType: StandardInstanceSize.SMALL,
      operatingSystem: OperatingSystem.UBUNTU,
      name: "gcp-web-server",
      network: {
        subnetId: gcpVpc.getSubnetId("private-subnet"),
        assignPublicIp: false
      },
      auth: {
        username: "gcpuser",
        sshPublicKey: "ssh-rsa AAAAB3NzaC1yc2E... your-key-here"
      },
      userData: `#!/bin/bash
        apt-get update && apt-get install -y nginx
        echo "<h1>GCP Multi-Cloud Demo</h1>" > /var/www/html/index.html
        systemctl start nginx && systemctl enable nginx
      `,
      tags: { environment: "demo", role: "web-server" }
    });

    console.log(`✅ GCP VPC: ${gcpVpc.getVpcId()}`);
    console.log(`✅ GCP DNS: ${gcpDns.getDomainName()}`);
    console.log(`✅ GCP Storage: ${gcpStorage.getBucketName()}`);
    console.log(`✅ GCP Database: ${gcpDatabase.getEndpoint()}`);
    console.log(`✅ GCP CDN: ${gcpCdn.getDomainName()}`);
    console.log(`✅ GCP Workflow: ${gcpWorkflow.getWorkflowArn()}`);
    console.log(`✅ GCP Queue: ${gcpQueue.getQueueArn()}`);
    console.log(`✅ GCP Load Balancer: ${gcpLoadBalancer.getLoadBalancerArn()}`);
    console.log(`✅ GCP Notification: ${gcpNotification.getTopicArn()}`);
    console.log(`✅ GCP Instance: ${gcpInstance.getInstanceId()}`);
  }
}

const app = new App();
new MultiCloudInfrastructureStack(app, "multi-cloud-infrastructure");
app.synth();
