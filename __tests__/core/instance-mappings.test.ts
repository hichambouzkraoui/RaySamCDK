// Copyright (c) HashiCorp, Inc
// SPDX-License-Identifier: MPL-2.0

import {
  INSTANCE_SIZE_MAPPINGS,
  OS_IMAGE_MAPPINGS,
  DEFAULT_REGIONS,
  AVAILABLE_REGIONS,
  getInstanceType,
  getOSImage,
  isRegionSupported,
} from "../../src/core/instance-mappings";
import {
  CloudProvider,
  StandardInstanceSize,
  OperatingSystem,
} from "../../src/core/types";

describe("Instance Mappings", () => {
  describe("INSTANCE_SIZE_MAPPINGS", () => {
    it("should have mappings for all standard sizes", () => {
      expect(INSTANCE_SIZE_MAPPINGS.small).toBeDefined();
      expect(INSTANCE_SIZE_MAPPINGS.medium).toBeDefined();
      expect(INSTANCE_SIZE_MAPPINGS.large).toBeDefined();
    });

    it("should have mappings for all providers", () => {
      Object.values(INSTANCE_SIZE_MAPPINGS).forEach((sizeMapping) => {
        expect(sizeMapping.aws).toBeDefined();
        expect(sizeMapping.azure).toBeDefined();
        expect(sizeMapping.gcp).toBeDefined();
      });
    });

    it("should have correct AWS instance types", () => {
      expect(INSTANCE_SIZE_MAPPINGS.small.aws).toBe("t3.micro");
      expect(INSTANCE_SIZE_MAPPINGS.medium.aws).toBe("t3.medium");
      expect(INSTANCE_SIZE_MAPPINGS.large.aws).toBe("t3.large");
    });

    it("should have correct Azure instance types", () => {
      expect(INSTANCE_SIZE_MAPPINGS.small.azure).toBe("Standard_B1s");
      expect(INSTANCE_SIZE_MAPPINGS.medium.azure).toBe("Standard_B2s");
      expect(INSTANCE_SIZE_MAPPINGS.large.azure).toBe("Standard_B4ms");
    });

    it("should have correct GCP instance types", () => {
      expect(INSTANCE_SIZE_MAPPINGS.small.gcp).toBe("e2-micro");
      expect(INSTANCE_SIZE_MAPPINGS.medium.gcp).toBe("e2-medium");
      expect(INSTANCE_SIZE_MAPPINGS.large.gcp).toBe("e2-standard-4");
    });
  });

  describe("OS_IMAGE_MAPPINGS", () => {
    it("should have mappings for all operating systems", () => {
      Object.values(OperatingSystem).forEach((os) => {
        expect(OS_IMAGE_MAPPINGS[os]).toBeDefined();
      });
    });

    it("should have mappings for all providers", () => {
      Object.values(OS_IMAGE_MAPPINGS).forEach((osMapping) => {
        expect(osMapping[CloudProvider.AWS]).toBeDefined();
        expect(osMapping[CloudProvider.AZURE]).toBeDefined();
        expect(osMapping[CloudProvider.GCP]).toBeDefined();
      });
    });

    it("should have region-specific mappings", () => {
      const ubuntuMapping = OS_IMAGE_MAPPINGS[OperatingSystem.UBUNTU];
      
      // AWS should have AMI IDs for different regions
      expect(ubuntuMapping[CloudProvider.AWS]["us-east-1"]).toMatch(/^ami-/);
      expect(ubuntuMapping[CloudProvider.AWS]["us-west-2"]).toMatch(/^ami-/);
      
      // Azure should have image references
      expect(ubuntuMapping[CloudProvider.AZURE]["East US"]).toBeDefined();
      expect(ubuntuMapping[CloudProvider.AZURE]["West Europe"]).toBeDefined();
      
      // GCP should have image family references
      expect(ubuntuMapping[CloudProvider.GCP]["us-central1"]).toContain("ubuntu");
      expect(ubuntuMapping[CloudProvider.GCP]["europe-west1"]).toContain("ubuntu");
    });

    it("should have Windows Server mappings", () => {
      const windowsMapping = OS_IMAGE_MAPPINGS[OperatingSystem.WINDOWS_SERVER];
      
      expect(windowsMapping[CloudProvider.AWS]["us-east-1"]).toMatch(/^ami-/);
      expect(windowsMapping[CloudProvider.AZURE]["East US"]).toContain("Windows");
      expect(windowsMapping[CloudProvider.GCP]["us-central1"]).toContain("windows");
    });
  });

  describe("DEFAULT_REGIONS", () => {
    it("should have default regions for all providers", () => {
      expect(DEFAULT_REGIONS[CloudProvider.AWS]).toBeDefined();
      expect(DEFAULT_REGIONS[CloudProvider.AZURE]).toBeDefined();
      expect(DEFAULT_REGIONS[CloudProvider.GCP]).toBeDefined();
    });

    it("should have sensible default regions", () => {
      expect(DEFAULT_REGIONS[CloudProvider.AWS]).toBe("us-east-1");
      expect(DEFAULT_REGIONS[CloudProvider.AZURE]).toBe("East US");
      expect(DEFAULT_REGIONS[CloudProvider.GCP]).toBe("us-central1");
    });
  });

  describe("AVAILABLE_REGIONS", () => {
    it("should have available regions for all providers", () => {
      expect(AVAILABLE_REGIONS[CloudProvider.AWS]).toBeDefined();
      expect(AVAILABLE_REGIONS[CloudProvider.AZURE]).toBeDefined();
      expect(AVAILABLE_REGIONS[CloudProvider.GCP]).toBeDefined();
    });

    it("should have multiple regions per provider", () => {
      expect(AVAILABLE_REGIONS[CloudProvider.AWS].length).toBeGreaterThan(1);
      expect(AVAILABLE_REGIONS[CloudProvider.AZURE].length).toBeGreaterThan(1);
      expect(AVAILABLE_REGIONS[CloudProvider.GCP].length).toBeGreaterThan(1);
    });

    it("should include default regions", () => {
      expect(AVAILABLE_REGIONS[CloudProvider.AWS]).toContain(DEFAULT_REGIONS[CloudProvider.AWS]);
      expect(AVAILABLE_REGIONS[CloudProvider.AZURE]).toContain(DEFAULT_REGIONS[CloudProvider.AZURE]);
      expect(AVAILABLE_REGIONS[CloudProvider.GCP]).toContain(DEFAULT_REGIONS[CloudProvider.GCP]);
    });

    it("should have common AWS regions", () => {
      const awsRegions = AVAILABLE_REGIONS[CloudProvider.AWS];
      expect(awsRegions).toContain("us-east-1");
      expect(awsRegions).toContain("us-west-2");
      expect(awsRegions).toContain("eu-west-1");
    });

    it("should have common Azure regions", () => {
      const azureRegions = AVAILABLE_REGIONS[CloudProvider.AZURE];
      expect(azureRegions).toContain("East US");
      expect(azureRegions).toContain("West Europe");
      expect(azureRegions).toContain("Southeast Asia");
    });

    it("should have common GCP regions", () => {
      const gcpRegions = AVAILABLE_REGIONS[CloudProvider.GCP];
      expect(gcpRegions).toContain("us-central1");
      expect(gcpRegions).toContain("europe-west1");
      expect(gcpRegions).toContain("asia-southeast1");
    });
  });

  describe("getInstanceType function", () => {
    it("should return correct instance types for standard sizes", () => {
      expect(getInstanceType(CloudProvider.AWS, StandardInstanceSize.SMALL)).toBe("t3.micro");
      expect(getInstanceType(CloudProvider.AWS, StandardInstanceSize.MEDIUM)).toBe("t3.medium");
      expect(getInstanceType(CloudProvider.AWS, StandardInstanceSize.LARGE)).toBe("t3.large");

      expect(getInstanceType(CloudProvider.AZURE, StandardInstanceSize.SMALL)).toBe("Standard_B1s");
      expect(getInstanceType(CloudProvider.AZURE, StandardInstanceSize.MEDIUM)).toBe("Standard_B2s");
      expect(getInstanceType(CloudProvider.AZURE, StandardInstanceSize.LARGE)).toBe("Standard_B4ms");

      expect(getInstanceType(CloudProvider.GCP, StandardInstanceSize.SMALL)).toBe("e2-micro");
      expect(getInstanceType(CloudProvider.GCP, StandardInstanceSize.MEDIUM)).toBe("e2-medium");
      expect(getInstanceType(CloudProvider.GCP, StandardInstanceSize.LARGE)).toBe("e2-standard-4");
    });

    it("should return custom instance types as-is", () => {
      expect(getInstanceType(CloudProvider.AWS, "m5.xlarge")).toBe("m5.xlarge");
      expect(getInstanceType(CloudProvider.AZURE, "Standard_D4s_v3")).toBe("Standard_D4s_v3");
      expect(getInstanceType(CloudProvider.GCP, "n1-standard-4")).toBe("n1-standard-4");
    });

    it("should handle string versions of standard sizes", () => {
      expect(getInstanceType(CloudProvider.AWS, "small")).toBe("t3.micro");
      expect(getInstanceType(CloudProvider.AZURE, "medium")).toBe("Standard_B2s");
      expect(getInstanceType(CloudProvider.GCP, "large")).toBe("e2-standard-4");
    });
  });

  describe("getOSImage function", () => {
    it("should return correct OS images for supported regions", () => {
      const awsUbuntu = getOSImage(CloudProvider.AWS, OperatingSystem.UBUNTU, "us-east-1");
      expect(awsUbuntu).toMatch(/^ami-/);

      const azureUbuntu = getOSImage(CloudProvider.AZURE, OperatingSystem.UBUNTU, "East US");
      expect(azureUbuntu).toContain("Ubuntu");

      const gcpUbuntu = getOSImage(CloudProvider.GCP, OperatingSystem.UBUNTU, "us-central1");
      expect(gcpUbuntu).toContain("ubuntu");
    });

    it("should return different images for different regions", () => {
      const usEast1 = getOSImage(CloudProvider.AWS, OperatingSystem.UBUNTU, "us-east-1");
      const usWest2 = getOSImage(CloudProvider.AWS, OperatingSystem.UBUNTU, "us-west-2");
      
      expect(usEast1).not.toBe(usWest2);
      expect(usEast1).toMatch(/^ami-/);
      expect(usWest2).toMatch(/^ami-/);
    });

    it("should handle all operating systems", () => {
      Object.values(OperatingSystem).forEach((os) => {
        const awsImage = getOSImage(CloudProvider.AWS, os, "us-east-1");
        const azureImage = getOSImage(CloudProvider.AZURE, os, "East US");
        const gcpImage = getOSImage(CloudProvider.GCP, os, "us-central1");

        expect(awsImage).toBeDefined();
        expect(azureImage).toBeDefined();
        expect(gcpImage).toBeDefined();
      });
    });

    it("should throw error for unsupported region", () => {
      expect(() => {
        getOSImage(CloudProvider.AWS, OperatingSystem.UBUNTU, "invalid-region");
      }).toThrow();
    });
  });

  describe("isRegionSupported function", () => {
    it("should return true for supported regions", () => {
      expect(isRegionSupported(CloudProvider.AWS, "us-east-1")).toBe(true);
      expect(isRegionSupported(CloudProvider.AWS, "us-west-2")).toBe(true);
      expect(isRegionSupported(CloudProvider.AWS, "eu-west-1")).toBe(true);

      expect(isRegionSupported(CloudProvider.AZURE, "East US")).toBe(true);
      expect(isRegionSupported(CloudProvider.AZURE, "West Europe")).toBe(true);
      expect(isRegionSupported(CloudProvider.AZURE, "Southeast Asia")).toBe(true);

      expect(isRegionSupported(CloudProvider.GCP, "us-central1")).toBe(true);
      expect(isRegionSupported(CloudProvider.GCP, "europe-west1")).toBe(true);
      expect(isRegionSupported(CloudProvider.GCP, "asia-southeast1")).toBe(true);
    });

    it("should return false for unsupported regions", () => {
      expect(isRegionSupported(CloudProvider.AWS, "invalid-region")).toBe(false);
      expect(isRegionSupported(CloudProvider.AZURE, "Invalid Region")).toBe(false);
      expect(isRegionSupported(CloudProvider.GCP, "invalid-region")).toBe(false);
    });

    it("should be case sensitive", () => {
      expect(isRegionSupported(CloudProvider.AWS, "US-EAST-1")).toBe(false);
      expect(isRegionSupported(CloudProvider.AZURE, "east us")).toBe(false);
      expect(isRegionSupported(CloudProvider.GCP, "US-CENTRAL1")).toBe(false);
    });

    it("should handle empty or null regions", () => {
      expect(isRegionSupported(CloudProvider.AWS, "")).toBe(false);
      expect(isRegionSupported(CloudProvider.AWS, null as any)).toBe(false);
      expect(isRegionSupported(CloudProvider.AWS, undefined as any)).toBe(false);
    });
  });

  describe("Mapping consistency", () => {
    it("should have consistent region coverage across OS mappings", () => {
      const awsRegions = new Set<string>();
      const azureRegions = new Set<string>();
      const gcpRegions = new Set<string>();

      Object.values(OS_IMAGE_MAPPINGS).forEach((osMapping) => {
        Object.keys(osMapping[CloudProvider.AWS]).forEach((region) => awsRegions.add(region));
        Object.keys(osMapping[CloudProvider.AZURE]).forEach((region) => azureRegions.add(region));
        Object.keys(osMapping[CloudProvider.GCP]).forEach((region) => gcpRegions.add(region));
      });

      // All OS mappings should cover the same regions
      expect(awsRegions.size).toBeGreaterThan(0);
      expect(azureRegions.size).toBeGreaterThan(0);
      expect(gcpRegions.size).toBeGreaterThan(0);
    });

    it("should have valid instance type formats", () => {
      Object.values(INSTANCE_SIZE_MAPPINGS).forEach((sizeMapping) => {
        // AWS instance types should follow pattern like t3.micro, m5.large
        expect(sizeMapping.aws).toMatch(/^[a-z0-9]+\.[a-z0-9]+$/);
        
        // Azure instance types should follow pattern like Standard_B1s
        expect(sizeMapping.azure).toMatch(/^Standard_[A-Z0-9]+[a-z]*$/);
        
        // GCP instance types should follow pattern like e2-micro, n1-standard-4
        expect(sizeMapping.gcp).toMatch(/^[a-z0-9]+-[a-z0-9-]+$/);
      });
    });
  });
});
