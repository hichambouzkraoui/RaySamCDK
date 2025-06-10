/**
 * Multi-Cloud CDK Library - Instance Mappings
 *
 * This file contains mappings and utilities for translating
 * instance types, images, and other resources across cloud providers.
 */

import { CloudProvider, StandardInstanceSize, InstanceSizeMapping, OperatingSystem } from './types';

/**
 * Standard instance size mappings across cloud providers
 */
export const INSTANCE_SIZE_MAPPINGS: InstanceSizeMapping = {
  small: {
    aws: 't3.micro',
    azure: 'Standard_B1s',
    gcp: 'e2-micro',
  },
  medium: {
    aws: 't3.medium',
    azure: 'Standard_B2s',
    gcp: 'e2-medium',
  },
  large: {
    aws: 't3.large',
    azure: 'Standard_B4ms',
    gcp: 'e2-standard-4',
  },
};

/**
 * Operating system image mappings across cloud providers
 */
export const OS_IMAGE_MAPPINGS: Record<
  OperatingSystem,
  Record<CloudProvider, Record<string, string>>
> = {
  [OperatingSystem.AMAZON_LINUX]: {
    [CloudProvider.AWS]: {
      'us-east-1': 'ami-0c02fb55956c7d316',
      'us-west-2': 'ami-0892d3c7ee96c0bf7',
      'eu-west-1': 'ami-0a8e758f5e873d1c1',
    },
    [CloudProvider.AZURE]: {
      'East US': 'CentOS-8.2',
      'West US 2': 'CentOS-8.2',
      'West Europe': 'CentOS-8.2',
    },
    [CloudProvider.GCP]: {
      'us-central1': 'centos-cloud/centos-8',
      'us-west1': 'centos-cloud/centos-8',
      'europe-west1': 'centos-cloud/centos-8',
    },
  },
  [OperatingSystem.UBUNTU]: {
    [CloudProvider.AWS]: {
      'us-east-1': 'ami-0a634ae95e11c6f91',
      'us-west-2': 'ami-0892d3c7ee96c0bf7',
      'eu-west-1': 'ami-0a8e758f5e873d1c1',
    },
    [CloudProvider.AZURE]: {
      'East US': 'Canonical:0001-com-ubuntu-server-focal:20_04-lts-gen2:latest',
      'West US 2': 'Canonical:0001-com-ubuntu-server-focal:20_04-lts-gen2:latest',
      'West Europe': 'Canonical:0001-com-ubuntu-server-focal:20_04-lts-gen2:latest',
    },
    [CloudProvider.GCP]: {
      'us-central1': 'ubuntu-os-cloud/ubuntu-2004-lts',
      'us-west1': 'ubuntu-os-cloud/ubuntu-2004-lts',
      'europe-west1': 'ubuntu-os-cloud/ubuntu-2004-lts',
    },
  },
  [OperatingSystem.CENTOS]: {
    [CloudProvider.AWS]: {
      'us-east-1': 'ami-0affd4508a5d2481b',
      'us-west-2': 'ami-0affd4508a5d2481b',
      'eu-west-1': 'ami-0affd4508a5d2481b',
    },
    [CloudProvider.AZURE]: {
      'East US': 'OpenLogic:CentOS:8_2:latest',
      'West US 2': 'OpenLogic:CentOS:8_2:latest',
      'West Europe': 'OpenLogic:CentOS:8_2:latest',
    },
    [CloudProvider.GCP]: {
      'us-central1': 'centos-cloud/centos-8',
      'us-west1': 'centos-cloud/centos-8',
      'europe-west1': 'centos-cloud/centos-8',
    },
  },
  [OperatingSystem.WINDOWS_SERVER]: {
    [CloudProvider.AWS]: {
      'us-east-1': 'ami-0c2b8ca1dad447f8a',
      'us-west-2': 'ami-0c2b8ca1dad447f8a',
      'eu-west-1': 'ami-0c2b8ca1dad447f8a',
    },
    [CloudProvider.AZURE]: {
      'East US': 'MicrosoftWindowsServer:WindowsServer:2019-Datacenter:latest',
      'West US 2': 'MicrosoftWindowsServer:WindowsServer:2019-Datacenter:latest',
      'West Europe': 'MicrosoftWindowsServer:WindowsServer:2019-Datacenter:latest',
    },
    [CloudProvider.GCP]: {
      'us-central1': 'windows-cloud/windows-2019',
      'us-west1': 'windows-cloud/windows-2019',
      'europe-west1': 'windows-cloud/windows-2019',
    },
  },
  [OperatingSystem.DEBIAN]: {
    [CloudProvider.AWS]: {
      'us-east-1': 'ami-0a634ae95e11c6f91',
      'us-west-2': 'ami-0a634ae95e11c6f91',
      'eu-west-1': 'ami-0a634ae95e11c6f91',
    },
    [CloudProvider.AZURE]: {
      'East US': 'Debian:debian-10:10:latest',
      'West US 2': 'Debian:debian-10:10:latest',
      'West Europe': 'Debian:debian-10:10:latest',
    },
    [CloudProvider.GCP]: {
      'us-central1': 'debian-cloud/debian-10',
      'us-west1': 'debian-cloud/debian-10',
      'europe-west1': 'debian-cloud/debian-10',
    },
  },
};

