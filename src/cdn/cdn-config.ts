/**
 * Multi-Cloud CDK Library - CDN Configuration
 * 
 * This file defines the configuration interfaces and types
 * for CDN abstractions across cloud providers.
 */

import { BaseResourceConfig } from "../core/types";

/**
 * Configuration for CDN Distributions (CloudFront, Azure CDN, Cloud CDN)
 */
export interface CdnConfig extends BaseResourceConfig {
  /** Distribution name */
  distributionName: string;
  
  /** Comment/description for the distribution */
  comment?: string;
  
  /** Origin configuration */
  origins: OriginConfig[];
  
  /** Default cache behavior */
  defaultCacheBehavior: CacheBehaviorConfig;
  
  /** Additional cache behaviors */
  cacheBehaviors?: CacheBehaviorConfig[];
  
  /** Custom error pages */
  customErrorPages?: CustomErrorPageConfig[];
  
  /** Distribution settings */
  distributionConfig?: DistributionConfig;
  
  /** Geographic restrictions */
  geoRestriction?: GeoRestrictionConfig;
  
  /** SSL/TLS configuration */
  viewerCertificate?: ViewerCertificateConfig;
  
  /** Logging configuration */
  logging?: CdnLoggingConfig;
  
  /** Price class */
  priceClass?: PriceClass;
  
  /** Web Application Firewall (WAF) */
  webAclId?: string;
  
  /** HTTP version */
  httpVersion?: "http1.1" | "http2";
  
  /** IPv6 enabled */
  ipv6Enabled?: boolean;
  
  /** Aliases (CNAMEs) */
  aliases?: string[];
  
  /** Default root object */
  defaultRootObject?: string;
  
  /** Enabled status */
  enabled?: boolean;
}

/**
 * Origin configuration
 */
export interface OriginConfig {
  /** Origin ID */
  id: string;
  
  /** Domain name */
  domainName: string;
  
  /** Origin path */
  originPath?: string;
  
  /** Origin type */
  type: OriginType;
  
  /** Custom origin configuration */
  customOriginConfig?: CustomOriginConfig;
  
  /** S3 origin configuration */
  s3OriginConfig?: S3OriginConfig;
  
  /** Origin shield configuration */
  originShield?: OriginShieldConfig;
  
  /** Connection attempts */
  connectionAttempts?: number;
  
  /** Connection timeout */
  connectionTimeout?: number;
  
  /** Custom headers */
  customHeaders?: OriginCustomHeader[];
}

/**
 * Origin types
 */
export enum OriginType {
  S3 = "s3",
  CUSTOM = "custom",
  LOAD_BALANCER = "load-balancer",
  API_GATEWAY = "api-gateway"
}

/**
 * Custom origin configuration
 */
export interface CustomOriginConfig {
  /** HTTP port */
  httpPort?: number;
  
  /** HTTPS port */
  httpsPort?: number;
  
  /** Origin protocol policy */
  originProtocolPolicy: OriginProtocolPolicy;
  
  /** Origin SSL protocols */
  originSslProtocols?: string[];
  
  /** Origin keepalive timeout */
  originKeepaliveTimeout?: number;
  
  /** Origin read timeout */
  originReadTimeout?: number;
}

/**
 * Origin protocol policies
 */
export enum OriginProtocolPolicy {
  HTTP_ONLY = "http-only",
  HTTPS_ONLY = "https-only",
  MATCH_VIEWER = "match-viewer"
}

/**
 * S3 origin configuration
 */
export interface S3OriginConfig {
  /** Origin access identity */
  originAccessIdentity?: string;
  
  /** Origin access control ID */
  originAccessControlId?: string;
}

/**
 * Origin shield configuration
 */
export interface OriginShieldConfig {
  /** Enabled */
  enabled: boolean;
  
  /** Origin shield region */
  originShieldRegion?: string;
}

/**
 * Origin custom header
 */
export interface OriginCustomHeader {
  /** Header name */
  name: string;
  
  /** Header value */
  value: string;
}

/**
 * Cache behavior configuration
 */
export interface CacheBehaviorConfig {
  /** Path pattern */
  pathPattern?: string;
  
  /** Target origin ID */
  targetOriginId: string;
  
  /** Viewer protocol policy */
  viewerProtocolPolicy: ViewerProtocolPolicy;
  
  /** Allowed HTTP methods */
  allowedMethods?: HttpMethod[];
  
  /** Cached HTTP methods */
  cachedMethods?: HttpMethod[];
  
  /** Cache policy ID */
  cachePolicyId?: string;
  
  /** Origin request policy ID */
  originRequestPolicyId?: string;
  
  /** Response headers policy ID */
  responseHeadersPolicyId?: string;
  
  /** TTL settings */
  ttl?: TtlConfig;
  
  /** Forwarded values (legacy) */
  forwardedValues?: ForwardedValuesConfig;
  
  /** Trusted signers */
  trustedSigners?: string[];
  
  /** Trusted key groups */
  trustedKeyGroups?: string[];
  
  /** Compress */
  compress?: boolean;
  
  /** Field level encryption ID */
  fieldLevelEncryptionId?: string;
  
  /** Real-time log config ARN */
  realtimeLogConfigArn?: string;
  
  /** Smooth streaming */
  smoothStreaming?: boolean;
}

/**
 * Viewer protocol policies
 */
export enum ViewerProtocolPolicy {
  ALLOW_ALL = "allow-all",
  HTTPS_ONLY = "https-only",
  REDIRECT_TO_HTTPS = "redirect-to-https"
}

/**
 * HTTP methods
 */
export enum HttpMethod {
  GET = "GET",
  HEAD = "HEAD",
  OPTIONS = "OPTIONS",
  PUT = "PUT",
  POST = "POST",
  PATCH = "PATCH",
  DELETE = "DELETE"
}

