/**
 * Multi-Cloud CDK Library - Advanced Usage Examples
 * 
 * This file demonstrates advanced usage patterns including
 * multi-region deployments, custom configurations, and
 * provider-specific features.
 */

import { Construct } from "constructs";
import { App, TerraformStack } from "cdktf";
import {
  ComputeInstance,
  CloudProvider,
  StandardInstanceSize,
  OperatingSystem,
  getInstanceType
} from "../src";

class AdvancedUsageStack extends TerraformStack {
  constructor(scope: Construct, id: string) {
    super(scope, id);

    // Example 1: Multi-region deployment across all providers
    this.createMultiRegionDeployment();

    // Example 2: High-availability setup with load balancing
    this.createHighAvailabilitySetup();

    // Example 3: Development vs Production configurations
    this.createEnvironmentSpecificConfigs();
  }

  /**
   * Creates instances across multiple regions and providers
   */
  private createMultiRegionDeployment(): void {
    const regions = {
      [CloudProvider.AWS]: ["us-east-1", "us-west-2", "eu-west-1"],
      [CloudProvider.AZURE]: ["East US", "West US 2", "West Europe"],
      [CloudProvider.GCP]: ["us-central1", "us-west1", "europe-west1"]
    };

    Object.entries(regions).forEach(([provider, regionList]) => {
      regionList.forEach((region, index) => {
        new ComputeInstance(this, `${provider}-instance-${index}`, {
          provider: provider as CloudProvider,
          region: region,
          instanceType: StandardInstanceSize.SMALL,
          operatingSystem: OperatingSystem.UBUNTU,
          name: `multi-region-${provider}-${index}`,
          tags: {
            Environment: "production",
            Region: region,
            Provider: provider,
            Purpose: "multi-region-deployment"
          },
          network: {
            assignPublicIp: true
          },
          auth: {
            username: "admin",
            sshPublicKey: "ssh-rsa AAAAB3NzaC1yc2E... your-public-key-here"
          },
          monitoring: true,
          userData: this.getRegionSpecificUserData(provider as CloudProvider, region)
        });
      });
    });
  }

  /**
   * Creates a high-availability setup with multiple instances
   */
  private createHighAvailabilitySetup(): void {
    // Create multiple instances behind a load balancer (conceptual)
    const haConfig = {
      provider: CloudProvider.AWS,
      region: "us-east-1",
      instanceCount: 3,
      instanceType: StandardInstanceSize.MEDIUM,
      operatingSystem: OperatingSystem.UBUNTU
    };

    for (let i = 0; i < haConfig.instanceCount; i++) {
      new ComputeInstance(this, `ha-instance-${i}`, {
        provider: haConfig.provider,
        region: haConfig.region,
        instanceType: haConfig.instanceType,
        operatingSystem: haConfig.operatingSystem,
        name: `ha-web-server-${i}`,
        tags: {
          Environment: "production",
          Role: "web-server",
          HAGroup: "web-tier",
          Instance: `${i + 1}`
        },
        network: {
          assignPublicIp: true,
          // In a real scenario, you'd specify different subnets for HA
          subnetId: `subnet-${i % 2 === 0 ? 'a' : 'b'}`
        },
        auth: {
          sshKeyName: "ha-key-pair"
        },
        storage: {
          rootDiskSizeGb: 50,
          rootDiskType: "ssd",
          dataDisks: [
            {
              sizeGb: 200,
              type: "ssd",
              mountPoint: "/var/www"
            }
          ]
        },
        monitoring: true,
        metadata: {
          enabled: true,
          version: "v2",
          requireTokens: true
        },
        userData: `#!/bin/bash
          apt-get update
          apt-get install -y nginx awscli
          
          # Configure nginx with instance-specific content
          echo "<h1>HA Web Server ${i + 1}</h1>" > /var/www/html/index.html
          echo "<p>Instance ID: $(curl -s http://169.254.169.254/latest/meta-data/instance-id)</p>" >> /var/www/html/index.html
          
          systemctl start nginx
          systemctl enable nginx
          
          # Setup log forwarding (conceptual)
          echo "Setting up centralized logging..."
        `
      });
    }
  }

