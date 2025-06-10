/**
 * Multi-Cloud CDK Library - Basic Usage Examples
 * 
 * This file demonstrates basic usage of the multi-cloud CDK library
 * for creating compute instances across different cloud providers.
 */

import { Construct } from "constructs";
import { App, TerraformStack } from "cdktf";
import { 
  ComputeInstance, 
  CloudProvider, 
  StandardInstanceSize, 
  OperatingSystem 
} from "../src";

class BasicUsageStack extends TerraformStack {
  constructor(scope: Construct, id: string) {
    super(scope, id);

    // Example 1: Simple AWS EC2 instance with standard size
    const awsInstance = new ComputeInstance(this, "aws-web-server", {
      provider: CloudProvider.AWS,
      region: "us-east-1",
      instanceType: StandardInstanceSize.SMALL,
      operatingSystem: OperatingSystem.UBUNTU,
      name: "my-aws-web-server",
      tags: {
        Environment: "development",
        Project: "multi-cloud-demo"
      },
      network: {
        assignPublicIp: true
      },
      auth: {
        sshKeyName: "my-aws-key" // Assumes key pair already exists
      },
      userData: `#!/bin/bash
        apt-get update
        apt-get install -y nginx
        systemctl start nginx
        systemctl enable nginx
        echo "<h1>Hello from AWS!</h1>" > /var/www/html/index.html
      `
    });

    // Example 2: Azure VM with custom instance type
    const azureInstance = new ComputeInstance(this, "azure-web-server", {
      provider: CloudProvider.AZURE,
      region: "East US",
      instanceType: "Standard_B2s", // Custom Azure VM size
      operatingSystem: OperatingSystem.UBUNTU,
      name: "my-azure-web-server",
      tags: {
        Environment: "development",
        Project: "multi-cloud-demo"
      },
      network: {
        assignPublicIp: true
      },
      auth: {
        username: "azureuser",
        sshPublicKey: "ssh-rsa AAAAB3NzaC1yc2E... your-public-key-here"
      },
      storage: {
        rootDiskSizeGb: 50,
        rootDiskType: "premium"
      },
      userData: `#!/bin/bash
        apt-get update
        apt-get install -y nginx
        systemctl start nginx
        systemctl enable nginx
        echo "<h1>Hello from Azure!</h1>" > /var/www/html/index.html
      `
    });

    // Example 3: GCP Compute Engine with data disks
    const gcpInstance = new ComputeInstance(this, "gcp-web-server", {
      provider: CloudProvider.GCP,
      region: "us-central1",
      instanceType: StandardInstanceSize.MEDIUM,
      operatingSystem: OperatingSystem.UBUNTU,
      name: "my-gcp-web-server",
      tags: {
        environment: "development", // GCP labels are lowercase
        project: "multi-cloud-demo"
      },
      network: {
        assignPublicIp: true
      },
      auth: {
        username: "gcpuser",
        sshPublicKey: "ssh-rsa AAAAB3NzaC1yc2E... your-public-key-here"
      },
      storage: {
        rootDiskSizeGb: 30,
        rootDiskType: "ssd",
        dataDisks: [
          {
            sizeGb: 100,
            type: "ssd",
            mountPoint: "/data"
          }
        ]
      },
      userData: `#!/bin/bash
        apt-get update
        apt-get install -y nginx
        systemctl start nginx
        systemctl enable nginx
        echo "<h1>Hello from GCP!</h1>" > /var/www/html/index.html
        
        # Format and mount data disk
        mkfs.ext4 /dev/sdb
        mkdir -p /data
        mount /dev/sdb /data
        echo "/dev/sdb /data ext4 defaults 0 0" >> /etc/fstab
      `
    });

    // Example 4: Windows Server instance on AWS
    const windowsInstance = new ComputeInstance(this, "aws-windows-server", {
      provider: CloudProvider.AWS,
      region: "us-west-2",
      instanceType: StandardInstanceSize.LARGE,
      operatingSystem: OperatingSystem.WINDOWS_SERVER,
      name: "my-windows-server",
      tags: {
        Environment: "production",
        Project: "multi-cloud-demo",
        OS: "Windows"
      },
      network: {
        assignPublicIp: true
      },
      storage: {
        rootDiskSizeGb: 100,
        rootDiskType: "premium"
      },
      userData: `<powershell>
        # Install IIS
        Install-WindowsFeature -name Web-Server -IncludeManagementTools
        
        # Create a simple HTML page
        $html = "<h1>Hello from AWS Windows Server!</h1>"
        $html | Out-File -FilePath C:\\inetpub\\wwwroot\\index.html -Encoding utf8
        
        # Start IIS
        Start-Service W3SVC
      </powershell>`
    });

    // Output instance information
    console.log("AWS Instance ID:", awsInstance.getInstanceId());
    console.log("Azure Instance ID:", azureInstance.getInstanceId());
    console.log("GCP Instance ID:", gcpInstance.getInstanceId());
    console.log("Windows Instance ID:", windowsInstance.getInstanceId());
  }
}

// Create and synthesize the stack
const app = new App();
new BasicUsageStack(app, "basic-usage-stack");
app.synth();