/**
 * TTL configuration
 */
export interface TtlConfig {
  /** Default TTL in seconds */
  defaultTtl?: number;
  
  /** Maximum TTL in seconds */
  maxTtl?: number;
  
  /** Minimum TTL in seconds */
  minTtl?: number;
}

/**
 * Forwarded values configuration (legacy)
 */
export interface ForwardedValuesConfig {
  /** Query string */
  queryString: boolean;
  
  /** Query string cache keys */
  queryStringCacheKeys?: string[];
  
  /** Headers */
  headers?: string[];
  
  /** Cookies */
  cookies?: CookiesConfig;
}

/**
 * Cookies configuration
 */
export interface CookiesConfig {
  /** Forward */
  forward: "none" | "whitelist" | "all";
  
  /** Whitelisted names */
  whitelistedNames?: string[];
}

/**
 * Custom error page configuration
 */
export interface CustomErrorPageConfig {
  /** Error code */
  errorCode: number;
  
  /** Response code */
  responseCode?: number;
  
  /** Response page path */
  responsePagePath?: string;
  
  /** Error caching min TTL */
  errorCachingMinTtl?: number;
}

/**
 * Distribution configuration
 */
export interface DistributionConfig {
  /** Caller reference */
  callerReference?: string;
  
  /** Staging */
  staging?: boolean;
  
  /** Continuous deployment policy ID */
  continuousDeploymentPolicyId?: string;
  
  /** Origin groups */
  originGroups?: OriginGroupConfig[];
}

/**
 * Origin group configuration
 */
export interface OriginGroupConfig {
  /** Origin group ID */
  id: string;
  
  /** Failover criteria */
  failoverCriteria: FailoverCriteriaConfig;
  
  /** Members */
  members: OriginGroupMemberConfig[];
}

/**
 * Failover criteria configuration
 */
export interface FailoverCriteriaConfig {
  /** Status codes */
  statusCodes: number[];
}

/**
 * Origin group member configuration
 */
export interface OriginGroupMemberConfig {
  /** Origin ID */
  originId: string;
}

/**
 * Geographic restriction configuration
 */
export interface GeoRestrictionConfig {
  /** Restriction type */
  restrictionType: "none" | "whitelist" | "blacklist";
  
  /** Locations */
  locations?: string[];
}

/**
 * Viewer certificate configuration
 */
export interface ViewerCertificateConfig {
  /** CloudFront default certificate */
  cloudfrontDefaultCertificate?: boolean;
  
  /** ACM certificate ARN */
  acmCertificateArn?: string;
  
  /** IAM certificate ID */
  iamCertificateId?: string;
  
  /** SSL support method */
  sslSupportMethod?: "sni-only" | "vip";
  
  /** Minimum protocol version */
  minimumProtocolVersion?: string;
  
  /** Certificate source */
  certificateSource?: "cloudfront" | "acm" | "iam";
}

/**
 * CDN logging configuration
 */
export interface CdnLoggingConfig {
  /** Enabled */
  enabled: boolean;
  
  /** Bucket */
  bucket?: string;
  
  /** Prefix */
  prefix?: string;
  
  /** Include cookies */
  includeCookies?: boolean;
}

/**
 * Price classes
 */
export enum PriceClass {
  ALL = "PriceClass_All",
  PRICE_100 = "PriceClass_100",
  PRICE_200 = "PriceClass_200"
}

/**
 * CDN output information
 */
export interface CdnOutput {
  /** Distribution ID */
  distributionId: string;
  
  /** Distribution name */
  distributionName: string;
  
  /** Domain name */
  domainName: string;
  
  /** Distribution ARN */
  arn: string;
  
  /** Status */
  status: string;
  
  /** Enabled */
  enabled: boolean;
  
  /** Price class */
  priceClass: string;
  
  /** HTTP version */
  httpVersion: string;
  
  /** IPv6 enabled */
  ipv6Enabled: boolean;
  
  /** Aliases */
  aliases: string[];
  
  /** Origins count */
  originsCount: number;
  
  /** Cache behaviors count */
  cacheBehaviorsCount: number;
  
  /** Last modified time */
  lastModifiedTime: string;
  
  /** In progress invalidation batches */
  inProgressInvalidationBatches: number;
  
  /** Distribution config ETag */
  etag?: string;
  
  /** Hosted zone ID */
  hostedZoneId?: string;
}

/**
 * Invalidation configuration
 */
export interface InvalidationConfig {
  /** Paths to invalidate */
  paths: string[];
  
  /** Caller reference */
  callerReference?: string;
}

/**
 * Invalidation output
 */
export interface InvalidationOutput {
  /** Invalidation ID */
  invalidationId: string;
  
  /** Status */
  status: string;
  
  /** Create time */
  createTime: string;
  
  /** Invalidation batch */
  invalidationBatch: {
    paths: string[];
    callerReference: string;
  };
}

/**
 * Default CDN configuration
 */
export const DEFAULT_CDN_CONFIG: Partial<CdnConfig> = {
  enabled: true,
  httpVersion: "http2",
  ipv6Enabled: true,
  priceClass: PriceClass.ALL,
  defaultCacheBehavior: {
    targetOriginId: "default-origin",
    viewerProtocolPolicy: ViewerProtocolPolicy.REDIRECT_TO_HTTPS,
    allowedMethods: [HttpMethod.GET, HttpMethod.HEAD],
    cachedMethods: [HttpMethod.GET, HttpMethod.HEAD],
    compress: true,
    ttl: {
      defaultTtl: 86400, // 1 day
      maxTtl: 31536000, // 1 year
      minTtl: 0
    }
  },
  geoRestriction: {
    restrictionType: "none"
  }
};
