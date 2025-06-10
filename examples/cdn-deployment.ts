/**
 * Multi-Cloud CDK Library - CDN Deployment Example
 * 
 * This file demonstrates how to use the multi-cloud CDK library
 * to deploy CDN distributions across AWS CloudFront, Azure CDN, and GCP Cloud CDN.
 */

import { Construct } from "constructs";
import { App, TerraformStack } from "cdktf";
import { 
  // Core types
  CloudProvider,
  
  // CDN services
  Cdn,
  OriginType,
  ViewerProtocolPolicy,
  HttpMethod,
  PriceClass,
  
  // CDN configurations
  CdnConfig
} from "../src";

class CdnStack extends TerraformStack {
  constructor(scope: Construct, id: string) {
    super(scope, id);

    // Deploy CDN infrastructure across all three cloud providers
    this.deployAwsCdn();
    this.deployAzureCdn();
    this.deployGcpCdn();
  }

  /**
   * Deploy CDN infrastructure to AWS CloudFront
   */
  private deployAwsCdn(): void {
    console.log("=== Deploying to AWS CloudFront ===");

    // 1. Create CloudFront distribution for static website
    const awsWebsiteCdn = new Cdn(this, "aws-website-cdn", {
      provider: CloudProvider.AWS,
      region: "us-east-1",
      name: "aws-website-cdn",
      distributionName: "aws-website-distribution",
      comment: "CloudFront distribution for static website",
      enabled: true,
      priceClass: PriceClass.ALL,
      httpVersion: "http2",
      ipv6Enabled: true,
      defaultRootObject: "index.html",
      aliases: ["www.example-aws.com", "example-aws.com"],
      origins: [
        {
          id: "s3-origin",
          domainName: "my-website-bucket.s3.amazonaws.com",
          type: OriginType.S3,
          s3OriginConfig: {
            originAccessIdentity: "origin-access-identity/cloudfront/E123456789"
          }
        },
        {
          id: "api-origin",
          domainName: "api.example-aws.com",
          type: OriginType.CUSTOM,
          customOriginConfig: {
            httpPort: 80,
            httpsPort: 443,
            originProtocolPolicy: OriginProtocolPolicy.HTTPS_ONLY,
            originSslProtocols: ["TLSv1.2"],
            originReadTimeout: 30,
            originKeepaliveTimeout: 5
          }
        }
      ],
      defaultCacheBehavior: {
        targetOriginId: "s3-origin",
        viewerProtocolPolicy: ViewerProtocolPolicy.REDIRECT_TO_HTTPS,
        allowedMethods: [HttpMethod.GET, HttpMethod.HEAD, HttpMethod.OPTIONS],
        cachedMethods: [HttpMethod.GET, HttpMethod.HEAD],
        compress: true,
        ttl: {
          defaultTtl: 86400, // 1 day
          maxTtl: 31536000, // 1 year
          minTtl: 0
        },
        forwardedValues: {
          queryString: false,
          headers: ["Origin", "Access-Control-Request-Headers", "Access-Control-Request-Method"],
          cookies: {
            forward: "none"
          }
        }
      },
      cacheBehaviors: [
        {
          pathPattern: "/api/*",
          targetOriginId: "api-origin",
          viewerProtocolPolicy: ViewerProtocolPolicy.HTTPS_ONLY,
          allowedMethods: [HttpMethod.GET, HttpMethod.HEAD, HttpMethod.OPTIONS, HttpMethod.PUT, HttpMethod.POST, HttpMethod.PATCH, HttpMethod.DELETE],
          cachedMethods: [HttpMethod.GET, HttpMethod.HEAD],
          compress: true,
          ttl: {
            defaultTtl: 0, // No caching for API
            maxTtl: 0,
            minTtl: 0
          },
          forwardedValues: {
            queryString: true,
            headers: ["*"],
            cookies: {
              forward: "all"
            }
          }
        },
        {
          pathPattern: "/static/*",
          targetOriginId: "s3-origin",
          viewerProtocolPolicy: ViewerProtocolPolicy.REDIRECT_TO_HTTPS,
          allowedMethods: [HttpMethod.GET, HttpMethod.HEAD],
          cachedMethods: [HttpMethod.GET, HttpMethod.HEAD],
          compress: true,
          ttl: {
            defaultTtl: 604800, // 1 week
            maxTtl: 31536000, // 1 year
            minTtl: 0
          }
        }
      ],
      customErrorPages: [
        {
          errorCode: 404,
          responseCode: 200,
          responsePagePath: "/404.html",
          errorCachingMinTtl: 300
        },
        {
          errorCode: 403,
          responseCode: 200,
          responsePagePath: "/index.html",
          errorCachingMinTtl: 300
        }
      ],
      geoRestriction: {
        restrictionType: "none"
      },
      viewerCertificate: {
        acmCertificateArn: "arn:aws:acm:us-east-1:123456789012:certificate/12345678-1234-1234-1234-123456789012",
        sslSupportMethod: "sni-only",
        minimumProtocolVersion: "TLSv1.2_2021"
      },
      logging: {
        enabled: true,
        bucket: "my-cloudfront-logs.s3.amazonaws.com",
        prefix: "cloudfront-logs/",
        includeCookies: false
      },
      webAclId: "arn:aws:wafv2:us-east-1:123456789012:global/webacl/ExampleWebACL/473e64fd-f30b-4765-81a0-62ad96dd167a",
      tags: {
        Environment: "production",
        Service: "cdn",
        Provider: "aws"
      }
    });

    console.log(`✅ AWS CloudFront: ${awsWebsiteCdn.getDistributionId()}`);
    console.log(`✅ AWS Domain: ${awsWebsiteCdn.getDomainName()}`);
    console.log(`✅ AWS Status: ${awsWebsiteCdn.getStatus()}`);
  }