/**
 * Get instance type for a given provider and standard size
 */
export function getInstanceType(
  provider: CloudProvider,
  size: StandardInstanceSize | string
): string {
  if (Object.values(StandardInstanceSize).includes(size as StandardInstanceSize)) {
    return INSTANCE_SIZE_MAPPINGS[size as StandardInstanceSize][provider];
  }

  // If it's not a standard size, return as-is (custom instance type)
  return size;
}

/**
 * Get OS image for a given provider, OS, and region
 */
export function getOSImage(provider: CloudProvider, os: OperatingSystem, region: string): string {
  const osMapping = OS_IMAGE_MAPPINGS[os];
  if (!osMapping) {
    throw new Error(`Unsupported operating system: ${os}`);
  }

  const providerMapping = osMapping[provider];
  if (!providerMapping) {
    throw new Error(`Operating system ${os} not supported for provider ${provider}`);
  }

  const image = providerMapping[region];
  if (!image) {
    // Fall back to first available region for this provider
    const availableRegions = Object.keys(providerMapping);
    if (availableRegions.length > 0) {
      console.warn(
        `Image for ${os} not found in region ${region} for ${provider}, using ${availableRegions[0]}`
      );
      return providerMapping[availableRegions[0]];
    }
    throw new Error(`No image found for ${os} on ${provider} in region ${region}`);
  }

  return image;
}

/**
 * Get default regions for each cloud provider
 */
export const DEFAULT_REGIONS: Record<CloudProvider, string> = {
  [CloudProvider.AWS]: 'us-east-1',
  [CloudProvider.AZURE]: 'East US',
  [CloudProvider.GCP]: 'us-central1',
};

/**
 * Get available regions for each cloud provider
 */
export const AVAILABLE_REGIONS: Record<CloudProvider, string[]> = {
  [CloudProvider.AWS]: [
    'us-east-1',
    'us-east-2',
    'us-west-1',
    'us-west-2',
    'eu-west-1',
    'eu-west-2',
    'eu-central-1',
    'ap-southeast-1',
    'ap-southeast-2',
    'ap-northeast-1',
  ],
  [CloudProvider.AZURE]: [
    'East US',
    'East US 2',
    'West US',
    'West US 2',
    'West US 3',
    'Central US',
    'North Central US',
    'South Central US',
    'West Europe',
    'North Europe',
    'UK South',
    'UK West',
  ],
  [CloudProvider.GCP]: [
    'us-central1',
    'us-east1',
    'us-east4',
    'us-west1',
    'us-west2',
    'us-west3',
    'us-west4',
    'europe-west1',
    'europe-west2',
    'europe-west3',
    'europe-west4',
    'europe-west6',
    'asia-east1',
    'asia-northeast1',
    'asia-southeast1',
  ],
};

/**
 * Validate if a region is supported for a given provider
 */
export function isRegionSupported(provider: CloudProvider, region: string): boolean {
  return AVAILABLE_REGIONS[provider].includes(region);
}
