// Copyright (c) HashiCorp, Inc
// SPDX-License-Identifier: MPL-2.0

import { Testing } from "cdktf";
import "cdktf/lib/testing/adapters/jest";
import {
  Vpc,
  CloudProvider,
} from "../../src";

describe("VPC", () => {
  describe("AWS VPC", () => {
    it("should create basic AWS VPC", () => {
      const vpc = Testing.synthScope((scope) => {
        return new Vpc(scope, "test-aws-vpc", {
          provider: CloudProvider.AWS,
          region: "us-east-1",
          cidrBlock: "10.0.0.0/16",
          subnets: [
            {
              name: "public-subnet",
              cidrBlock: "10.0.1.0/24",
              isPublic: true,
            },
          ],
        });
      });

      expect(vpc).toBeDefined();
      expect(vpc.getProvider()).toBe(CloudProvider.AWS);
      expect(vpc.getRegion()).toBe("us-east-1");
      expect(vpc.getCidrBlock()).toBe("10.0.0.0/16");
    });

    it("should create AWS VPC with multiple subnets", () => {
      const vpc = Testing.synthScope((scope) => {
        return new Vpc(scope, "test-aws-vpc-multi", {
          provider: CloudProvider.AWS,
          region: "us-east-1",
          cidrBlock: "10.0.0.0/16",
          subnets: [
            {
              name: "public-subnet-1",
              cidrBlock: "10.0.1.0/24",
              isPublic: true,
              availabilityZone: "us-east-1a",
            },
            {
              name: "public-subnet-2",
              cidrBlock: "10.0.2.0/24",
              isPublic: true,
              availabilityZone: "us-east-1b",
            },
            {
              name: "private-subnet-1",
              cidrBlock: "10.0.10.0/24",
              isPublic: false,
              availabilityZone: "us-east-1a",
            },
            {
              name: "private-subnet-2",
              cidrBlock: "10.0.11.0/24",
              isPublic: false,
              availabilityZone: "us-east-1b",
            },
          ],
          enableDnsHostnames: true,
          enableDnsSupport: true,
          tags: {
            Environment: "production",
            Team: "infrastructure",
          },
        });
      });

      expect(vpc).toBeDefined();
      const subnetIds = vpc.getSubnetIds();
      expect(Object.keys(subnetIds)).toHaveLength(4);
    });

    it("should create AWS VPC with NAT Gateway", () => {
      const vpc = Testing.synthScope((scope) => {
        return new Vpc(scope, "test-aws-vpc-nat", {
          provider: CloudProvider.AWS,
          region: "us-west-2",
          cidrBlock: "172.16.0.0/16",
          subnets: [
            {
              name: "public-subnet",
              cidrBlock: "172.16.1.0/24",
              isPublic: true,
            },
            {
              name: "private-subnet",
              cidrBlock: "172.16.10.0/24",
              isPublic: false,
            },
          ],
          natGateway: {
            enabled: true,
            subnetName: "public-subnet",
          },
        });
      });

      expect(vpc).toBeDefined();
    });

    it("should handle AWS VPC with custom route tables", () => {
      const vpc = Testing.synthScope((scope) => {
        return new Vpc(scope, "test-aws-vpc-routes", {
          provider: CloudProvider.AWS,
          region: "us-east-1",
          cidrBlock: "10.0.0.0/16",
          subnets: [
            {
              name: "public-subnet",
              cidrBlock: "10.0.1.0/24",
              isPublic: true,
            },
          ],
          customRoutes: [
            {
              destinationCidrBlock: "192.168.0.0/16",
              gatewayId: "vgw-12345678",
            },
          ],
        });
      });

      expect(vpc).toBeDefined();
    });
  });

  describe("Azure Virtual Network", () => {
    it("should create basic Azure VNet", () => {
      const vpc = Testing.synthScope((scope) => {
        return new Vpc(scope, "test-azure-vnet", {
          provider: CloudProvider.AZURE,
          region: "East US",
          cidrBlock: "10.1.0.0/16",
          subnets: [
            {
              name: "default-subnet",
              cidrBlock: "10.1.1.0/24",
              isPublic: true,
            },
          ],
          metadata: {
            resourceGroupName: "rg-networking",
          },
        });
      });

      expect(vpc).toBeDefined();
      expect(vpc.getProvider()).toBe(CloudProvider.AZURE);
      expect(vpc.getRegion()).toBe("East US");
      expect(vpc.getCidrBlock()).toBe("10.1.0.0/16");
    });

    it("should create Azure VNet with network security groups", () => {
      const vpc = Testing.synthScope((scope) => {
        return new Vpc(scope, "test-azure-vnet-nsg", {
          provider: CloudProvider.AZURE,
          region: "West Europe",
          cidrBlock: "192.168.0.0/16",
          subnets: [
            {
              name: "web-subnet",
              cidrBlock: "192.168.1.0/24",
              isPublic: true,
              securityGroup: {
                name: "web-nsg",
                rules: [
                  {
                    name: "allow-http",
                    priority: 100,
                    direction: "Inbound",
                    access: "Allow",
                    protocol: "Tcp",
                    sourcePortRange: "*",
                    destinationPortRange: "80",
                    sourceAddressPrefix: "*",
                    destinationAddressPrefix: "*",
                  },
                  {
                    name: "allow-https",
                    priority: 110,
                    direction: "Inbound",
                    access: "Allow",
                    protocol: "Tcp",
                    sourcePortRange: "*",
                    destinationPortRange: "443",
                    sourceAddressPrefix: "*",
                    destinationAddressPrefix: "*",
                  },
                ],
              },
            },
            {
              name: "app-subnet",
              cidrBlock: "192.168.2.0/24",
              isPublic: false,
              securityGroup: {
                name: "app-nsg",
                rules: [
                  {
                    name: "allow-app",
                    priority: 100,
                    direction: "Inbound",
                    access: "Allow",
                    protocol: "Tcp",
                    sourcePortRange: "*",
                    destinationPortRange: "8080",
                    sourceAddressPrefix: "192.168.1.0/24",
                    destinationAddressPrefix: "*",
                  },
                ],
              },
            },
          ],
        });
      });

      expect(vpc).toBeDefined();
    });

    it("should create Azure VNet with peering", () => {
      const vpc = Testing.synthScope((scope) => {
        return new Vpc(scope, "test-azure-vnet-peering", {
          provider: CloudProvider.AZURE,
          region: "East US",
          cidrBlock: "10.2.0.0/16",
          subnets: [
            {
              name: "default-subnet",
              cidrBlock: "10.2.1.0/24",
              isPublic: true,
            },
          ],
          peering: [
            {
              name: "peer-to-hub",
              remoteVnetId: "/subscriptions/sub-id/resourceGroups/rg-hub/providers/Microsoft.Network/virtualNetworks/hub-vnet",
              allowVnetAccess: true,
              allowForwardedTraffic: true,
              allowGatewayTransit: false,
              useRemoteGateways: true,
            },
          ],
          metadata: {
            resourceGroupName: "rg-spoke",
          },
        });
      });

      expect(vpc).toBeDefined();
    });
  });

  describe("GCP Virtual Private Cloud", () => {
    it("should create basic GCP VPC", () => {
      const vpc = Testing.synthScope((scope) => {
        return new Vpc(scope, "test-gcp-vpc", {
          provider: CloudProvider.GCP,
          region: "us-central1",
          cidrBlock: "10.2.0.0/16",
          subnets: [
            {
              name: "default-subnet",
              cidrBlock: "10.2.1.0/24",
              isPublic: true,
            },
          ],
          metadata: {
            projectId: "my-gcp-project",
          },
        });
      });

      expect(vpc).toBeDefined();
      expect(vpc.getProvider()).toBe(CloudProvider.GCP);
      expect(vpc.getRegion()).toBe("us-central1");
      expect(vpc.getCidrBlock()).toBe("10.2.0.0/16");
    });

    it("should create GCP VPC with firewall rules", () => {
      const vpc = Testing.synthScope((scope) => {
        return new Vpc(scope, "test-gcp-vpc-firewall", {
          provider: CloudProvider.GCP,
          region: "europe-west1",
          cidrBlock: "10.3.0.0/16",
          subnets: [
            {
              name: "web-subnet",
              cidrBlock: "10.3.1.0/24",
              isPublic: true,
            },
            {
              name: "app-subnet",
              cidrBlock: "10.3.2.0/24",
              isPublic: false,
            },
          ],
          firewallRules: [
            {
              name: "allow-http-https",
              direction: "INGRESS",
              priority: 1000,
              sourceRanges: ["0.0.0.0/0"],
              targetTags: ["web-server"],
              allowed: [{ protocol: "tcp", ports: ["80", "443"] }],
            },
            {
              name: "allow-ssh",
              direction: "INGRESS",
              priority: 1000,
              sourceRanges: ["0.0.0.0/0"],
              targetTags: ["ssh-access"],
              allowed: [{ protocol: "tcp", ports: ["22"] }],
            },
          ],
        });
      });

      expect(vpc).toBeDefined();
    });

    it("should create GCP VPC with custom routing", () => {
      const vpc = Testing.synthScope((scope) => {
        return new Vpc(scope, "test-gcp-vpc-routing", {
          provider: CloudProvider.GCP,
          region: "asia-southeast1",
          cidrBlock: "10.4.0.0/16",
          subnets: [
            {
              name: "subnet-1",
              cidrBlock: "10.4.1.0/24",
              isPublic: true,
            },
          ],
          routingMode: "CUSTOM",
          routes: [
            {
              name: "custom-route",
              destRange: "192.168.0.0/16",
              nextHopGateway: "default-internet-gateway",
              priority: 1000,
            },
          ],
        });
      });

      expect(vpc).toBeDefined();
    });

    it("should create GCP VPC with VPC peering", () => {
      const vpc = Testing.synthScope((scope) => {
        return new Vpc(scope, "test-gcp-vpc-peering", {
          provider: CloudProvider.GCP,
          region: "us-central1",
          cidrBlock: "10.5.0.0/16",
          subnets: [
            {
              name: "default-subnet",
              cidrBlock: "10.5.1.0/24",
              isPublic: true,
            },
          ],
          peering: [
            {
              name: "peer-to-shared",
              peerNetwork: "projects/shared-project/global/networks/shared-vpc",
              autoCreateRoutes: true,
              importCustomRoutes: false,
              exportCustomRoutes: false,
            },
          ],
          metadata: {
            projectId: "my-gcp-project",
          },
        });
      });

      expect(vpc).toBeDefined();
    });
  });

  describe("Validation", () => {
    it("should throw error for invalid CIDR block", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new Vpc(scope, "test-invalid-cidr", {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            cidrBlock: "invalid-cidr",
          });
        });
      }).toThrow("Invalid CIDR block format");
    });

    it("should throw error for overlapping subnet CIDR blocks", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new Vpc(scope, "test-overlapping-subnets", {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            cidrBlock: "10.0.0.0/16",
            subnets: [
              {
                name: "subnet-1",
                cidrBlock: "10.0.1.0/24",
                isPublic: true,
              },
              {
                name: "subnet-2",
                cidrBlock: "10.0.1.0/24", // Same CIDR as subnet-1
                isPublic: false,
              },
            ],
          });
        });
      }).toThrow("Subnet CIDR blocks cannot overlap");
    });

    it("should throw error for subnet CIDR outside VPC CIDR", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new Vpc(scope, "test-subnet-outside-vpc", {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            cidrBlock: "10.0.0.0/16",
            subnets: [
              {
                name: "invalid-subnet",
                cidrBlock: "192.168.1.0/24", // Outside VPC CIDR
                isPublic: true,
              },
            ],
          });
        });
      }).toThrow("Subnet CIDR block must be within VPC CIDR block");
    });

    it("should throw error for missing subnet name", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new Vpc(scope, "test-missing-subnet-name", {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            cidrBlock: "10.0.0.0/16",
            subnets: [
              {
                name: "",
                cidrBlock: "10.0.1.0/24",
                isPublic: true,
              },
            ],
          });
        });
      }).toThrow("Subnet name is required");
    });

    it("should throw error for duplicate subnet names", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new Vpc(scope, "test-duplicate-subnet-names", {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            cidrBlock: "10.0.0.0/16",
            subnets: [
              {
                name: "duplicate-name",
                cidrBlock: "10.0.1.0/24",
                isPublic: true,
              },
              {
                name: "duplicate-name",
                cidrBlock: "10.0.2.0/24",
                isPublic: false,
              },
            ],
          });
        });
      }).toThrow("Subnet names must be unique within the VPC");
    });

    it("should validate NAT Gateway configuration", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new Vpc(scope, "test-invalid-nat", {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            cidrBlock: "10.0.0.0/16",
            subnets: [
              {
                name: "private-subnet",
                cidrBlock: "10.0.1.0/24",
                isPublic: false,
              },
            ],
            natGateway: {
              enabled: true,
              subnetName: "non-existent-subnet",
            },
          });
        });
      }).toThrow("NAT Gateway subnet 'non-existent-subnet' not found");
    });
  });

  describe("VPC Operations", () => {
    it("should support VPC lifecycle operations", () => {
      const vpc = Testing.synthScope((scope) => {
        return new Vpc(scope, "test-operations", {
          provider: CloudProvider.AWS,
          region: "us-east-1",
          cidrBlock: "10.0.0.0/16",
          subnets: [
            {
              name: "test-subnet",
              cidrBlock: "10.0.1.0/24",
              isPublic: true,
            },
          ],
        });
      });

      expect(vpc.getVpcId()).toBeDefined();
      expect(vpc.getCidrBlock()).toBe("10.0.0.0/16");
      expect(vpc.getProvider()).toBe(CloudProvider.AWS);
      expect(vpc.getRegion()).toBe("us-east-1");

      const subnetIds = vpc.getSubnetIds();
      expect(Object.keys(subnetIds)).toHaveLength(1);
      expect(subnetIds["test-subnet"]).toBeDefined();
    });

    it("should provide resource identifiers", () => {
      const vpc = Testing.synthScope((scope) => {
        return new Vpc(scope, "test-identifiers", {
          provider: CloudProvider.AWS,
          region: "us-east-1",
          cidrBlock: "10.0.0.0/16",
          subnets: [
            {
              name: "test-subnet",
              cidrBlock: "10.0.1.0/24",
              isPublic: true,
            },
          ],
        });
      });

      expect(vpc.getResourceId()).toBeDefined();
      expect(vpc.getResourceArn()).toBeDefined();
      expect(vpc.getVpcId()).toBeDefined();
    });
  });

  describe("Cross-Provider Consistency", () => {
    it("should maintain consistent interface across providers", () => {
      const configs = [
        {
          provider: CloudProvider.AWS,
          region: "us-east-1",
          metadata: undefined,
        },
        {
          provider: CloudProvider.AZURE,
          region: "East US",
          metadata: { resourceGroupName: "rg-test" },
        },
        {
          provider: CloudProvider.GCP,
          region: "us-central1",
          metadata: { projectId: "test-project" },
        },
      ];

      configs.forEach((config, index) => {
        const vpc = Testing.synthScope((scope) => {
          return new Vpc(scope, `test-vpc-${index}`, {
            provider: config.provider,
            region: config.region,
            cidrBlock: "10.0.0.0/16",
            subnets: [
              {
                name: "test-subnet",
                cidrBlock: "10.0.1.0/24",
                isPublic: true,
              },
            ],
            metadata: config.metadata,
          });
        });

        expect(vpc.getProvider()).toBe(config.provider);
        expect(vpc.getRegion()).toBe(config.region);
        expect(vpc.getCidrBlock()).toBe("10.0.0.0/16");
        expect(vpc.getVpcId()).toBeDefined();
        expect(vpc.getResourceId()).toBeDefined();
        expect(vpc.getResourceArn()).toBeDefined();
      });
    });
  });
});
