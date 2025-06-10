// Copyright (c) HashiCorp, Inc
// SPDX-License-Identifier: MPL-2.0

import { Testing } from "cdktf";
import "cdktf/lib/testing/adapters/jest";
import {
  ComputeInstance,
  CloudProvider,
  StandardInstanceSize,
  OperatingSystem,
} from "../../src";

describe("ComputeInstance", () => {
  describe("AWS EC2 Instances", () => {
    it("should create basic AWS instance", () => {
      const instance = Testing.synthScope((scope) => {
        return new ComputeInstance(scope, "test-aws-instance", {
          provider: CloudProvider.AWS,
          region: "us-east-1",
          instanceType: StandardInstanceSize.SMALL,
          operatingSystem: OperatingSystem.UBUNTU,
        });
      });

      expect(instance).toBeDefined();
      expect(instance.getProvider()).toBe(CloudProvider.AWS);
      expect(instance.getRegion()).toBe("us-east-1");
      expect(instance.getInstanceType()).toBe("t3.micro");
    });

    it("should create AWS instance with custom configuration", () => {
      const instance = Testing.synthScope((scope) => {
        return new ComputeInstance(scope, "test-aws-custom", {
          provider: CloudProvider.AWS,
          region: "us-west-2",
          instanceType: StandardInstanceSize.LARGE,
          operatingSystem: OperatingSystem.AMAZON_LINUX,
          network: {
            assignPublicIp: false,
            securityGroupIds: ["sg-12345678"],
            subnetId: "subnet-12345678",
          },
          storage: {
            rootDiskSizeGb: 100,
            rootDiskType: "gp3",
            dataDisks: [{ sizeGb: 500, type: "gp3", encrypted: true }],
          },
          auth: {
            keyPairName: "my-keypair",
          },
          tags: {
            Environment: "test",
            Application: "web-server",
          },
        });
      });

      expect(instance).toBeDefined();
      expect(instance.getInstanceType()).toBe("t3.large");
      expect(instance.getTags().Environment).toBe("test");
    });

    it("should create AWS instance with user data", () => {
      const userData = `#!/bin/bash
        apt-get update
        apt-get install -y nginx
        systemctl start nginx`;

      const instance = Testing.synthScope((scope) => {
        return new ComputeInstance(scope, "test-aws-userdata", {
          provider: CloudProvider.AWS,
          region: "us-east-1",
          instanceType: StandardInstanceSize.MEDIUM,
          operatingSystem: OperatingSystem.UBUNTU,
          userData,
        });
      });

      expect(instance).toBeDefined();
    });

    it("should handle custom instance types", () => {
      const instance = Testing.synthScope((scope) => {
        return new ComputeInstance(scope, "test-aws-custom-type", {
          provider: CloudProvider.AWS,
          region: "us-east-1",
          instanceType: "m5.xlarge",
          operatingSystem: OperatingSystem.UBUNTU,
        });
      });

      expect(instance.getInstanceType()).toBe("m5.xlarge");
    });

    it("should handle custom AMI", () => {
      const instance = Testing.synthScope((scope) => {
        return new ComputeInstance(scope, "test-aws-custom-ami", {
          provider: CloudProvider.AWS,
          region: "us-east-1",
          instanceType: StandardInstanceSize.SMALL,
          imageId: "ami-12345678",
        });
      });

      expect(instance).toBeDefined();
    });
  });

  describe("Azure Virtual Machines", () => {
    it("should create basic Azure VM", () => {
      const instance = Testing.synthScope((scope) => {
        return new ComputeInstance(scope, "test-azure-vm", {
          provider: CloudProvider.AZURE,
          region: "East US",
          instanceType: StandardInstanceSize.MEDIUM,
          operatingSystem: OperatingSystem.UBUNTU,
          auth: {
            username: "azureuser",
            sshPublicKey: "ssh-rsa AAAAB3NzaC1yc2EAAAADAQABAAABAQ...",
          },
        });
      });

      expect(instance).toBeDefined();
      expect(instance.getProvider()).toBe(CloudProvider.AZURE);
      expect(instance.getRegion()).toBe("East US");
      expect(instance.getInstanceType()).toBe("Standard_B2s");
    });

    it("should create Azure VM with password authentication", () => {
      const instance = Testing.synthScope((scope) => {
        return new ComputeInstance(scope, "test-azure-password", {
          provider: CloudProvider.AZURE,
          region: "West Europe",
          instanceType: StandardInstanceSize.LARGE,
          operatingSystem: OperatingSystem.WINDOWS_SERVER,
          auth: {
            username: "adminuser",
            password: "ComplexPassword123!",
          },
        });
      });

      expect(instance).toBeDefined();
      expect(instance.getInstanceType()).toBe("Standard_B4ms");
    });

    it("should create Azure VM with advanced configuration", () => {
      const instance = Testing.synthScope((scope) => {
        return new ComputeInstance(scope, "test-azure-advanced", {
          provider: CloudProvider.AZURE,
          region: "West Europe",
          instanceType: StandardInstanceSize.LARGE,
          operatingSystem: OperatingSystem.UBUNTU,
          auth: {
            username: "azureuser",
            sshPublicKey: "ssh-rsa AAAAB3NzaC1yc2EAAAADAQABAAABAQ...",
          },
          network: {
            assignPublicIp: true,
            securityGroupIds: ["nsg-web"],
            subnetId: "subnet-web",
          },
          storage: {
            rootDiskSizeGb: 128,
            rootDiskType: "Premium_LRS",
            dataDisks: [{ sizeGb: 1024, type: "Premium_LRS", encrypted: true }],
          },
          metadata: {
            resourceGroupName: "rg-compute",
            availabilitySetName: "as-web",
          },
        });
      });

      expect(instance).toBeDefined();
    });

    it("should handle custom Azure VM sizes", () => {
      const instance = Testing.synthScope((scope) => {
        return new ComputeInstance(scope, "test-azure-custom-size", {
          provider: CloudProvider.AZURE,
          region: "East US",
          instanceType: "Standard_D4s_v3",
          operatingSystem: OperatingSystem.UBUNTU,
          auth: {
            username: "azureuser",
            sshPublicKey: "ssh-rsa AAAAB3NzaC1yc2EAAAADAQABAAABAQ...",
          },
        });
      });

      expect(instance.getInstanceType()).toBe("Standard_D4s_v3");
    });
  });

  describe("GCP Compute Engine", () => {
    it("should create basic GCP instance", () => {
      const instance = Testing.synthScope((scope) => {
        return new ComputeInstance(scope, "test-gcp-instance", {
          provider: CloudProvider.GCP,
          region: "us-central1",
          instanceType: StandardInstanceSize.LARGE,
          operatingSystem: OperatingSystem.UBUNTU,
        });
      });

      expect(instance).toBeDefined();
      expect(instance.getProvider()).toBe(CloudProvider.GCP);
      expect(instance.getRegion()).toBe("us-central1");
      expect(instance.getInstanceType()).toBe("e2-standard-4");
    });

    it("should create GCP instance with advanced configuration", () => {
      const instance = Testing.synthScope((scope) => {
        return new ComputeInstance(scope, "test-gcp-advanced", {
          provider: CloudProvider.GCP,
          region: "europe-west1",
          instanceType: StandardInstanceSize.MEDIUM,
          operatingSystem: OperatingSystem.UBUNTU,
          network: {
            assignPublicIp: false,
            subnetId: "projects/my-project/regions/europe-west1/subnetworks/private-subnet",
            tags: ["web-server", "internal"],
          },
          storage: {
            rootDiskSizeGb: 20,
            rootDiskType: "pd-standard",
            dataDisks: [
              { sizeGb: 500, type: "pd-ssd", encrypted: true },
              { sizeGb: 1000, type: "pd-standard", encrypted: false },
            ],
          },
          metadata: {
            projectId: "my-gcp-project",
            zone: "europe-west1-b",
            labels: {
              environment: "production",
              team: "backend",
            },
          },
          serviceAccount: {
            email: "compute-sa@my-project.iam.gserviceaccount.com",
            scopes: ["https://www.googleapis.com/auth/cloud-platform"],
          },
        });
      });

      expect(instance).toBeDefined();
    });

    it("should handle custom GCP machine types", () => {
      const instance = Testing.synthScope((scope) => {
        return new ComputeInstance(scope, "test-gcp-custom-type", {
          provider: CloudProvider.GCP,
          region: "us-central1",
          instanceType: "n1-standard-4",
          operatingSystem: OperatingSystem.UBUNTU,
        });
      });

      expect(instance.getInstanceType()).toBe("n1-standard-4");
    });

    it("should handle custom GCP images", () => {
      const instance = Testing.synthScope((scope) => {
        return new ComputeInstance(scope, "test-gcp-custom-image", {
          provider: CloudProvider.GCP,
          region: "us-central1",
          instanceType: StandardInstanceSize.SMALL,
          imageId: "projects/my-project/global/images/my-custom-image",
        });
      });

      expect(instance).toBeDefined();
    });
  });

  describe("Validation", () => {
    it("should throw error for unsupported region", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new ComputeInstance(scope, "test-invalid-region", {
            provider: CloudProvider.AWS,
            region: "invalid-region",
            instanceType: StandardInstanceSize.SMALL,
            operatingSystem: OperatingSystem.UBUNTU,
          });
        });
      }).toThrow("Region invalid-region is not supported for provider aws");
    });

    it("should throw error when neither imageId nor operatingSystem is provided", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new ComputeInstance(scope, "test-no-os", {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            instanceType: StandardInstanceSize.SMALL,
            imageId: undefined,
            operatingSystem: undefined,
          } as any);
        });
      }).toThrow("Either imageId or operatingSystem must be specified");
    });

    it("should throw error for invalid disk size", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new ComputeInstance(scope, "test-invalid-disk", {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            instanceType: StandardInstanceSize.SMALL,
            operatingSystem: OperatingSystem.UBUNTU,
            storage: {
              rootDiskSizeGb: 5, // Too small
            },
          });
        });
      }).toThrow("Root disk size must be at least 8 GB");
    });

    it("should throw error for invalid instance name", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new ComputeInstance(scope, "test-invalid-name", {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            instanceType: StandardInstanceSize.SMALL,
            operatingSystem: OperatingSystem.UBUNTU,
            name: "invalid name with spaces!",
          });
        });
      }).toThrow("Instance name can only contain alphanumeric characters, hyphens, and underscores");
    });

    it("should validate Azure authentication requirements", () => {
      // Azure should work without auth (with warning)
      const instance = Testing.synthScope((scope) => {
        return new ComputeInstance(scope, "test-azure-no-auth", {
          provider: CloudProvider.AZURE,
          region: "East US",
          instanceType: StandardInstanceSize.SMALL,
          operatingSystem: OperatingSystem.UBUNTU,
        });
      });

      expect(instance).toBeDefined();
    });

    it("should validate storage configuration", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new ComputeInstance(scope, "test-invalid-storage", {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            instanceType: StandardInstanceSize.SMALL,
            operatingSystem: OperatingSystem.UBUNTU,
            storage: {
              dataDisks: [{ sizeGb: 0, type: "gp3" }], // Invalid size
            },
          });
        });
      }).toThrow("Data disk size must be greater than 0");
    });
  });

  describe("Instance Operations", () => {
    it("should support instance lifecycle operations", () => {
      const instance = Testing.synthScope((scope) => {
        return new ComputeInstance(scope, "test-operations", {
          provider: CloudProvider.AWS,
          region: "us-east-1",
          instanceType: StandardInstanceSize.SMALL,
          operatingSystem: OperatingSystem.UBUNTU,
        });
      });

      expect(instance.getInstanceId()).toBeDefined();
      expect(instance.getInstanceType()).toBe("t3.micro");
      expect(instance.getProvider()).toBe(CloudProvider.AWS);
      expect(instance.getRegion()).toBe("us-east-1");
    });

    it("should provide resource identifiers", () => {
      const instance = Testing.synthScope((scope) => {
        return new ComputeInstance(scope, "test-identifiers", {
          provider: CloudProvider.AWS,
          region: "us-east-1",
          instanceType: StandardInstanceSize.MEDIUM,
          operatingSystem: OperatingSystem.UBUNTU,
        });
      });

      expect(instance.getResourceId()).toBeDefined();
      expect(instance.getResourceArn()).toBeDefined();
      expect(instance.getInstanceId()).toBeDefined();
    });
  });

  describe("Cross-Provider Consistency", () => {
    it("should maintain consistent interface across providers", () => {
      const configs = [
        {
          provider: CloudProvider.AWS,
          region: "us-east-1",
          auth: undefined,
        },
        {
          provider: CloudProvider.AZURE,
          region: "East US",
          auth: {
            username: "azureuser",
            sshPublicKey: "ssh-rsa AAAAB3NzaC1yc2EAAAADAQABAAABAQ...",
          },
        },
        {
          provider: CloudProvider.GCP,
          region: "us-central1",
          auth: undefined,
        },
      ];

      configs.forEach((config, index) => {
        const instance = Testing.synthScope((scope) => {
          return new ComputeInstance(scope, `test-instance-${index}`, {
            provider: config.provider,
            region: config.region,
            instanceType: StandardInstanceSize.SMALL,
            operatingSystem: OperatingSystem.UBUNTU,
            auth: config.auth,
          });
        });

        expect(instance.getProvider()).toBe(config.provider);
        expect(instance.getRegion()).toBe(config.region);
        expect(instance.getInstanceId()).toBeDefined();
        expect(instance.getResourceId()).toBeDefined();
        expect(instance.getResourceArn()).toBeDefined();
      });
    });

    it("should handle standard instance sizes consistently", () => {
      const sizes = [StandardInstanceSize.SMALL, StandardInstanceSize.MEDIUM, StandardInstanceSize.LARGE];
      const expectedTypes = {
        [CloudProvider.AWS]: ["t3.micro", "t3.medium", "t3.large"],
        [CloudProvider.AZURE]: ["Standard_B1s", "Standard_B2s", "Standard_B4ms"],
        [CloudProvider.GCP]: ["e2-micro", "e2-medium", "e2-standard-4"],
      };

      Object.values(CloudProvider).forEach((provider) => {
        sizes.forEach((size, index) => {
          const instance = Testing.synthScope((scope) => {
            return new ComputeInstance(scope, `test-${provider}-${size}`, {
              provider,
              region: provider === CloudProvider.AZURE ? "East US" : provider === CloudProvider.GCP ? "us-central1" : "us-east-1",
              instanceType: size,
              operatingSystem: OperatingSystem.UBUNTU,
              auth: provider === CloudProvider.AZURE ? {
                username: "azureuser",
                sshPublicKey: "ssh-rsa AAAAB3NzaC1yc2EAAAADAQABAAABAQ...",
              } : undefined,
            });
          });

          expect(instance.getInstanceType()).toBe(expectedTypes[provider][index]);
        });
      });
    });
  });
});
