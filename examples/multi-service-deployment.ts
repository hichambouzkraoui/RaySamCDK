/**
 * Multi-Cloud CDK Library - Multi-Service Deployment Example
 * 
 * This file demonstrates how to use the multi-cloud CDK library
 * to deploy a complete infrastructure stack with VPC, storage,
 * compute, serverless functions, and container services.
 */

import { Construct } from "constructs";
import { App, TerraformStack } from "cdktf";
import { 
  // Core types
  CloudProvider, 
  StandardInstanceSize, 
  OperatingSystem,
  StorageAccessTier,
  FunctionRuntime,
  ContainerOrchestrator,
  
  // Services
  Vpc,
  ObjectStorage,
  ComputeInstance,
  
  // Configurations
  VpcConfig,
  ObjectStorageConfig,
  ComputeInstanceConfig,
  ServerlessFunctionConfig,
  ContainerServiceConfig
} from "../src";

class MultiServiceStack extends TerraformStack {
  constructor(scope: Construct, id: string) {
    super(scope, id);

    // Deploy the same infrastructure across all three cloud providers
    this.deployToAws();
    this.deployToAzure();
    this.deployToGcp();
  }

  /**
   * Deploy complete infrastructure to AWS
   */
  private deployToAws(): void {
    console.log("=== Deploying to AWS ===");

    // 1. Create VPC
    const awsVpc = new Vpc(this, "aws-vpc", {
      provider: CloudProvider.AWS,
      region: "us-east-1",
      name: "aws-main-vpc",
      cidrBlock: "10.0.0.0/16",
      enableDnsHostnames: true,
      enableDnsSupport: true,
      subnets: [
        {
          name: "public-subnet-1",
          cidrBlock: "10.0.1.0/24",
          availabilityZone: "us-east-1a",
          isPublic: true
        },
        {
          name: "public-subnet-2", 
          cidrBlock: "10.0.2.0/24",
          availabilityZone: "us-east-1b",
          isPublic: true
        },
        {
          name: "private-subnet-1",
          cidrBlock: "10.0.10.0/24",
          availabilityZone: "us-east-1a",
          isPublic: false
        },
        {
          name: "private-subnet-2",
          cidrBlock: "10.0.11.0/24",
          availabilityZone: "us-east-1b",
          isPublic: false
        }
      ],
      internetGateway: {
        enabled: true
      },
      natGateway: {
        enabled: true,
        count: 2
      },
      tags: {
        Environment: "production",
        Project: "multi-cloud-demo"
      }
    });

    // 2. Create S3 bucket for application data
    const awsStorage = new ObjectStorage(this, "aws-app-storage", {
      provider: CloudProvider.AWS,
      region: "us-east-1",
      bucketName: "my-app-data-aws-bucket",
      accessTier: StorageAccessTier.HOT,
      versioning: {
        enabled: true
      },
      encryption: {
        type: "aes256"
      },
      lifecycleRules: [
        {
          id: "transition-to-ia",
          status: "enabled",
          transitions: [
            {
              days: 30,
              storageClass: StorageAccessTier.COOL
            },
            {
              days: 90,
              storageClass: StorageAccessTier.ARCHIVE
            }
          ]
        }
      ],
      tags: {
        Environment: "production",
        Purpose: "application-data"
      }
    });

    // 3. Create EC2 instances in private subnets
    const awsWebServer = new ComputeInstance(this, "aws-web-server", {
      provider: CloudProvider.AWS,
      region: "us-east-1",
      instanceType: StandardInstanceSize.MEDIUM,
      operatingSystem: OperatingSystem.UBUNTU,
      name: "aws-web-server",
      network: {
        subnetId: awsVpc.getSubnetId("private-subnet-1"),
        securityGroupIds: [awsVpc.getDefaultSecurityGroupId()],
        assignPublicIp: false
      },
      storage: {
        rootDiskSizeGb: 50,
        rootDiskType: "ssd",
        dataDisks: [
          {
            sizeGb: 100,
            type: "ssd"
          }
        ]
      },
      auth: {
        sshKeyName: "aws-production-key"
      },
      monitoring: true,
      userData: `#!/bin/bash
        apt-get update
        apt-get install -y nginx docker.io
        systemctl start nginx docker
        systemctl enable nginx docker
        echo "<h1>AWS Web Server</h1>" > /var/www/html/index.html
      `,
      tags: {
        Environment: "production",
        Role: "web-server"
      }
    });

    console.log(`AWS VPC ID: ${awsVpc.getVpcId()}`);
    console.log(`AWS S3 Bucket: ${awsStorage.getBucketName()}`);
    console.log(`AWS Instance ID: ${awsWebServer.getInstanceId()}`);
  }

