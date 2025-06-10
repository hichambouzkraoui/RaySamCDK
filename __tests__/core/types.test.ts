// Copyright (c) HashiCorp, Inc
// SPDX-License-Identifier: MPL-2.0

import {
  CloudProvider,
  StandardInstanceSize,
  OperatingSystem,
  ResourceState,
  StorageType,
  StorageAccessTier,
  ContainerOrchestrator,
  FunctionRuntime,
} from "../../src/core/types";

describe("Core Types", () => {
  describe("CloudProvider enum", () => {
    it("should have correct values", () => {
      expect(CloudProvider.AWS).toBe("aws");
      expect(CloudProvider.AZURE).toBe("azure");
      expect(CloudProvider.GCP).toBe("gcp");
    });

    it("should have all expected providers", () => {
      const providers = Object.values(CloudProvider);
      expect(providers).toHaveLength(3);
      expect(providers).toContain("aws");
      expect(providers).toContain("azure");
      expect(providers).toContain("gcp");
    });
  });

  describe("StandardInstanceSize enum", () => {
    it("should have correct values", () => {
      expect(StandardInstanceSize.SMALL).toBe("small");
      expect(StandardInstanceSize.MEDIUM).toBe("medium");
      expect(StandardInstanceSize.LARGE).toBe("large");
    });

    it("should have all expected sizes", () => {
      const sizes = Object.values(StandardInstanceSize);
      expect(sizes).toHaveLength(3);
      expect(sizes).toContain("small");
      expect(sizes).toContain("medium");
      expect(sizes).toContain("large");
    });
  });

  describe("OperatingSystem enum", () => {
    it("should have correct values", () => {
      expect(OperatingSystem.AMAZON_LINUX).toBe("amazon-linux");
      expect(OperatingSystem.UBUNTU).toBe("ubuntu");
      expect(OperatingSystem.CENTOS).toBe("centos");
      expect(OperatingSystem.WINDOWS_SERVER).toBe("windows-server");
      expect(OperatingSystem.DEBIAN).toBe("debian");
    });

    it("should have all expected operating systems", () => {
      const osList = Object.values(OperatingSystem);
      expect(osList).toHaveLength(5);
      expect(osList).toContain("amazon-linux");
      expect(osList).toContain("ubuntu");
      expect(osList).toContain("centos");
      expect(osList).toContain("windows-server");
      expect(osList).toContain("debian");
    });
  });

  describe("ResourceState enum", () => {
    it("should have correct values", () => {
      expect(ResourceState.CREATING).toBe("creating");
      expect(ResourceState.RUNNING).toBe("running");
      expect(ResourceState.STOPPED).toBe("stopped");
      expect(ResourceState.TERMINATED).toBe("terminated");
      expect(ResourceState.ERROR).toBe("error");
    });

    it("should have all expected states", () => {
      const states = Object.values(ResourceState);
      expect(states).toHaveLength(5);
      expect(states).toContain("creating");
      expect(states).toContain("running");
      expect(states).toContain("stopped");
      expect(states).toContain("terminated");
      expect(states).toContain("error");
    });
  });

  describe("StorageType enum", () => {
    it("should have correct values", () => {
      expect(StorageType.OBJECT).toBe("object");
      expect(StorageType.BLOCK).toBe("block");
      expect(StorageType.FILE).toBe("file");
    });

    it("should have all expected storage types", () => {
      const types = Object.values(StorageType);
      expect(types).toHaveLength(3);
      expect(types).toContain("object");
      expect(types).toContain("block");
      expect(types).toContain("file");
    });
  });

  describe("StorageAccessTier enum", () => {
    it("should have correct values", () => {
      expect(StorageAccessTier.HOT).toBe("hot");
      expect(StorageAccessTier.COOL).toBe("cool");
      expect(StorageAccessTier.COLD).toBe("cold");
      expect(StorageAccessTier.ARCHIVE).toBe("archive");
    });

    it("should have all expected access tiers", () => {
      const tiers = Object.values(StorageAccessTier);
      expect(tiers).toHaveLength(4);
      expect(tiers).toContain("hot");
      expect(tiers).toContain("cool");
      expect(tiers).toContain("cold");
      expect(tiers).toContain("archive");
    });
  });

  describe("ContainerOrchestrator enum", () => {
    it("should have correct values", () => {
      expect(ContainerOrchestrator.ECS).toBe("ecs");
      expect(ContainerOrchestrator.AKS).toBe("aks");
      expect(ContainerOrchestrator.GKE).toBe("gke");
      expect(ContainerOrchestrator.FARGATE).toBe("fargate");
      expect(ContainerOrchestrator.ACI).toBe("aci");
      expect(ContainerOrchestrator.CLOUD_RUN).toBe("cloud-run");
    });

    it("should have all expected orchestrators", () => {
      const orchestrators = Object.values(ContainerOrchestrator);
      expect(orchestrators).toHaveLength(6);
      expect(orchestrators).toContain("ecs");
      expect(orchestrators).toContain("aks");
      expect(orchestrators).toContain("gke");
      expect(orchestrators).toContain("fargate");
      expect(orchestrators).toContain("aci");
      expect(orchestrators).toContain("cloud-run");
    });
  });

  describe("FunctionRuntime enum", () => {
    it("should have correct Node.js values", () => {
      expect(FunctionRuntime.NODEJS_18).toBe("nodejs18");
      expect(FunctionRuntime.NODEJS_20).toBe("nodejs20");
    });

    it("should have correct Python values", () => {
      expect(FunctionRuntime.PYTHON_39).toBe("python39");
      expect(FunctionRuntime.PYTHON_311).toBe("python311");
    });

    it("should have correct Java values", () => {
      expect(FunctionRuntime.JAVA_11).toBe("java11");
      expect(FunctionRuntime.JAVA_17).toBe("java17");
    });

    it("should have correct .NET values", () => {
      expect(FunctionRuntime.DOTNET_6).toBe("dotnet6");
      expect(FunctionRuntime.DOTNET_8).toBe("dotnet8");
    });

    it("should have correct Go values", () => {
      expect(FunctionRuntime.GO_119).toBe("go119");
      expect(FunctionRuntime.GO_121).toBe("go121");
    });

    it("should have all expected runtimes", () => {
      const runtimes = Object.values(FunctionRuntime);
      expect(runtimes).toHaveLength(10);
      expect(runtimes).toContain("nodejs18");
      expect(runtimes).toContain("nodejs20");
      expect(runtimes).toContain("python39");
      expect(runtimes).toContain("python311");
      expect(runtimes).toContain("java11");
      expect(runtimes).toContain("java17");
      expect(runtimes).toContain("dotnet6");
      expect(runtimes).toContain("dotnet8");
      expect(runtimes).toContain("go119");
      expect(runtimes).toContain("go121");
    });
  });

  describe("Type consistency", () => {
    it("should have consistent enum naming patterns", () => {
      // All enum values should be lowercase with hyphens or underscores
      const allEnumValues = [
        ...Object.values(CloudProvider),
        ...Object.values(StandardInstanceSize),
        ...Object.values(OperatingSystem),
        ...Object.values(ResourceState),
        ...Object.values(StorageType),
        ...Object.values(StorageAccessTier),
        ...Object.values(ContainerOrchestrator),
        ...Object.values(FunctionRuntime),
      ];

      allEnumValues.forEach((value) => {
        expect(value).toMatch(/^[a-z0-9-_]+$/);
        expect(value).not.toMatch(/[A-Z]/);
      });
    });

    it("should not have duplicate values across enums", () => {
      const allValues = [
        ...Object.values(CloudProvider),
        ...Object.values(StandardInstanceSize),
        ...Object.values(OperatingSystem),
        ...Object.values(ResourceState),
        ...Object.values(StorageType),
        ...Object.values(StorageAccessTier),
        ...Object.values(ContainerOrchestrator),
        ...Object.values(FunctionRuntime),
      ];

      const uniqueValues = new Set(allValues);
      expect(uniqueValues.size).toBe(allValues.length);
    });
  });

  describe("Enum completeness", () => {
    it("should cover major cloud providers", () => {
      const providers = Object.values(CloudProvider);
      expect(providers).toContain("aws");
      expect(providers).toContain("azure");
      expect(providers).toContain("gcp");
    });

    it("should cover common instance sizes", () => {
      const sizes = Object.values(StandardInstanceSize);
      expect(sizes).toContain("small");
      expect(sizes).toContain("medium");
      expect(sizes).toContain("large");
    });

    it("should cover popular operating systems", () => {
      const osList = Object.values(OperatingSystem);
      expect(osList).toContain("ubuntu");
      expect(osList).toContain("amazon-linux");
      expect(osList).toContain("windows-server");
    });

    it("should cover all storage access patterns", () => {
      const tiers = Object.values(StorageAccessTier);
      expect(tiers).toContain("hot");
      expect(tiers).toContain("cool");
      expect(tiers).toContain("cold");
      expect(tiers).toContain("archive");
    });

    it("should cover major container orchestrators", () => {
      const orchestrators = Object.values(ContainerOrchestrator);
      expect(orchestrators).toContain("ecs");
      expect(orchestrators).toContain("aks");
      expect(orchestrators).toContain("gke");
    });

    it("should cover current function runtimes", () => {
      const runtimes = Object.values(FunctionRuntime);
      expect(runtimes).toContain("nodejs20");
      expect(runtimes).toContain("python311");
      expect(runtimes).toContain("java17");
      expect(runtimes).toContain("dotnet8");
      expect(runtimes).toContain("go121");
    });
  });
});
