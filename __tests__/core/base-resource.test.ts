// Copyright (c) HashiCorp, Inc
// SPDX-License-Identifier: MPL-2.0

import { Construct } from "constructs";
import { Testing } from "cdktf";
import { BaseResource } from "../../src/core/base-resource";
import { BaseResourceConfig, CloudProvider } from "../../src/core/types";

// Test implementation of BaseResource for testing purposes
class TestResource extends BaseResource {
  private readonly resourceId: string;
  private readonly resourceArn: string;

  constructor(scope: Construct, id: string, config: BaseResourceConfig) {
    super(scope, id, config);
    this.resourceId = `test-${id}`;
    this.resourceArn = `arn:${this.provider}:test:${this.region}:123456789012:resource/${this.resourceId}`;
  }

  protected createResource(): void {
    // Mock implementation - no actual resource creation
  }

  public getResourceId(): string {
    return this.resourceId;
  }

  public getResourceArn(): string {
    return this.resourceArn;
  }
}

describe("BaseResource", () => {
  describe("Constructor", () => {
    it("should create resource with valid configuration", () => {
      let resource: TestResource;

      Testing.synthScope((scope) => {
        resource = new TestResource(scope, "test-resource", {
          provider: CloudProvider.AWS,
          region: "us-east-1",
          tags: { Environment: "test" },
          name: "my-resource",
        });
        return resource;
      });

      expect(resource!).toBeDefined();
      expect(resource!.getProvider()).toBe(CloudProvider.AWS);
      expect(resource!.getRegion()).toBe("us-east-1");
      expect(resource!.getResourceName()).toBe("my-resource");
    });

    it("should use id as name when name is not provided", () => {
      let resource: TestResource;

      Testing.synthScope((scope) => {
        resource = new TestResource(scope, "test-resource", {
          provider: CloudProvider.AWS,
          region: "us-east-1",
        });
        return resource;
      });

      expect(resource!.getResourceName()).toBe("test-resource");
    });

    it("should add default tags", () => {
      let resource: TestResource;

      Testing.synthScope((scope) => {
        resource = new TestResource(scope, "test-resource", {
          provider: CloudProvider.AWS,
          region: "us-east-1",
          tags: { Environment: "test" },
        });
        return resource;
      });

      const tags = resource!.getTags();
      expect(tags.ManagedBy).toBe("MultiCloudCDK");
      expect(tags.Provider).toBe("aws");
      expect(tags.Region).toBe("us-east-1");
      expect(tags.Environment).toBe("test");
    });

    it("should merge user tags with default tags", () => {
      let resource: TestResource;

      Testing.synthScope((scope) => {
        resource = new TestResource(scope, "test-resource", {
          provider: CloudProvider.AWS,
          region: "us-east-1",
          tags: {
            Environment: "production",
            Team: "platform",
            Application: "web-app",
          },
        });
        return resource;
      });

      const tags = resource!.getTags();
      expect(tags.ManagedBy).toBe("MultiCloudCDK");
      expect(tags.Provider).toBe("aws");
      expect(tags.Region).toBe("us-east-1");
      expect(tags.Environment).toBe("production");
      expect(tags.Team).toBe("platform");
      expect(tags.Application).toBe("web-app");
    });
  });

  describe("Validation", () => {
    it("should throw error for missing provider", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new TestResource(scope, "test-resource", {
            provider: undefined as any,
            region: "us-east-1",
          });
        });
      }).toThrow("Provider is required");
    });

    it("should throw error for missing region", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new TestResource(scope, "test-resource", {
            provider: CloudProvider.AWS,
            region: undefined as any,
          });
        });
      }).toThrow("Region is required");
    });

    it("should throw error for invalid provider", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new TestResource(scope, "test-resource", {
            provider: "invalid-provider" as any,
            region: "us-east-1",
          });
        });
      }).toThrow("Unsupported provider: invalid-provider");
    });
  });

  describe("Resource Name Generation", () => {
    it("should generate AWS-compatible names", () => {
      const resource = Testing.synthScope((scope) => {
        return new TestResource(scope, "test-resource", {
          provider: CloudProvider.AWS,
          region: "us-east-1",
        });
      });

      const generatedName = resource.generateResourceName("My Test Resource!");
      expect(generatedName).toBe("my-test-resource-");
      expect(generatedName.length).toBeLessThanOrEqual(255);
    });

    it("should generate Azure-compatible names", () => {
      const resource = Testing.synthScope((scope) => {
        return new TestResource(scope, "test-resource", {
          provider: CloudProvider.AZURE,
          region: "East US",
        });
      });

      const generatedName = resource.generateResourceName("My Test Resource!");
      expect(generatedName).toBe("my_test_resource_");
      expect(generatedName.length).toBeLessThanOrEqual(80);
    });

    it("should generate GCP-compatible names", () => {
      const resource = Testing.synthScope((scope) => {
        return new TestResource(scope, "test-resource", {
          provider: CloudProvider.GCP,
          region: "us-central1",
        });
      });

      const generatedName = resource.generateResourceName("My Test Resource!");
      expect(generatedName).toBe("my-test-resource-");
      expect(generatedName.length).toBeLessThanOrEqual(63);
    });

    it("should handle very long names", () => {
      const longName = "a".repeat(300);
      
      const awsResource = Testing.synthScope((scope) => {
        return new TestResource(scope, "test-resource", {
          provider: CloudProvider.AWS,
          region: "us-east-1",
        });
      });

      const azureResource = Testing.synthScope((scope) => {
        return new TestResource(scope, "test-resource", {
          provider: CloudProvider.AZURE,
          region: "East US",
        });
      });

      const gcpResource = Testing.synthScope((scope) => {
        return new TestResource(scope, "test-resource", {
          provider: CloudProvider.GCP,
          region: "us-central1",
        });
      });

      expect(awsResource.generateResourceName(longName).length).toBeLessThanOrEqual(255);
      expect(azureResource.generateResourceName(longName).length).toBeLessThanOrEqual(80);
      expect(gcpResource.generateResourceName(longName).length).toBeLessThanOrEqual(63);
    });
  });

  describe("Getter Methods", () => {
    it("should return correct provider", () => {
      const awsResource = Testing.synthScope((scope) => {
        return new TestResource(scope, "test-resource", {
          provider: CloudProvider.AWS,
          region: "us-east-1",
        });
      });

      const azureResource = Testing.synthScope((scope) => {
        return new TestResource(scope, "test-resource", {
          provider: CloudProvider.AZURE,
          region: "East US",
        });
      });

      const gcpResource = Testing.synthScope((scope) => {
        return new TestResource(scope, "test-resource", {
          provider: CloudProvider.GCP,
          region: "us-central1",
        });
      });

      expect(awsResource.getProvider()).toBe(CloudProvider.AWS);
      expect(azureResource.getProvider()).toBe(CloudProvider.AZURE);
      expect(gcpResource.getProvider()).toBe(CloudProvider.GCP);
    });

    it("should return correct region", () => {
      const resource = Testing.synthScope((scope) => {
        return new TestResource(scope, "test-resource", {
          provider: CloudProvider.AWS,
          region: "eu-west-1",
        });
      });

      expect(resource.getRegion()).toBe("eu-west-1");
    });

    it("should return correct resource name", () => {
      const resource = Testing.synthScope((scope) => {
        return new TestResource(scope, "test-resource", {
          provider: CloudProvider.AWS,
          region: "us-east-1",
          name: "custom-name",
        });
      });

      expect(resource.getResourceName()).toBe("custom-name");
    });

    it("should return correct tags", () => {
      const resource = Testing.synthScope((scope) => {
        return new TestResource(scope, "test-resource", {
          provider: CloudProvider.AWS,
          region: "us-east-1",
          tags: { Environment: "test", Team: "platform" },
        });
      });

      const tags = resource.getTags();
      expect(tags.Environment).toBe("test");
      expect(tags.Team).toBe("platform");
      expect(tags.ManagedBy).toBe("MultiCloudCDK");
    });

    it("should return correct resource ID", () => {
      const resource = Testing.synthScope((scope) => {
        return new TestResource(scope, "my-resource", {
          provider: CloudProvider.AWS,
          region: "us-east-1",
        });
      });

      expect(resource.getResourceId()).toBe("test-my-resource");
    });

    it("should return correct resource ARN", () => {
      const resource = Testing.synthScope((scope) => {
        return new TestResource(scope, "my-resource", {
          provider: CloudProvider.AWS,
          region: "us-west-2",
        });
      });

      expect(resource.getResourceArn()).toBe("arn:aws:test:us-west-2:123456789012:resource/test-my-resource");
    });
  });

  describe("Cross-Provider Consistency", () => {
    it("should maintain consistent behavior across providers", () => {
      const providers = [CloudProvider.AWS, CloudProvider.AZURE, CloudProvider.GCP];
      const regions = ["us-east-1", "East US", "us-central1"];

      providers.forEach((provider, index) => {
        const resource = Testing.synthScope((scope) => {
          return new TestResource(scope, "test-resource", {
            provider,
            region: regions[index],
            tags: { Environment: "test" },
          });
        });

        expect(resource.getProvider()).toBe(provider);
        expect(resource.getRegion()).toBe(regions[index]);
        expect(resource.getTags().ManagedBy).toBe("MultiCloudCDK");
        expect(resource.getTags().Provider).toBe(provider);
        expect(resource.getResourceId()).toBeDefined();
        expect(resource.getResourceArn()).toBeDefined();
      });
    });
  });

  describe("Edge Cases", () => {
    it("should handle empty tags object", () => {
      const resource = Testing.synthScope((scope) => {
        return new TestResource(scope, "test-resource", {
          provider: CloudProvider.AWS,
          region: "us-east-1",
          tags: {},
        });
      });

      const tags = resource.getTags();
      expect(tags.ManagedBy).toBe("MultiCloudCDK");
      expect(Object.keys(tags).length).toBe(3); // Only default tags
    });

    it("should handle special characters in resource names", () => {
      const resource = Testing.synthScope((scope) => {
        return new TestResource(scope, "test-resource", {
          provider: CloudProvider.AWS,
          region: "us-east-1",
        });
      });

      const specialName = "My@Resource#With$Special%Characters!";
      const generatedName = resource.generateResourceName(specialName);
      expect(generatedName).toMatch(/^[a-z0-9-]+$/);
    });

    it("should handle unicode characters in resource names", () => {
      const resource = Testing.synthScope((scope) => {
        return new TestResource(scope, "test-resource", {
          provider: CloudProvider.AWS,
          region: "us-east-1",
        });
      });

      const unicodeName = "Ресурс-тест-ñáme";
      const generatedName = resource.generateResourceName(unicodeName);
      expect(generatedName).toMatch(/^[a-z0-9-]+$/);
    });
  });
});