  /**
   * Deploy CDN infrastructure to Azure CDN
   */
  private deployAzureCdn(): void {
    console.log("\n=== Deploying to Azure CDN ===");

    // 1. Create Azure CDN endpoint for web application
    const azureWebCdn = new Cdn(this, "azure-web-cdn", {
      provider: CloudProvider.AZURE,
      region: "East US",
      name: "azure-web-cdn",
      distributionName: "azure-web-endpoint",
      comment: "Azure CDN endpoint for web application",
      enabled: true,
      priceClass: PriceClass.ALL,
      httpVersion: "http2",
      ipv6Enabled: true,
      aliases: ["www.example-azure.com"],
      origins: [
        {
          id: "storage-origin",
          domainName: "mywebapp.blob.core.windows.net",
          type: OriginType.S3, // Azure Blob Storage
          originPath: "/static"
        },
        {
          id: "app-origin",
          domainName: "mywebapp.azurewebsites.net",
          type: OriginType.CUSTOM,
          customOriginConfig: {
            httpPort: 80,
            httpsPort: 443,
            originProtocolPolicy: OriginProtocolPolicy.HTTPS_ONLY
          }
        }
      ],
      defaultCacheBehavior: {
        targetOriginId: "app-origin",
        viewerProtocolPolicy: ViewerProtocolPolicy.REDIRECT_TO_HTTPS,
        allowedMethods: [HttpMethod.GET, HttpMethod.HEAD, HttpMethod.POST, HttpMethod.PUT, HttpMethod.DELETE, HttpMethod.OPTIONS, HttpMethod.PATCH],
        cachedMethods: [HttpMethod.GET, HttpMethod.HEAD],
        compress: true,
        ttl: {
          defaultTtl: 3600, // 1 hour
          maxTtl: 86400, // 1 day
          minTtl: 0
        }
      },
      cacheBehaviors: [
        {
          pathPattern: "/static/*",
          targetOriginId: "storage-origin",
          viewerProtocolPolicy: ViewerProtocolPolicy.REDIRECT_TO_HTTPS,
          allowedMethods: [HttpMethod.GET, HttpMethod.HEAD],
          cachedMethods: [HttpMethod.GET, HttpMethod.HEAD],
          compress: true,
          ttl: {
            defaultTtl: 604800, // 1 week
            maxTtl: 2592000, // 30 days
            minTtl: 0
          }
        }
      ],
      geoRestriction: {
        restrictionType: "whitelist",
        locations: ["US", "CA", "GB", "DE", "FR"]
      },
      tags: {
        environment: "production",
        service: "cdn",
        provider: "azure"
      }
    });

    console.log(`✅ Azure CDN: ${azureWebCdn.getDistributionId()}`);
    console.log(`✅ Azure Domain: ${azureWebCdn.getDomainName()}`);
    console.log(`✅ Azure Status: ${azureWebCdn.getStatus()}`);
  }

