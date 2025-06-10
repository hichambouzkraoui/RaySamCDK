// Copyright (c) HashiCorp, Inc
// SPDX-License-Identifier: MPL-2.0
import { Testing, TerraformStack } from "cdktf";
import "cdktf/lib/testing/adapters/jest"; // Load types for expect matchers
import {
  ComputeInstance,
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
  QueueType,
  LoadBalancerType,
  LoadBalancerScheme,
  ListenerProtocol,
  ListenerActionType,
  TargetType,
  TargetGroupProtocol,
  HealthCheckProtocol,
  getInstanceType,
  getOSImage,
  isRegionSupported,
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
  SubscriptionProtocol,
  EventSchema,
  Security,
  SecurityType,
  MfaMethod,
  AuditEvent,
  ApplicationType,
  ServiceAccountKeyType,
  KeyType,
  KeyUsage,
  KeyAlgorithm,
  SecretType,
  CertificateType,
  VaultType
} from "../src";

describe("Multi-Cloud CDK Library", () => {
  describe("Utility Functions", () => {
    it("should map standard instance sizes correctly", () => {
      expect(getInstanceType(CloudProvider.AWS, StandardInstanceSize.SMALL)).toBe("t3.micro");
      expect(getInstanceType(CloudProvider.AZURE, StandardInstanceSize.SMALL)).toBe("Standard_B1s");
      expect(getInstanceType(CloudProvider.GCP, StandardInstanceSize.SMALL)).toBe("e2-micro");
    });

    it("should get OS images for different providers", () => {
      const awsImage = getOSImage(CloudProvider.AWS, OperatingSystem.UBUNTU, "us-east-1");
      const azureImage = getOSImage(CloudProvider.AZURE, OperatingSystem.UBUNTU, "East US");
      const gcpImage = getOSImage(CloudProvider.GCP, OperatingSystem.UBUNTU, "us-central1");

      expect(awsImage).toBeDefined();
      expect(azureImage).toBeDefined();
      expect(gcpImage).toBeDefined();
    });

    it("should validate region support", () => {
      expect(isRegionSupported(CloudProvider.AWS, "us-east-1")).toBe(true);
      expect(isRegionSupported(CloudProvider.AZURE, "East US")).toBe(true);
      expect(isRegionSupported(CloudProvider.GCP, "us-central1")).toBe(true);
      expect(isRegionSupported(CloudProvider.AWS, "invalid-region")).toBe(false);
    });
  });

  describe("ComputeInstance", () => {
    it("should create AWS instance configuration", () => {
      expect(
        Testing.synthScope((scope) => {
          new ComputeInstance(scope, "test-aws-instance", {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            instanceType: StandardInstanceSize.SMALL,
            operatingSystem: OperatingSystem.UBUNTU,
            network: {
              assignPublicIp: true
            }
          });
        })
      ).toBeDefined();
    });

    it("should create Azure instance configuration", () => {
      expect(
        Testing.synthScope((scope) => {
          new ComputeInstance(scope, "test-azure-instance", {
            provider: CloudProvider.AZURE,
            region: "East US",
            instanceType: StandardInstanceSize.MEDIUM,
            operatingSystem: OperatingSystem.UBUNTU,
            auth: {
              username: "testuser",
              sshPublicKey: "ssh-rsa test-key"
            }
          });
        })
      ).toBeDefined();
    });

    it("should create GCP instance configuration", () => {
      expect(
        Testing.synthScope((scope) => {
          new ComputeInstance(scope, "test-gcp-instance", {
            provider: CloudProvider.GCP,
            region: "us-central1",
            instanceType: StandardInstanceSize.LARGE,
            operatingSystem: OperatingSystem.UBUNTU,
            storage: {
              rootDiskSizeGb: 50,
              dataDisks: [
                { sizeGb: 100, type: "ssd" }
              ]
            }
          });
        })
      ).toBeDefined();
    });

    it("should throw error for unsupported region", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new ComputeInstance(scope, "test-invalid-instance", {
            provider: CloudProvider.AWS,
            region: "invalid-region",
            instanceType: StandardInstanceSize.SMALL,
            operatingSystem: OperatingSystem.UBUNTU
          });
        });
      }).toThrow("Region invalid-region is not supported for provider aws");
    });

    it("should throw error when neither imageId nor operatingSystem is provided", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new ComputeInstance(scope, "test-invalid-instance", {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            instanceType: StandardInstanceSize.SMALL,
            // Explicitly set both to undefined to override defaults
            imageId: undefined,
            operatingSystem: undefined
          } as any);
        });
      }).toThrow("Either imageId or operatingSystem must be specified");
    });
  });

  describe("VPC", () => {
    it("should create AWS VPC configuration", () => {
      expect(
        Testing.synthScope((scope) => {
          new Vpc(scope, "test-aws-vpc", {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            cidrBlock: "10.0.0.0/16",
            subnets: [
              {
                name: "test-subnet",
                cidrBlock: "10.0.1.0/24",
                isPublic: true
              }
            ]
          });
        })
      ).toBeDefined();
    });

    it("should throw error for invalid CIDR block", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new Vpc(scope, "test-invalid-vpc", {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            cidrBlock: "invalid-cidr"
          });
        });
      }).toThrow("Invalid CIDR block format");
    });
  });

  describe("ObjectStorage", () => {
    it("should create AWS S3 bucket configuration", () => {
      expect(
        Testing.synthScope((scope) => {
          new ObjectStorage(scope, "test-aws-s3", {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            bucketName: "test-bucket-aws",
            accessTier: StorageAccessTier.HOT
          });
        })
      ).toBeDefined();
    });

    it("should create Azure Blob Storage configuration", () => {
      expect(
        Testing.synthScope((scope) => {
          new ObjectStorage(scope, "test-azure-blob", {
            provider: CloudProvider.AZURE,
            region: "East US",
            bucketName: "test-container-azure",
            accessTier: StorageAccessTier.COOL
          });
        })
      ).toBeDefined();
    });

    it("should create GCP Cloud Storage configuration", () => {
      expect(
        Testing.synthScope((scope) => {
          new ObjectStorage(scope, "test-gcp-storage", {
            provider: CloudProvider.GCP,
            region: "us-central1",
            bucketName: "test-bucket-gcp",
            accessTier: StorageAccessTier.HOT
          });
        })
      ).toBeDefined();
    });

    it("should throw error for invalid bucket name", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new ObjectStorage(scope, "test-invalid-bucket", {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            bucketName: "INVALID_BUCKET_NAME" // Uppercase not allowed
          });
        });
      }).toThrow("Bucket name must contain only lowercase letters, numbers, and hyphens");
    });
  });

  describe("DnsZone", () => {
    it("should create AWS Route 53 zone configuration", () => {
      expect(
        Testing.synthScope((scope) => {
          new DnsZone(scope, "test-aws-dns", {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            domainName: "example.com",
            zoneType: DnsZoneType.PUBLIC,
            records: [
              {
                name: "www",
                type: DnsRecordType.A,
                values: ["1.2.3.4"],
                ttl: 300
              }
            ]
          });
        })
      ).toBeDefined();
    });

    it("should create Azure DNS zone configuration", () => {
      expect(
        Testing.synthScope((scope) => {
          new DnsZone(scope, "test-azure-dns", {
            provider: CloudProvider.AZURE,
            region: "East US",
            domainName: "azure-example.com",
            zoneType: DnsZoneType.PUBLIC
          });
        })
      ).toBeDefined();
    });

    it("should create GCP Cloud DNS zone configuration", () => {
      expect(
        Testing.synthScope((scope) => {
          new DnsZone(scope, "test-gcp-dns", {
            provider: CloudProvider.GCP,
            region: "us-central1",
            domainName: "gcp-example.com",
            zoneType: DnsZoneType.PUBLIC,
            dnssec: { enabled: true }
          });
        })
      ).toBeDefined();
    });

    it("should throw error for invalid domain name", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new DnsZone(scope, "test-invalid-dns", {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            domainName: "invalid..domain..name"
          });
        });
      }).toThrow("Invalid domain name format");
    });

    it("should throw error for missing domain name", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new DnsZone(scope, "test-missing-domain", {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            domainName: ""
          });
        });
      }).toThrow("Domain name is required for DNS zone");
    });
  });

  describe("Database", () => {
    it("should create AWS RDS database configuration", () => {
      expect(
        Testing.synthScope((scope) => {
          new Database(scope, "test-aws-database", {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            instanceName: "test-postgres",
            engine: DatabaseEngine.POSTGRES,
            instanceClass: DatabaseInstanceClass.SMALL,
            allocatedStorageGb: 20,
            masterUsername: "dbadmin"
          });
        })
      ).toBeDefined();
    });

    it("should create Azure SQL Database configuration", () => {
      expect(
        Testing.synthScope((scope) => {
          new Database(scope, "test-azure-database", {
            provider: CloudProvider.AZURE,
            region: "East US",
            instanceName: "test-sqlserver",
            engine: DatabaseEngine.SQLSERVER,
            instanceClass: DatabaseInstanceClass.MEDIUM,
            allocatedStorageGb: 50,
            masterUsername: "sqladmin"
          });
        })
      ).toBeDefined();
    });

    it("should create GCP Cloud SQL database configuration", () => {
      expect(
        Testing.synthScope((scope) => {
          new Database(scope, "test-gcp-database", {
            provider: CloudProvider.GCP,
            region: "us-central1",
            instanceName: "test-mysql",
            engine: DatabaseEngine.MYSQL,
            instanceClass: DatabaseInstanceClass.LARGE,
            allocatedStorageGb: 100,
            masterUsername: "mysql"
          });
        })
      ).toBeDefined();
    });

    it("should throw error for invalid instance name", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new Database(scope, "test-invalid-database", {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            instanceName: "invalid..name",
            engine: DatabaseEngine.POSTGRES,
            instanceClass: DatabaseInstanceClass.SMALL,
            allocatedStorageGb: 20,
            masterUsername: "dbadmin"
          });
        });
      }).toThrow("Database instance name must start with a letter and contain only letters, numbers, and hyphens");
    });

    it("should throw error for missing master username", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new Database(scope, "test-missing-username", {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            instanceName: "test-db",
            engine: DatabaseEngine.POSTGRES,
            instanceClass: DatabaseInstanceClass.SMALL,
            allocatedStorageGb: 20,
            masterUsername: ""
          });
        });
      }).toThrow("Master username is required");
    });

    it("should throw error for insufficient storage", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new Database(scope, "test-small-storage", {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            instanceName: "test-db",
            engine: DatabaseEngine.POSTGRES,
            instanceClass: DatabaseInstanceClass.SMALL,
            allocatedStorageGb: 10,
            masterUsername: "dbadmin"
          });
        });
      }).toThrow("Allocated storage must be at least 20 GB");
    });
  });

  describe("Cdn", () => {
    it("should create AWS CloudFront distribution configuration", () => {
      expect(
        Testing.synthScope((scope) => {
          new Cdn(scope, "test-aws-cdn", {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            distributionName: "test-distribution",
            origins: [
              {
                id: "s3-origin",
                domainName: "mybucket.s3.amazonaws.com",
                type: OriginType.S3
              }
            ],
            defaultCacheBehavior: {
              targetOriginId: "s3-origin",
              viewerProtocolPolicy: ViewerProtocolPolicy.REDIRECT_TO_HTTPS,
              allowedMethods: [HttpMethod.GET, HttpMethod.HEAD]
            }
          });
        })
      ).toBeDefined();
    });

    it("should create Azure CDN endpoint configuration", () => {
      expect(
        Testing.synthScope((scope) => {
          new Cdn(scope, "test-azure-cdn", {
            provider: CloudProvider.AZURE,
            region: "East US",
            distributionName: "test-endpoint",
            origins: [
              {
                id: "blob-origin",
                domainName: "myaccount.blob.core.windows.net",
                type: OriginType.S3
              }
            ],
            defaultCacheBehavior: {
              targetOriginId: "blob-origin",
              viewerProtocolPolicy: ViewerProtocolPolicy.HTTPS_ONLY,
              allowedMethods: [HttpMethod.GET, HttpMethod.HEAD]
            }
          });
        })
      ).toBeDefined();
    });

    it("should create GCP Cloud CDN configuration", () => {
      expect(
        Testing.synthScope((scope) => {
          new Cdn(scope, "test-gcp-cdn", {
            provider: CloudProvider.GCP,
            region: "us-central1",
            distributionName: "test-cdn",
            origins: [
              {
                id: "storage-origin",
                domainName: "storage.googleapis.com",
                type: OriginType.S3,
                originPath: "/mybucket"
              }
            ],
            defaultCacheBehavior: {
              targetOriginId: "storage-origin",
              viewerProtocolPolicy: ViewerProtocolPolicy.REDIRECT_TO_HTTPS,
              allowedMethods: [HttpMethod.GET, HttpMethod.HEAD]
            }
          });
        })
      ).toBeDefined();
    });

    it("should throw error for missing origins", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new Cdn(scope, "test-no-origins", {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            distributionName: "test-distribution",
            origins: [],
            defaultCacheBehavior: {
              targetOriginId: "missing-origin",
              viewerProtocolPolicy: ViewerProtocolPolicy.REDIRECT_TO_HTTPS,
              allowedMethods: [HttpMethod.GET, HttpMethod.HEAD]
            }
          });
        });
      }).toThrow("At least one origin is required for CDN distribution");
    });

    it("should throw error for invalid distribution name", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new Cdn(scope, "test-invalid-name", {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            distributionName: "invalid..name",
            origins: [
              {
                id: "s3-origin",
                domainName: "mybucket.s3.amazonaws.com",
                type: OriginType.S3
              }
            ],
            defaultCacheBehavior: {
              targetOriginId: "s3-origin",
              viewerProtocolPolicy: ViewerProtocolPolicy.REDIRECT_TO_HTTPS,
              allowedMethods: [HttpMethod.GET, HttpMethod.HEAD]
            }
          });
        });
      }).toThrow("Distribution name must start and end with alphanumeric characters");
    });
  });

  describe("Workflow", () => {
    it("should create AWS Step Functions workflow configuration", () => {
      expect(
        Testing.synthScope((scope) => {
          new Workflow(scope, "test-aws-workflow", {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            workflowName: "TestWorkflow",
            workflowType: WorkflowType.STANDARD,
            definition: {
              format: WorkflowDefinitionFormat.ASL,
              content: {
                Comment: "Test workflow",
                StartAt: "Hello",
                States: {
                  Hello: {
                    Type: "Pass",
                    Result: "Hello World!",
                    End: true
                  }
                }
              }
            }
          });
        })
      ).toBeDefined();
    });

    it("should create Azure Logic App workflow configuration", () => {
      expect(
        Testing.synthScope((scope) => {
          new Workflow(scope, "test-azure-workflow", {
            provider: CloudProvider.AZURE,
            region: "East US",
            workflowName: "TestLogicApp",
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
            }
          });
        })
      ).toBeDefined();
    });

    it("should create GCP Workflows configuration", () => {
      expect(
        Testing.synthScope((scope) => {
          new Workflow(scope, "test-gcp-workflow", {
            provider: CloudProvider.GCP,
            region: "us-central1",
            workflowName: "TestWorkflow",
            workflowType: WorkflowType.STANDARD,
            definition: {
              format: WorkflowDefinitionFormat.WORKFLOWS_YAML,
              content: `
main:
  steps:
    - hello:
        return: "Hello from GCP Workflows!"
              `
            }
          });
        })
      ).toBeDefined();
    });

    it("should throw error for missing workflow name", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new Workflow(scope, "test-no-name", {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            workflowName: "",
            workflowType: WorkflowType.STANDARD,
            definition: {
              format: WorkflowDefinitionFormat.ASL,
              content: {}
            }
          });
        });
      }).toThrow("Workflow name is required");
    });

    it("should throw error for invalid definition format", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new Workflow(scope, "test-invalid-format", {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            workflowName: "TestWorkflow",
            workflowType: WorkflowType.STANDARD,
            definition: {
              format: WorkflowDefinitionFormat.LOGIC_APP_JSON,
              content: {}
            }
          });
        });
      }).toThrow("Definition format logic-app-json is not supported for provider aws");
    });
  });

  describe("Queue", () => {
    it("should create AWS SQS queue configuration", () => {
      expect(
        Testing.synthScope((scope) => {
          new Queue(scope, "test-aws-queue", {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            queueName: "test-queue",
            queueType: QueueType.STANDARD,
            messageRetention: { retentionPeriodSeconds: 1209600 },
            visibilityTimeout: { timeoutSeconds: 30 }
          });
        })
      ).toBeDefined();
    });

    it("should create Azure Queue Storage configuration", () => {
      expect(
        Testing.synthScope((scope) => {
          new Queue(scope, "test-azure-queue", {
            provider: CloudProvider.AZURE,
            region: "East US",
            queueName: "test-queue",
            queueType: QueueType.STANDARD,
            messageRetention: { retentionPeriodSeconds: 604800 },
            visibilityTimeout: { timeoutSeconds: 30 }
          });
        })
      ).toBeDefined();
    });

    it("should create GCP Pub/Sub topic configuration", () => {
      expect(
        Testing.synthScope((scope) => {
          new Queue(scope, "test-gcp-queue", {
            provider: CloudProvider.GCP,
            region: "us-central1",
            queueName: "test-topic",
            queueType: QueueType.TOPIC,
            topicConfig: {
              name: "test-topic",
              messageStoragePolicy: { allowedPersistenceRegions: ["us-central1"] }
            }
          });
        })
      ).toBeDefined();
    });

    it("should throw error for missing queue name", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new Queue(scope, "test-no-name", {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            queueName: "",
            queueType: QueueType.STANDARD
          });
        });
      }).toThrow("Queue name is required");
    });

    it("should throw error for invalid queue type", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new Queue(scope, "test-invalid-type", {
            provider: CloudProvider.AZURE,
            region: "East US",
            queueName: "test-queue",
            queueType: QueueType.FIFO // FIFO not supported on Azure
          });
        });
      }).toThrow("Queue type fifo is not supported for provider azure");
    });
  });

  describe("LoadBalancer", () => {
    it("should create AWS ALB configuration", () => {
      expect(
        Testing.synthScope((scope) => {
          new LoadBalancer(scope, "test-aws-lb", {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            loadBalancerName: "test-alb",
            loadBalancerType: LoadBalancerType.APPLICATION,
            scheme: LoadBalancerScheme.INTERNET_FACING,
            subnetIds: ["subnet-1", "subnet-2"],
            targetGroups: [{
              name: "test-tg",
              targetType: TargetType.INSTANCE,
              protocol: TargetGroupProtocol.HTTP,
              port: 80,
              vpcId: "vpc-123",
              healthCheck: {
                enabled: true,
                protocol: HealthCheckProtocol.HTTP,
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
                targetGroupArn: "test-tg"
              }]
            }]
          });
        })
      ).toBeDefined();
    });

    it("should create Azure Load Balancer configuration", () => {
      expect(
        Testing.synthScope((scope) => {
          new LoadBalancer(scope, "test-azure-lb", {
            provider: CloudProvider.AZURE,
            region: "East US",
            loadBalancerName: "test-lb",
            loadBalancerType: LoadBalancerType.AZURE_LOAD_BALANCER,
            scheme: LoadBalancerScheme.INTERNET_FACING,
            subnetIds: ["subnet-1", "subnet-2"],
            targetGroups: [{
              name: "test-backend-pool",
              targetType: TargetType.INSTANCE,
              protocol: TargetGroupProtocol.TCP,
              port: 80,
              vpcId: "vnet-123",
              healthCheck: {
                enabled: true,
                protocol: HealthCheckProtocol.HTTP,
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
                targetGroupArn: "test-backend-pool"
              }]
            }]
          });
        })
      ).toBeDefined();
    });

    it("should create GCP Load Balancer configuration", () => {
      expect(
        Testing.synthScope((scope) => {
          new LoadBalancer(scope, "test-gcp-lb", {
            provider: CloudProvider.GCP,
            region: "us-central1",
            loadBalancerName: "test-lb",
            loadBalancerType: LoadBalancerType.GCP_HTTP_LOAD_BALANCER,
            scheme: LoadBalancerScheme.INTERNET_FACING,
            subnetIds: ["projects/my-project/regions/us-central1/subnetworks/default", "projects/my-project/regions/us-central1/subnetworks/subnet-2"],
            targetGroups: [{
              name: "test-backend-service",
              targetType: TargetType.INSTANCE,
              protocol: TargetGroupProtocol.HTTP,
              port: 80,
              vpcId: "projects/my-project/global/networks/default",
              healthCheck: {
                enabled: true,
                protocol: HealthCheckProtocol.HTTP,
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
                targetGroupArn: "test-backend-service"
              }]
            }]
          });
        })
      ).toBeDefined();
    });

    it("should throw error for missing load balancer name", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new LoadBalancer(scope, "test-no-name", {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            loadBalancerName: "",
            loadBalancerType: LoadBalancerType.APPLICATION,
            scheme: LoadBalancerScheme.INTERNET_FACING,
            subnetIds: ["subnet-1", "subnet-2"],
            targetGroups: [],
            listeners: []
          });
        });
      }).toThrow("Load balancer name is required");
    });

    it("should throw error for invalid load balancer type", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new LoadBalancer(scope, "test-invalid-type", {
            provider: CloudProvider.AZURE,
            region: "East US",
            loadBalancerName: "test-lb",
            loadBalancerType: LoadBalancerType.APPLICATION, // AWS type not supported on Azure
            scheme: LoadBalancerScheme.INTERNET_FACING,
            subnetIds: ["subnet-1"],
            targetGroups: [],
            listeners: []
          });
        });
      }).toThrow("Load balancer type application is not supported for provider azure");
    });
  });

  describe("Notification", () => {
    it("should create AWS SNS topic configuration", () => {
      expect(
        Testing.synthScope((scope) => {
          new Notification(scope, "test-aws-notification", {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            topicName: "test-sns-topic",
            notificationType: NotificationType.TOPIC,
            displayName: "Test SNS Topic",
            description: "Test AWS SNS topic",
            encryption: {
              enabled: true,
              encryptionType: NotificationEncryptionType.SERVICE_MANAGED
            },
            subscriptions: [
              {
                name: "email-subscription",
                protocol: SubscriptionProtocol.EMAIL,
                endpoint: "test@example.com"
              }
            ]
          });
        })
      ).toBeDefined();
    });

    it("should create Azure Service Bus topic configuration", () => {
      expect(
        Testing.synthScope((scope) => {
          new Notification(scope, "test-azure-notification", {
            provider: CloudProvider.AZURE,
            region: "East US",
            topicName: "test-servicebus-topic",
            notificationType: NotificationType.SERVICE_BUS,
            displayName: "Test Service Bus Topic",
            description: "Test Azure Service Bus topic",
            serviceBusConfig: {
              requiresDuplicateDetection: false,
              enableBatchedOperations: true,
              maxSizeInMegabytes: 1024
            },
            subscriptions: [
              {
                name: "webhook-subscription",
                protocol: SubscriptionProtocol.WEBHOOK,
                endpoint: "https://example.com/webhook"
              }
            ]
          });
        })
      ).toBeDefined();
    });

    it("should create Azure Event Grid topic configuration", () => {
      expect(
        Testing.synthScope((scope) => {
          new Notification(scope, "test-eventgrid-notification", {
            provider: CloudProvider.AZURE,
            region: "East US",
            topicName: "test-eventgrid-topic",
            notificationType: NotificationType.EVENT_GRID,
            displayName: "Test Event Grid Topic",
            description: "Test Azure Event Grid topic",
            eventGridConfig: {
              eventSchema: EventSchema.EVENT_GRID_SCHEMA
            },
            subscriptions: [
              {
                name: "event-subscription",
                protocol: SubscriptionProtocol.WEBHOOK,
                endpoint: "https://example.com/events"
              }
            ]
          });
        })
      ).toBeDefined();
    });

    it("should create GCP Cloud Pub/Sub topic configuration", () => {
      expect(
        Testing.synthScope((scope) => {
          new Notification(scope, "test-gcp-notification", {
            provider: CloudProvider.GCP,
            region: "us-central1",
            topicName: "test-pubsub-topic",
            notificationType: NotificationType.TOPIC,
            displayName: "Test Pub/Sub Topic",
            description: "Test GCP Cloud Pub/Sub topic",
            messageRetention: {
              retentionPeriodSeconds: 604800
            },
            subscriptions: [
              {
                name: "push-subscription",
                protocol: SubscriptionProtocol.PUSH,
                endpoint: "https://example.com/push"
              },
              {
                name: "pull-subscription",
                protocol: SubscriptionProtocol.PULL,
                endpoint: ""
              }
            ]
          });
        })
      ).toBeDefined();
    });

    it("should throw error for missing topic name", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new Notification(scope, "test-no-name", {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            topicName: "",
            notificationType: NotificationType.TOPIC
          });
        });
      }).toThrow("Topic name is required");
    });

    it("should throw error for invalid topic name format", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new Notification(scope, "test-invalid-name", {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            topicName: "invalid..topic..name",
            notificationType: NotificationType.TOPIC
          });
        });
      }).toThrow("Topic name can only contain alphanumeric characters, hyphens, and underscores");
    });

    it("should throw error for FIFO topic without .fifo suffix", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new Notification(scope, "test-fifo-invalid", {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            topicName: "test-fifo-topic",
            notificationType: NotificationType.FIFO_TOPIC
          });
        });
      }).toThrow("FIFO topic names must end with '.fifo'");
    });

    it("should throw error for topic name too long", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new Notification(scope, "test-long-name", {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            topicName: "a".repeat(257),
            notificationType: NotificationType.TOPIC
          });
        });
      }).toThrow("Topic name cannot exceed 256 characters");
    });

    it("should throw error for subscription without name", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new Notification(scope, "test-invalid-subscription", {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            topicName: "test-topic",
            notificationType: NotificationType.TOPIC,
            subscriptions: [
              {
                name: "",
                protocol: SubscriptionProtocol.EMAIL,
                endpoint: "test@example.com"
              }
            ]
          });
        });
      }).toThrow("Subscription 0 name is required");
    });

    it("should throw error for subscription without endpoint", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new Notification(scope, "test-invalid-endpoint", {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            topicName: "test-topic",
            notificationType: NotificationType.TOPIC,
            subscriptions: [
              {
                name: "test-subscription",
                protocol: SubscriptionProtocol.EMAIL,
                endpoint: ""
              }
            ]
          });
        });
      }).toThrow("Subscription 0 endpoint is required");
    });
  });

  describe("Security Services", () => {
    it("should create AWS IAM security service", () => {
      const app = Testing.app();
      const stack = new TerraformStack(app, "test-stack");

      const security = new Security(stack, "test-security", {
        provider: CloudProvider.AWS,
        region: "us-east-1",
        name: "test-iam",
        securityType: SecurityType.IAM_USER,
        users: [
          {
            username: "test-user",
            email: "test@example.com",
            groups: ["developers"],
            policies: ["ReadOnlyAccess"]
          }
        ],
        groups: [
          {
            name: "developers",
            description: "Development team",
            policies: ["DeveloperAccess"]
          }
        ],
        roles: [
          {
            name: "EC2Role",
            description: "Role for EC2 instances",
            trustPolicy: {
              Version: "2012-10-17",
              Statement: [
                {
                  Effect: "Allow",
                  Principal: { Service: "ec2.amazonaws.com" },
                  Action: "sts:AssumeRole"
                }
              ]
            },
            policies: ["EC2FullAccess"]
          }
        ],
        policies: [
          {
            name: "CustomPolicy",
            description: "Custom policy for testing",
            document: {
              Version: "2012-10-17",
              Statement: [
                {
                  Effect: "Allow",
                  Action: ["s3:GetObject"],
                  Resource: ["arn:aws:s3:::my-bucket/*"]
                }
              ]
            }
          }
        ],
        mfaConfig: {
          enabled: true,
          gracePeriodDays: 30,
          requiredMethods: [MfaMethod.AUTHENTICATOR_APP]
        },
        auditConfig: {
          enabled: true,
          retentionDays: 90,
          auditEvents: [AuditEvent.LOGIN, AuditEvent.ROLE_ASSIGNMENT]
        }
      });

      expect(security).toBeDefined();
      expect(security.getSecurityName()).toBe("test-iam");
      expect(security.getSecurityType()).toBe(SecurityType.IAM_USER);

      const output = security.getSecurityOutput();
      expect(output.securityName).toBe("test-iam");
      expect(output.users).toHaveLength(1);
      expect(output.groups).toHaveLength(1);
      expect(output.roles).toHaveLength(1);
      expect(output.policies).toHaveLength(1);
      expect(output.attributes.provider).toBe("aws");
    });

    it("should create Azure AD security service", () => {
      const app = Testing.app();
      const stack = new TerraformStack(app, "test-stack");

      const security = new Security(stack, "test-security", {
        provider: CloudProvider.AZURE,
        region: "East US",
        name: "test-azure-ad",
        securityType: SecurityType.IAM_USER,
        users: [
          {
            username: "test-user@contoso.com",
            displayName: "Test User",
            email: "test-user@contoso.com",
            groups: ["developers"],
            mfaEnabled: true
          }
        ],
        groups: [
          {
            name: "developers",
            displayName: "Developers",
            description: "Development team",
            securityEnabled: true,
            mailEnabled: false
          }
        ],
        applications: [
          {
            name: "test-app",
            displayName: "Test Application",
            applicationType: ApplicationType.WEB,
            redirectUris: ["https://app.contoso.com/callback"],
            publicClient: false
          }
        ],
        serviceAccounts: [
          {
            name: "test-service-principal",
            displayName: "Test Service Principal",
            description: "Service principal for testing",
            roles: ["Contributor"]
          }
        ],
        accessControl: {
          conditionalAccess: [
            {
              name: "RequireMFA",
              state: "enabled",
              conditions: {
                users: {
                  includeUsers: ["all"]
                },
                applications: {
                  includeApplications: ["all"]
                }
              },
              grantControls: {
                operator: "OR",
                builtInControls: ["mfa"]
              }
            }
          ]
        }
      });

      expect(security).toBeDefined();
      expect(security.getSecurityName()).toBe("test-azure-ad");

      const output = security.getSecurityOutput();
      expect(output.users).toHaveLength(1);
      expect(output.groups).toHaveLength(1);
      expect(output.applications).toHaveLength(1);
      expect(output.serviceAccounts).toHaveLength(1);
      expect(output.attributes.provider).toBe("azure");
    });

    it("should create GCP Cloud IAM security service", () => {
      const app = Testing.app();
      const stack = new TerraformStack(app, "test-stack");

      const security = new Security(stack, "test-security", {
        provider: CloudProvider.GCP,
        region: "us-central1",
        name: "test-gcp-iam",
        securityType: SecurityType.SERVICE_ACCOUNT,
        users: [
          {
            username: "test-user",
            email: "test-user@example.com",
            groups: ["developers@example.com"]
          }
        ],
        groups: [
          {
            name: "developers",
            description: "Development team",
            members: ["test-user@example.com"]
          }
        ],
        roles: [
          {
            name: "CustomRole",
            description: "Custom role for testing",
            permissions: [
              "storage.objects.get",
              "storage.objects.list"
            ]
          }
        ],
        serviceAccounts: [
          {
            name: "test-service-account",
            displayName: "Test Service Account",
            description: "Service account for testing",
            projectId: "test-project",
            roles: ["roles/storage.viewer"],
            keys: [
              {
                keyType: ServiceAccountKeyType.USER_MANAGED,
                keyAlgorithm: "KEY_ALG_RSA_2048"
              }
            ]
          }
        ],
        policies: [
          {
            name: "TestPolicy",
            description: "Test IAM policy",
            document: {
              bindings: [
                {
                  role: "roles/viewer",
                  members: ["user:test-user@example.com"]
                }
              ]
            }
          }
        ]
      });

      expect(security).toBeDefined();
      expect(security.getSecurityName()).toBe("test-gcp-iam");
      expect(security.getSecurityType()).toBe(SecurityType.SERVICE_ACCOUNT);

      const output = security.getSecurityOutput();
      expect(output.users).toHaveLength(1);
      expect(output.groups).toHaveLength(1);
      expect(output.roles).toHaveLength(1);
      expect(output.serviceAccounts).toHaveLength(1);
      expect(output.policies).toHaveLength(1);
      expect(output.attributes.provider).toBe("gcp");
    });

    it("should throw error for missing security name", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new Security(scope, "test-no-name", {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            name: "",
            securityType: SecurityType.IAM_USER
          });
        });
      }).toThrow("Security service name is required");
    });

    it("should throw error for invalid security name format", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new Security(scope, "test-invalid-name", {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            name: "invalid name with spaces!",
            securityType: SecurityType.IAM_USER
          });
        });
      }).toThrow("Security service name can only contain alphanumeric characters, hyphens, and underscores");
    });

    it("should throw error for user without username", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new Security(scope, "test-invalid-user", {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            name: "test-security",
            securityType: SecurityType.IAM_USER,
            users: [
              {
                username: "",
                email: "test@example.com"
              }
            ]
          });
        });
      }).toThrow("User 0 username is required");
    });

    it("should throw error for user with invalid email", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new Security(scope, "test-invalid-email", {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            name: "test-security",
            securityType: SecurityType.IAM_USER,
            users: [
              {
                username: "test-user",
                email: "invalid-email"
              }
            ]
          });
        });
      }).toThrow("User 0 email format is invalid");
    });

    it("should throw error for group without name", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new Security(scope, "test-invalid-group", {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            name: "test-security",
            securityType: SecurityType.IAM_GROUP,
            groups: [
              {
                name: "",
                description: "Test group"
              }
            ]
          });
        });
      }).toThrow("Group 0 name is required");
    });

    it("should throw error for role without name", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new Security(scope, "test-invalid-role", {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            name: "test-security",
            securityType: SecurityType.IAM_ROLE,
            roles: [
              {
                name: "",
                description: "Test role"
              }
            ]
          });
        });
      }).toThrow("Role 0 name is required");
    });

    it("should throw error for policy without name", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new Security(scope, "test-invalid-policy", {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            name: "test-security",
            securityType: SecurityType.IAM_POLICY,
            policies: [
              {
                name: "",
                document: {
                  Version: "2012-10-17",
                  Statement: []
                }
              }
            ]
          });
        });
      }).toThrow("Policy 0 name is required");
    });

    it("should throw error for policy without document", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new Security(scope, "test-invalid-policy-doc", {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            name: "test-security",
            securityType: SecurityType.IAM_POLICY,
            policies: [
              {
                name: "TestPolicy",
                document: undefined as any
              }
            ]
          });
        });
      }).toThrow("Policy 0 document is required");
    });

    it("should throw error for service account without name", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new Security(scope, "test-invalid-sa", {
            provider: CloudProvider.GCP,
            region: "us-central1",
            name: "test-security",
            securityType: SecurityType.SERVICE_ACCOUNT,
            serviceAccounts: [
              {
                name: "",
                description: "Test service account"
              }
            ]
          });
        });
      }).toThrow("Service account 0 name is required");
    });

    it("should create AWS security service with key management", () => {
      let securityInstance: Security;
      Testing.synthScope((scope) => {
        securityInstance = new Security(scope, "test-aws-security-kms", {
          provider: CloudProvider.AWS,
          region: "us-east-1",
          name: "test-aws-security-kms",
          securityType: SecurityType.IAM_USER,
          keyManagement: {
            enabled: true,
            keys: [
              {
                name: "test-encryption-key",
                description: "Test encryption key",
                keyType: KeyType.SYMMETRIC,
                keyUsage: [KeyUsage.ENCRYPT_DECRYPT],
                algorithm: KeyAlgorithm.AES_256
              }
            ],
            secrets: [
              {
                name: "test-secret",
                description: "Test secret",
                secretType: SecretType.OPAQUE,
                value: "secret-value"
              }
            ],
            certificates: [
              {
                name: "test-certificate",
                description: "Test certificate",
                certificateType: CertificateType.SELF_SIGNED,
                subject: {
                  commonName: "test.example.com"
                },
                keyAlgorithm: KeyAlgorithm.RSA_2048,
                keySize: 2048,
                validityPeriod: 365
              }
            ]
          }
        });
        return securityInstance;
      });

      expect(securityInstance!).toBeDefined();
      const output = securityInstance!.getSecurityOutput();
      expect(output.keyManagement).toBeDefined();
      expect(output.keyManagement?.encryptionKeys).toHaveLength(1);
      expect(output.keyManagement?.secrets).toHaveLength(1);
      expect(output.keyManagement?.certificates).toHaveLength(1);
    });

    it("should create Azure security service with key management", () => {
      let securityInstance: Security;
      Testing.synthScope((scope) => {
        securityInstance = new Security(scope, "test-azure-security-kv", {
          provider: CloudProvider.AZURE,
          region: "East US",
          name: "test-azure-security-kv",
          securityType: SecurityType.IAM_USER,
          keyManagement: {
            enabled: true,
            keyVaults: [
              {
                name: "test-key-vault",
                description: "Test key vault",
                vaultType: VaultType.STANDARD,
                softDeleteEnabled: true,
                purgeProtectionEnabled: false
              }
            ],
            keys: [
              {
                name: "test-key-vault-key",
                description: "Test Key Vault key",
                keyType: KeyType.RSA,
                keyUsage: [KeyUsage.ENCRYPT_DECRYPT, KeyUsage.SIGN_VERIFY],
                algorithm: KeyAlgorithm.RSA_2048
              }
            ],
            secrets: [
              {
                name: "test-key-vault-secret",
                description: "Test Key Vault secret",
                secretType: SecretType.DATABASE_CREDENTIALS,
                contentType: "application/json"
              }
            ]
          }
        });
        return securityInstance;
      });

      expect(securityInstance!).toBeDefined();
      const output = securityInstance!.getSecurityOutput();
      expect(output.keyManagement).toBeDefined();
      expect(output.keyManagement?.keyVaults).toHaveLength(1);
      expect(output.keyManagement?.encryptionKeys).toHaveLength(1);
      expect(output.keyManagement?.secrets).toHaveLength(1);
    });

    it("should create GCP security service with key management", () => {
      let securityInstance: Security;
      Testing.synthScope((scope) => {
        securityInstance = new Security(scope, "test-gcp-security-kms", {
          provider: CloudProvider.GCP,
          region: "us-central1",
          name: "test-gcp-security-kms",
          securityType: SecurityType.SERVICE_ACCOUNT,
          keyManagement: {
            enabled: true,
            keys: [
              {
                name: "test-cloud-kms-key",
                description: "Test Cloud KMS key",
                keyType: KeyType.SYMMETRIC,
                keyUsage: [KeyUsage.ENCRYPT_DECRYPT],
                algorithm: KeyAlgorithm.AES_256
              }
            ],
            secrets: [
              {
                name: "test-secret-manager-secret",
                description: "Test Secret Manager secret",
                secretType: SecretType.API_KEY
              }
            ],
            certificates: [
              {
                name: "test-certificate-manager-cert",
                description: "Test Certificate Manager certificate",
                certificateType: CertificateType.MANAGED,
                subject: {
                  commonName: "gcp.example.com"
                },
                keyAlgorithm: KeyAlgorithm.RSA_2048,
                keySize: 2048,
                validityPeriod: 365
              }
            ]
          }
        });
        return securityInstance;
      });

      expect(securityInstance!).toBeDefined();
      const output = securityInstance!.getSecurityOutput();
      expect(output.keyManagement).toBeDefined();
      expect(output.keyManagement?.encryptionKeys).toHaveLength(1);
      expect(output.keyManagement?.secrets).toHaveLength(1);
      expect(output.keyManagement?.certificates).toHaveLength(1);
    });

    it("should support key management operations", async () => {
      let securityInstance: Security;
      Testing.synthScope((scope) => {
        securityInstance = new Security(scope, "test-key-operations", {
          provider: CloudProvider.AWS,
          region: "us-east-1",
          name: "test-key-operations",
          securityType: SecurityType.IAM_USER,
          keyManagement: {
            enabled: true,
            keys: [],
            secrets: [],
            certificates: []
          }
        });
        return securityInstance;
      });

      // Test encryption key operations
      const keyConfig = {
        name: "test-operation-key",
        description: "Test key for operations",
        keyType: KeyType.SYMMETRIC,
        keyUsage: [KeyUsage.ENCRYPT_DECRYPT],
        algorithm: KeyAlgorithm.AES_256
      };

      const keyOutput = securityInstance!.createEncryptionKey(keyConfig);
      expect(keyOutput).toBeDefined();
      expect(keyOutput.keyName).toBe("test-operation-key");

      // Test secret operations
      const secretConfig = {
        name: "test-operation-secret",
        description: "Test secret for operations",
        secretType: SecretType.OPAQUE,
        value: "test-secret-value"
      };

      const secretOutput = securityInstance!.createSecret(secretConfig);
      expect(secretOutput).toBeDefined();
      expect(secretOutput.secretName).toBe("test-operation-secret");

      // Test encryption/decryption
      const plaintext = "Hello, World!";
      const encrypted = await securityInstance!.encryptData("test-operation-key", plaintext);
      expect(encrypted).toContain("encrypted");

      const decrypted = await securityInstance!.decryptData("test-operation-key", encrypted);
      expect(decrypted).toBe(plaintext);

      // Test data key generation
      const dataKey = await securityInstance!.generateDataKey("test-operation-key");
      expect(dataKey.plaintext).toBeDefined();
      expect(dataKey.ciphertext).toBeDefined();

      // Test secret value operations
      const secretValue = await securityInstance!.getSecretValue("test-operation-secret");
      expect(secretValue).toBeDefined();

      securityInstance!.updateSecretValue("test-operation-secret", "new-secret-value");

      // Test key rotation
      securityInstance!.rotateKey("test-operation-key");

      // Test deletion operations
      securityInstance!.deleteEncryptionKey("test-operation-key");
      securityInstance!.deleteSecret("test-operation-secret");
    });
  });
});