  /**
   * Creates environment-specific configurations
   */
  private createEnvironmentSpecificConfigs(): void {
    const environments = [
      {
        name: "development",
        instanceType: StandardInstanceSize.SMALL,
        monitoring: false,
        diskSize: 20,
        diskType: "standard"
      },
      {
        name: "staging", 
        instanceType: StandardInstanceSize.MEDIUM,
        monitoring: true,
        diskSize: 50,
        diskType: "ssd"
      },
      {
        name: "production",
        instanceType: StandardInstanceSize.LARGE,
        monitoring: true,
        diskSize: 100,
        diskType: "premium"
      }
    ];

    environments.forEach(env => {
      // AWS instance for each environment
      new ComputeInstance(this, `aws-${env.name}`, {
        provider: CloudProvider.AWS,
        region: "us-east-1",
        instanceType: env.instanceType,
        operatingSystem: OperatingSystem.AMAZON_LINUX,
        name: `aws-app-${env.name}`,
        tags: {
          Environment: env.name,
          CostCenter: env.name === "production" ? "prod-ops" : "dev-ops",
          AutoShutdown: env.name === "development" ? "true" : "false"
        },
        network: {
          assignPublicIp: env.name !== "production" // No public IP for prod
        },
        storage: {
          rootDiskSizeGb: env.diskSize,
          rootDiskType: env.diskType
        },
        monitoring: env.monitoring,
        userData: this.getEnvironmentUserData(env.name)
      });

      // Azure instance for each environment
      new ComputeInstance(this, `azure-${env.name}`, {
        provider: CloudProvider.AZURE,
        region: "East US",
        instanceType: getInstanceType(CloudProvider.AZURE, env.instanceType),
        operatingSystem: OperatingSystem.UBUNTU,
        name: `azure-app-${env.name}`,
        tags: {
          environment: env.name,
          costcenter: env.name === "production" ? "prod-ops" : "dev-ops"
        },
        network: {
          assignPublicIp: env.name !== "production"
        },
        storage: {
          rootDiskSizeGb: env.diskSize,
          rootDiskType: env.diskType
        },
        auth: {
          username: "azureuser",
          sshPublicKey: "ssh-rsa AAAAB3NzaC1yc2E... your-public-key-here"
        },
        userData: this.getEnvironmentUserData(env.name)
      });
    });
  }

  /**
   * Generates region-specific user data
   */
  private getRegionSpecificUserData(provider: CloudProvider, region: string): string {
    return `#!/bin/bash
      apt-get update
      apt-get install -y nginx curl
      
      # Create region-specific content
      cat > /var/www/html/index.html << EOF
      <h1>Multi-Cloud Instance</h1>
      <p>Provider: ${provider}</p>
      <p>Region: ${region}</p>
      <p>Deployed at: $(date)</p>
      <p>Hostname: $(hostname)</p>
      EOF
      
      systemctl start nginx
      systemctl enable nginx
      
      # Install cloud-specific monitoring agents
      case "${provider}" in
        "aws")
          # Install CloudWatch agent
          wget https://s3.amazonaws.com/amazoncloudwatch-agent/amazon_linux/amd64/latest/amazon-cloudwatch-agent.rpm
          ;;
        "azure")
          # Install Azure Monitor agent
          echo "Installing Azure Monitor agent..."
          ;;
        "gcp")
          # Install Stackdriver agent
          curl -sSO https://dl.google.com/cloudagents/add-logging-agent-repo.sh
          ;;
      esac
    `;
  }

  /**
   * Generates environment-specific user data
   */
  private getEnvironmentUserData(environment: string): string {
    const configs = {
      development: {
        logLevel: "debug",
        features: "all",
        monitoring: "basic"
      },
      staging: {
        logLevel: "info", 
        features: "production",
        monitoring: "enhanced"
      },
      production: {
        logLevel: "warn",
        features: "production",
        monitoring: "full"
      }
    };

    const config = configs[environment as keyof typeof configs];

    return `#!/bin/bash
      apt-get update
      apt-get install -y nginx
      
      # Environment-specific configuration
      cat > /etc/app-config.json << EOF
      {
        "environment": "${environment}",
        "logLevel": "${config.logLevel}",
        "features": "${config.features}",
        "monitoring": "${config.monitoring}"
      }
      EOF
      
      # Create environment-specific content
      cat > /var/www/html/index.html << EOF
      <h1>${environment.toUpperCase()} Environment</h1>
      <p>Log Level: ${config.logLevel}</p>
      <p>Features: ${config.features}</p>
      <p>Monitoring: ${config.monitoring}</p>
      EOF
      
      systemctl start nginx
      systemctl enable nginx
    `;
  }
}

// Create and synthesize the stack
const app = new App();
new AdvancedUsageStack(app, "advanced-usage-stack");
app.synth();