  /**
   * Deploy CDN infrastructure to GCP Cloud CDN
   */
  private deployGcpCdn(): void {
    console.log("\n=== Deploying to GCP Cloud CDN ===");

    // 1. Create Cloud CDN for global application
    const gcpAppCdn = new Cdn(this, "gcp-app-cdn", {
      provider: CloudProvider.GCP,
      region: "us-central1",
      name: "gcp-app-cdn",
      distributionName: "gcp-app-distribution",
      comment: "GCP Cloud CDN for global application",
      enabled: true,
      httpVersion: "http2",
      ipv6Enabled: true,
      aliases: ["www.example-gcp.com"],
      origins: [
        {
          id: "storage-backend",
          domainName: "storage.googleapis.com",
          type: OriginType.S3, // Cloud Storage
          originPath: "/my-app-bucket"
        },
        {
          id: "compute-backend",
          domainName: "my-app-backend.example.com",
          type: OriginType.LOAD_BALANCER,
          customOriginConfig: {
            httpPort: 80,
            httpsPort: 443,
            originProtocolPolicy: OriginProtocolPolicy.HTTPS_ONLY
          }
        }
      ],
      defaultCacheBehavior: {
        targetOriginId: "compute-backend",
        viewerProtocolPolicy: ViewerProtocolPolicy.REDIRECT_TO_HTTPS,
        allowedMethods: [HttpMethod.GET, HttpMethod.HEAD, HttpMethod.POST, HttpMethod.PUT, HttpMethod.DELETE, HttpMethod.OPTIONS, HttpMethod.PATCH],
        cachedMethods: [HttpMethod.GET, HttpMethod.HEAD],
        compress: true,
        ttl: {
          defaultTtl: 3600, // 1 hour
          maxTtl: 86400, // 1 day
          minTtl: 0
        }
      },
      cacheBehaviors: [
        {
          pathPattern: "/assets/*",
          targetOriginId: "storage-backend",
          viewerProtocolPolicy: ViewerProtocolPolicy.REDIRECT_TO_HTTPS,
          allowedMethods: [HttpMethod.GET, HttpMethod.HEAD],
          cachedMethods: [HttpMethod.GET, HttpMethod.HEAD],
          compress: true,
          ttl: {
            defaultTtl: 2592000, // 30 days
            maxTtl: 31536000, // 1 year
            minTtl: 86400 // 1 day
          }
        }
      ],
      geoRestriction: {
        restrictionType: "none"
      },
      tags: {
        environment: "production",
        service: "cdn",
        provider: "gcp"
      }
    });

    console.log(`✅ GCP Cloud CDN: ${gcpAppCdn.getDistributionId()}`);
    console.log(`✅ GCP Domain: ${gcpAppCdn.getDomainName()}`);
    console.log(`✅ GCP Status: ${gcpAppCdn.getStatus()}`);
  }
}

// Create and synthesize the stack
const app = new App();
new CdnStack(app, "cdn-deployment");
app.synth();