  /**
   * Deploy complete infrastructure to Azure
   */
  private deployToAzure(): void {
    console.log("=== Deploying to Azure ===");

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
          cidrBlock: "10.1.10.0/24",
          isPublic: false
        }
      ],
      natGateway: {
        enabled: true,
        count: 1
      },
      tags: {
        environment: "production",
        project: "multi-cloud-demo"
      }
    });

    // 2. Create Blob Storage
    const azureStorage = new ObjectStorage(this, "azure-app-storage", {
      provider: CloudProvider.AZURE,
      region: "East US",
      bucketName: "my-app-data-azure-container",
      accessTier: StorageAccessTier.HOT,
      versioning: {
        enabled: false // Azure Blob versioning is different
      },
      encryption: {
        type: "platform-managed"
      },
      tags: {
        environment: "production",
        purpose: "application-data"
      }
    });

    // 3. Create Virtual Machine
    const azureVm = new ComputeInstance(this, "azure-web-server", {
      provider: CloudProvider.AZURE,
      region: "East US",
      instanceType: StandardInstanceSize.MEDIUM,
      operatingSystem: OperatingSystem.UBUNTU,
      name: "azure-web-server",
      network: {
        subnetId: azureVnet.getSubnetId("private-subnet"),
        assignPublicIp: false
      },
      storage: {
        rootDiskSizeGb: 50,
        rootDiskType: "premium"
      },
      auth: {
        username: "azureuser",
        sshPublicKey: "ssh-rsa AAAAB3NzaC1yc2E... your-public-key-here"
      },
      userData: `#!/bin/bash
        apt-get update
        apt-get install -y nginx docker.io
        systemctl start nginx docker
        systemctl enable nginx docker
        echo "<h1>Azure Web Server</h1>" > /var/www/html/index.html
      `,
      tags: {
        environment: "production",
        role: "web-server"
      }
    });

    console.log(`Azure VNet ID: ${azureVnet.getVpcId()}`);
    console.log(`Azure Storage Container: ${azureStorage.getBucketName()}`);
    console.log(`Azure VM ID: ${azureVm.getInstanceId()}`);
  }

  /**
   * Deploy complete infrastructure to GCP
   */
  private deployToGcp(): void {
    console.log("=== Deploying to GCP ===");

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
          cidrBlock: "10.2.10.0/24",
          isPublic: false
        }
      ],
      natGateway: {
        enabled: true,
        count: 1
      },
      tags: {
        environment: "production",
        project: "multi-cloud-demo"
      }
    });

    // 2. Create Cloud Storage bucket
    const gcpStorage = new ObjectStorage(this, "gcp-app-storage", {
      provider: CloudProvider.GCP,
      region: "us-central1",
      bucketName: "my-app-data-gcp-bucket",
      accessTier: StorageAccessTier.HOT,
      versioning: {
        enabled: true
      },
      encryption: {
        type: "platform-managed"
      },
      lifecycleRules: [
        {
          id: "delete-old-versions",
          status: "enabled",
          noncurrentVersionExpiration: {
            days: 30
          }
        }
      ],
      tags: {
        environment: "production",
        purpose: "application-data"
      }
    });

    // 3. Create Compute Engine instance
    const gcpInstance = new ComputeInstance(this, "gcp-web-server", {
      provider: CloudProvider.GCP,
      region: "us-central1",
      instanceType: StandardInstanceSize.MEDIUM,
      operatingSystem: OperatingSystem.UBUNTU,
      name: "gcp-web-server",
      network: {
        subnetId: gcpVpc.getSubnetId("private-subnet"),
        assignPublicIp: false
      },
      storage: {
        rootDiskSizeGb: 50,
        rootDiskType: "ssd"
      },
      auth: {
        username: "gcpuser",
        sshPublicKey: "ssh-rsa AAAAB3NzaC1yc2E... your-public-key-here"
      },
      userData: `#!/bin/bash
        apt-get update
        apt-get install -y nginx docker.io
        systemctl start nginx docker
        systemctl enable nginx docker
        echo "<h1>GCP Web Server</h1>" > /var/www/html/index.html
      `,
      tags: {
        environment: "production",
        role: "web-server"
      }
    });

    console.log(`GCP VPC ID: ${gcpVpc.getVpcId()}`);
    console.log(`GCP Storage Bucket: ${gcpStorage.getBucketName()}`);
    console.log(`GCP Instance ID: ${gcpInstance.getInstanceId()}`);
  }
}

// Create and synthesize the stack
const app = new App();
new MultiServiceStack(app, "multi-service-deployment");
app.synth();
