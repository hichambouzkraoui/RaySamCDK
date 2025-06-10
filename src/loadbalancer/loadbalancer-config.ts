/**
 * Multi-Cloud CDK Library - Load Balancer Configuration
 *
 * This file defines the configuration interfaces and types
 * for load balancer abstractions across cloud providers.
 */

import { BaseResourceConfig } from '../core/types';

/**
 * Configuration for Load Balancers (ALB, Azure Load Balancer, Cloud Load Balancing)
 */
export interface LoadBalancerConfig extends BaseResourceConfig {
  /** Load balancer name */
  loadBalancerName: string;

  /** Load balancer description */
  description?: string;

  /** Load balancer type */
  loadBalancerType: LoadBalancerType;

  /** Load balancer scheme */
  scheme: LoadBalancerScheme;

  /** IP address type */
  ipAddressType?: IpAddressType;

  /** Subnet IDs for load balancer */
  subnetIds: string[];

  /** Security group IDs */
  securityGroupIds?: string[];

  /** Listeners configuration */
  listeners: ListenerConfig[];

  /** Target groups configuration */
  targetGroups: TargetGroupConfig[];

  /** Health check configuration */
  healthCheck?: HealthCheckConfig;

  /** SSL/TLS configuration */
  sslConfig?: SslConfig;

  /** Access logging configuration */
  accessLogging?: AccessLoggingConfig;

  /** Connection draining configuration */
  connectionDraining?: ConnectionDrainingConfig;

  /** Cross-zone load balancing */
  crossZoneLoadBalancing?: boolean;

  /** Deletion protection */
  deletionProtection?: boolean;

  /** Idle timeout in seconds */
  idleTimeoutSeconds?: number;

  /** Load balancer attributes */
  attributes?: LoadBalancerAttribute[];

  /** Backend configuration (for GCP) */
  backendConfig?: BackendConfig;

  /** URL map configuration (for GCP) */
  urlMapConfig?: UrlMapConfig;

  /** Load balancer ARN/ID (output) */
  loadBalancerArn?: string;

  /** DNS name (output) */
  dnsName?: string;

  /** Hosted zone ID (output) */
  hostedZoneId?: string;
}

/**
 * Load balancer types
 */
export enum LoadBalancerType {
  /** Application Load Balancer (Layer 7) */
  APPLICATION = 'application',
  /** Network Load Balancer (Layer 4) */
  NETWORK = 'network',
  /** Classic Load Balancer */
  CLASSIC = 'classic',
  /** Gateway Load Balancer */
  GATEWAY = 'gateway',
  /** Azure Load Balancer */
  AZURE_LOAD_BALANCER = 'azure-load-balancer',
  /** Azure Application Gateway */
  AZURE_APPLICATION_GATEWAY = 'azure-application-gateway',
  /** GCP HTTP(S) Load Balancer */
  GCP_HTTP_LOAD_BALANCER = 'gcp-http-load-balancer',
  /** GCP TCP/UDP Load Balancer */
  GCP_NETWORK_LOAD_BALANCER = 'gcp-network-load-balancer',
  /** GCP Internal Load Balancer */
  GCP_INTERNAL_LOAD_BALANCER = 'gcp-internal-load-balancer',
}

/**
 * Load balancer schemes
 */
export enum LoadBalancerScheme {
  /** Internet-facing load balancer */
  INTERNET_FACING = 'internet-facing',
  /** Internal load balancer */
  INTERNAL = 'internal',
}

/**
 * IP address types
 */
export enum IpAddressType {
  /** IPv4 addresses */
  IPV4 = 'ipv4',
  /** Dual stack (IPv4 and IPv6) */
  DUALSTACK = 'dualstack',
  /** IPv6 addresses */
  IPV6 = 'ipv6',
}

/**
 * Listener configuration
 */
export interface ListenerConfig {
  /** Listener port */
  port: number;

  /** Protocol */
  protocol: ListenerProtocol;

  /** SSL policy (for HTTPS/TLS) */
  sslPolicy?: string;

  /** Certificate ARN/ID */
  certificateArn?: string;

  /** Default actions */
  defaultActions: ListenerAction[];

  /** Listener rules */
  rules?: ListenerRule[];

  /** ALPN policy */
  alpnPolicy?: string[];
}

/**
 * Listener protocols
 */
export enum ListenerProtocol {
  HTTP = 'HTTP',
  HTTPS = 'HTTPS',
  TCP = 'TCP',
  TLS = 'TLS',
  UDP = 'UDP',
  TCP_UDP = 'TCP_UDP',
  GENEVE = 'GENEVE',
}

/**
 * Listener action
 */
export interface ListenerAction {
  /** Action type */
  type: ListenerActionType;

  /** Target group ARN (for forward action) */
  targetGroupArn?: string;

  /** Forward configuration */
  forwardConfig?: ForwardConfig;

  /** Redirect configuration */
  redirectConfig?: RedirectConfig;

  /** Fixed response configuration */
  fixedResponseConfig?: FixedResponseConfig;

  /** Authenticate OIDC configuration */
  authenticateOidcConfig?: AuthenticateOidcConfig;

  /** Authenticate Cognito configuration */
  authenticateCognitoConfig?: AuthenticateCognitoConfig;

  /** Action order */
  order?: number;
}

/**
 * Listener action types
 */
export enum ListenerActionType {
  FORWARD = 'forward',
  REDIRECT = 'redirect',
  FIXED_RESPONSE = 'fixed-response',
  AUTHENTICATE_OIDC = 'authenticate-oidc',
  AUTHENTICATE_COGNITO = 'authenticate-cognito',
}

/**
 * Forward configuration
 */
export interface ForwardConfig {
  /** Target groups */
  targetGroups: TargetGroupWeight[];

  /** Stickiness configuration */
  targetGroupStickinessConfig?: TargetGroupStickinessConfig;
}

/**
 * Target group weight
 */
export interface TargetGroupWeight {
  /** Target group ARN */
  targetGroupArn: string;

  /** Weight (0-999) */
  weight: number;
}

/**
 * Target group stickiness configuration
 */
export interface TargetGroupStickinessConfig {
  /** Stickiness enabled */
  enabled: boolean;

  /** Duration in seconds */
  durationSeconds?: number;
}

/**
 * Redirect configuration
 */
export interface RedirectConfig {
  /** Protocol */
  protocol?: string;

  /** Port */
  port?: string;

  /** Host */
  host?: string;

  /** Path */
  path?: string;

  /** Query */
  query?: string;

  /** Status code */
  statusCode: RedirectStatusCode;
}

/**
 * Redirect status codes
 */
export enum RedirectStatusCode {
  HTTP_301 = 'HTTP_301',
  HTTP_302 = 'HTTP_302',
}

/**
 * Fixed response configuration
 */
export interface FixedResponseConfig {
  /** Status code */
  statusCode: string;

  /** Content type */
  contentType?: string;

  /** Message body */
  messageBody?: string;
}

/**
 * Authenticate OIDC configuration
 */
export interface AuthenticateOidcConfig {
  /** Authorization endpoint */
  authorizationEndpoint: string;

  /** Client ID */
  clientId: string;

  /** Client secret */
  clientSecret: string;

  /** Issuer */
  issuer: string;

  /** Token endpoint */
  tokenEndpoint: string;

  /** User info endpoint */
  userInfoEndpoint: string;

  /** Authentication request context class reference */
  authenticationRequestContextClassRef?: string;

  /** On unauthenticated request */
  onUnauthenticatedRequest?: AuthenticateAction;

  /** Scope */
  scope?: string;

  /** Session cookie name */
  sessionCookieName?: string;

  /** Session timeout */
  sessionTimeout?: number;

  /** Use existing client secret */
  useExistingClientSecret?: boolean;
}

/**
 * Authenticate Cognito configuration
 */
export interface AuthenticateCognitoConfig {
  /** User pool ARN */
  userPoolArn: string;

  /** User pool client ID */
  userPoolClientId: string;

  /** User pool domain */
  userPoolDomain: string;

  /** Authentication request context class reference */
  authenticationRequestContextClassRef?: string;

  /** On unauthenticated request */
  onUnauthenticatedRequest?: AuthenticateAction;

  /** Scope */
  scope?: string;

  /** Session cookie name */
  sessionCookieName?: string;

  /** Session timeout */
  sessionTimeout?: number;
}

/**
 * Authenticate actions
 */
export enum AuthenticateAction {
  DENY = 'deny',
  ALLOW = 'allow',
  AUTHENTICATE = 'authenticate',
}

/**
 * Listener rule
 */
export interface ListenerRule {
  /** Rule priority */
  priority: number;

  /** Conditions */
  conditions: RuleCondition[];

  /** Actions */
  actions: ListenerAction[];
}

/**
 * Rule condition
 */
export interface RuleCondition {
  /** Field */
  field: RuleConditionField;

  /** Values */
  values: string[];

  /** Host header configuration */
  hostHeaderConfig?: HostHeaderConfig;

  /** Path pattern configuration */
  pathPatternConfig?: PathPatternConfig;

  /** HTTP header configuration */
  httpHeaderConfig?: HttpHeaderConfig;

  /** HTTP request method configuration */
  httpRequestMethodConfig?: HttpRequestMethodConfig;

  /** Query string configuration */
  queryStringConfig?: QueryStringConfig;

  /** Source IP configuration */
  sourceIpConfig?: SourceIpConfig;
}

/**
 * Rule condition fields
 */
export enum RuleConditionField {
  HOST_HEADER = 'host-header',
  PATH_PATTERN = 'path-pattern',
  HTTP_HEADER = 'http-header',
  HTTP_REQUEST_METHOD = 'http-request-method',
  QUERY_STRING = 'query-string',
  SOURCE_IP = 'source-ip',
}

/**
 * Host header configuration
 */
export interface HostHeaderConfig {
  /** Values */
  values: string[];
}

/**
 * Path pattern configuration
 */
export interface PathPatternConfig {
  /** Values */
  values: string[];
}

/**
 * HTTP header configuration
 */
export interface HttpHeaderConfig {
  /** HTTP header name */
  httpHeaderName: string;

  /** Values */
  values: string[];
}

/**
 * HTTP request method configuration
 */
export interface HttpRequestMethodConfig {
  /** Values */
  values: string[];
}

/**
 * Query string configuration
 */
export interface QueryStringConfig {
  /** Values */
  values: QueryStringKeyValue[];
}

/**
 * Query string key-value pair
 */
export interface QueryStringKeyValue {
  /** Key */
  key?: string;

  /** Value */
  value: string;
}

/**
 * Source IP configuration
 */
export interface SourceIpConfig {
  /** Values (CIDR blocks) */
  values: string[];
}

/**
 * Target group configuration
 */
export interface TargetGroupConfig {
  /** Target group name */
  name: string;

  /** Target group type */
  targetType: TargetType;

  /** Protocol */
  protocol: TargetGroupProtocol;

  /** Port */
  port: number;

  /** VPC ID */
  vpcId: string;

  /** Health check configuration */
  healthCheck: HealthCheckConfig;

  /** Target group attributes */
  attributes?: TargetGroupAttribute[];

  /** Targets */
  targets?: Target[];

  /** Matcher configuration */
  matcher?: MatcherConfig;

  /** Protocol version */
  protocolVersion?: string;

  /** Target group ARN (output) */
  targetGroupArn?: string;
}

/**
 * Target types
 */
export enum TargetType {
  /** Instance targets */
  INSTANCE = 'instance',
  /** IP targets */
  IP = 'ip',
  /** Lambda function targets */
  LAMBDA = 'lambda',
  /** Application Load Balancer targets */
  ALB = 'alb',
}

/**
 * Target group protocols
 */
export enum TargetGroupProtocol {
  HTTP = 'HTTP',
  HTTPS = 'HTTPS',
  TCP = 'TCP',
  TLS = 'TLS',
  UDP = 'UDP',
  TCP_UDP = 'TCP_UDP',
  GENEVE = 'GENEVE',
}

/**
 * Target configuration
 */
export interface Target {
  /** Target ID */
  id: string;

  /** Port */
  port?: number;

  /** Availability zone */
  availabilityZone?: string;
}

/**
 * Matcher configuration
 */
export interface MatcherConfig {
  /** HTTP codes */
  httpCode?: string;

  /** gRPC codes */
  grpcCode?: string;
}

/**
 * Target group attribute
 */
export interface TargetGroupAttribute {
  /** Key */
  key: string;

  /** Value */
  value: string;
}

/**
 * Health check configuration
 */
export interface HealthCheckConfig {
  /** Health check enabled */
  enabled: boolean;

  /** Health check protocol */
  protocol: HealthCheckProtocol;

  /** Health check port */
  port?: string;

  /** Health check path */
  path?: string;

  /** Health check interval in seconds */
  intervalSeconds: number;

  /** Health check timeout in seconds */
  timeoutSeconds: number;

  /** Healthy threshold count */
  healthyThresholdCount: number;

  /** Unhealthy threshold count */
  unhealthyThresholdCount: number;

  /** Matcher */
  matcher?: MatcherConfig;

  /** Grace period in seconds */
  gracePeriodSeconds?: number;
}

/**
 * Health check protocols
 */
export enum HealthCheckProtocol {
  HTTP = 'HTTP',
  HTTPS = 'HTTPS',
  TCP = 'TCP',
  TLS = 'TLS',
  UDP = 'UDP',
}

/**
 * SSL/TLS configuration
 */
export interface SslConfig {
  /** SSL policy */
  sslPolicy?: string;

  /** Certificate ARN/ID */
  certificateArn: string;

  /** Additional certificates */
  additionalCertificates?: string[];

  /** SSL protocols */
  sslProtocols?: string[];

  /** SSL ciphers */
  sslCiphers?: string[];

  /** SSL negotiation policy */
  sslNegotiationPolicy?: string;
}

/**
 * Access logging configuration
 */
export interface AccessLoggingConfig {
  /** Access logging enabled */
  enabled: boolean;

  /** S3 bucket name */
  s3BucketName?: string;

  /** S3 bucket prefix */
  s3BucketPrefix?: string;

  /** Log format */
  logFormat?: string;

  /** Log group name (for CloudWatch) */
  logGroupName?: string;

  /** Log stream name */
  logStreamName?: string;
}

/**
 * Connection draining configuration
 */
export interface ConnectionDrainingConfig {
  /** Connection draining enabled */
  enabled: boolean;

  /** Timeout in seconds */
  timeoutSeconds: number;
}

/**
 * Load balancer attribute
 */
export interface LoadBalancerAttribute {
  /** Key */
  key: string;

  /** Value */
  value: string;
}

/**
 * Backend configuration (for GCP)
 */
export interface BackendConfig {
  /** Backend services */
  backendServices: BackendService[];

  /** Health check configuration */
  healthCheck: HealthCheckConfig;

  /** Session affinity */
  sessionAffinity?: SessionAffinity;

  /** Connection draining timeout */
  connectionDrainingTimeoutSec?: number;

  /** Load balancing scheme */
  loadBalancingScheme?: string;
}

/**
 * Backend service configuration
 */
export interface BackendService {
  /** Service name */
  name: string;

  /** Backends */
  backends: Backend[];

  /** Protocol */
  protocol: BackendProtocol;

  /** Port name */
  portName?: string;

  /** Timeout in seconds */
  timeoutSec?: number;

  /** Enable CDN */
  enableCdn?: boolean;

  /** CDN policy */
  cdnPolicy?: CdnPolicy;
}

/**
 * Backend configuration
 */
export interface Backend {
  /** Group (instance group or NEG) */
  group: string;

  /** Balancing mode */
  balancingMode: BalancingMode;

  /** Capacity scaler */
  capacityScaler?: number;

  /** Max connections */
  maxConnections?: number;

  /** Max connections per instance */
  maxConnectionsPerInstance?: number;

  /** Max connections per endpoint */
  maxConnectionsPerEndpoint?: number;

  /** Max rate */
  maxRate?: number;

  /** Max rate per instance */
  maxRatePerInstance?: number;

  /** Max rate per endpoint */
  maxRatePerEndpoint?: number;

  /** Max utilization */
  maxUtilization?: number;
}

/**
 * Backend protocols
 */
export enum BackendProtocol {
  HTTP = 'HTTP',
  HTTPS = 'HTTPS',
  HTTP2 = 'HTTP2',
  TCP = 'TCP',
  SSL = 'SSL',
  UDP = 'UDP',
}

/**
 * Balancing modes
 */
export enum BalancingMode {
  UTILIZATION = 'UTILIZATION',
  RATE = 'RATE',
  CONNECTION = 'CONNECTION',
}

/**
 * Session affinity types
 */
export enum SessionAffinity {
  NONE = 'NONE',
  CLIENT_IP = 'CLIENT_IP',
  CLIENT_IP_PROTO = 'CLIENT_IP_PROTO',
  CLIENT_IP_PORT_PROTO = 'CLIENT_IP_PORT_PROTO',
  GENERATED_COOKIE = 'GENERATED_COOKIE',
  HEADER_FIELD = 'HEADER_FIELD',
  HTTP_COOKIE = 'HTTP_COOKIE',
}

/**
 * CDN policy configuration
 */
export interface CdnPolicy {
  /** Cache key policy */
  cacheKeyPolicy?: CacheKeyPolicy;

  /** Signed URL key names */
  signedUrlKeyNames?: string[];

  /** Signed URL cache max age */
  signedUrlCacheMaxAgeSec?: number;

  /** Request coalescing */
  requestCoalescing?: boolean;

  /** Cache mode */
  cacheMode?: CacheMode;

  /** Default TTL */
  defaultTtl?: number;

  /** Max TTL */
  maxTtl?: number;

  /** Client TTL */
  clientTtl?: number;

  /** Negative caching */
  negativeCaching?: boolean;

  /** Negative caching policy */
  negativeCachingPolicy?: NegativeCachingPolicy[];
}

/**
 * Cache key policy
 */
export interface CacheKeyPolicy {
  /** Include protocol */
  includeProtocol?: boolean;

  /** Include host */
  includeHost?: boolean;

  /** Include query string */
  includeQueryString?: boolean;

  /** Query string whitelist */
  queryStringWhitelist?: string[];

  /** Query string blacklist */
  queryStringBlacklist?: string[];

  /** Include HTTP headers */
  includeHttpHeaders?: string[];

  /** Include named cookies */
  includeNamedCookies?: string[];
}

/**
 * Cache modes
 */
export enum CacheMode {
  USE_ORIGIN_HEADERS = 'USE_ORIGIN_HEADERS',
  FORCE_CACHE_ALL = 'FORCE_CACHE_ALL',
  CACHE_ALL_STATIC = 'CACHE_ALL_STATIC',
}

/**
 * Negative caching policy
 */
export interface NegativeCachingPolicy {
  /** Code */
  code: number;

  /** TTL */
  ttl: number;
}

/**
 * URL map configuration (for GCP)
 */
export interface UrlMapConfig {
  /** Default service */
  defaultService: string;

  /** Host rules */
  hostRules?: HostRule[];

  /** Path matchers */
  pathMatchers?: PathMatcher[];

  /** Tests */
  tests?: UrlMapTest[];
}

/**
 * Host rule
 */
export interface HostRule {
  /** Hosts */
  hosts: string[];

  /** Path matcher */
  pathMatcher: string;
}

/**
 * Path matcher
 */
export interface PathMatcher {
  /** Name */
  name: string;

  /** Default service */
  defaultService: string;

  /** Path rules */
  pathRules?: PathRule[];

  /** Route rules */
  routeRules?: RouteRule[];
}

/**
 * Path rule
 */
export interface PathRule {
  /** Paths */
  paths: string[];

  /** Service */
  service: string;

  /** Route action */
  routeAction?: RouteAction;
}

/**
 * Route rule
 */
export interface RouteRule {
  /** Priority */
  priority: number;

  /** Match rules */
  matchRules: MatchRule[];

  /** Route action */
  routeAction?: RouteAction;

  /** URL redirect */
  urlRedirect?: UrlRedirect;
}

/**
 * Match rule
 */
export interface MatchRule {
  /** Full path match */
  fullPathMatch?: string;

  /** Prefix match */
  prefixMatch?: string;

  /** Regex match */
  regexMatch?: string;

  /** Ignore case */
  ignoreCase?: boolean;

  /** Header matches */
  headerMatches?: HeaderMatch[];

  /** Query parameter matches */
  queryParameterMatches?: QueryParameterMatch[];

  /** Metadata filters */
  metadataFilters?: MetadataFilter[];
}

/**
 * Header match
 */
export interface HeaderMatch {
  /** Header name */
  headerName: string;

  /** Exact match */
  exactMatch?: string;

  /** Regex match */
  regexMatch?: string;

  /** Range match */
  rangeMatch?: RangeMatch;

  /** Present match */
  presentMatch?: boolean;

  /** Prefix match */
  prefixMatch?: string;

  /** Suffix match */
  suffixMatch?: string;

  /** Invert match */
  invertMatch?: boolean;
}

/**
 * Range match
 */
export interface RangeMatch {
  /** Range start */
  rangeStart: number;

  /** Range end */
  rangeEnd: number;
}

/**
 * Query parameter match
 */
export interface QueryParameterMatch {
  /** Name */
  name: string;

  /** Exact match */
  exactMatch?: string;

  /** Regex match */
  regexMatch?: string;

  /** Present match */
  presentMatch?: boolean;
}

/**
 * Metadata filter
 */
export interface MetadataFilter {
  /** Filter match criteria */
  filterMatchCriteria: FilterMatchCriteria;

  /** Filter labels */
  filterLabels: FilterLabel[];
}

/**
 * Filter match criteria
 */
export enum FilterMatchCriteria {
  MATCH_ANY = 'MATCH_ANY',
  MATCH_ALL = 'MATCH_ALL',
}

/**
 * Filter label
 */
export interface FilterLabel {
  /** Name */
  name: string;

  /** Value */
  value: string;
}

/**
 * Route action
 */
export interface RouteAction {
  /** Weighted backend services */
  weightedBackendServices?: WeightedBackendService[];

  /** URL rewrite */
  urlRewrite?: UrlRewrite;

  /** Timeout */
  timeout?: string;

  /** Retry policy */
  retryPolicy?: RetryPolicy;

  /** Request mirror policy */
  requestMirrorPolicy?: RequestMirrorPolicy;

  /** CORS policy */
  corsPolicy?: CorsPolicy;

  /** Fault injection policy */
  faultInjectionPolicy?: FaultInjectionPolicy;
}

/**
 * Weighted backend service
 */
export interface WeightedBackendService {
  /** Backend service */
  backendService: string;

  /** Weight */
  weight: number;

  /** Header action */
  headerAction?: HeaderAction;
}

/**
 * Header action
 */
export interface HeaderAction {
  /** Request headers to add */
  requestHeadersToAdd?: HeaderValueOption[];

  /** Request headers to remove */
  requestHeadersToRemove?: string[];

  /** Response headers to add */
  responseHeadersToAdd?: HeaderValueOption[];

  /** Response headers to remove */
  responseHeadersToRemove?: string[];
}

/**
 * Header value option
 */
export interface HeaderValueOption {
  /** Header name */
  headerName: string;

  /** Header value */
  headerValue: string;

  /** Replace */
  replace?: boolean;
}

/**
 * URL rewrite
 */
export interface UrlRewrite {
  /** Path prefix rewrite */
  pathPrefixRewrite?: string;

  /** Host rewrite */
  hostRewrite?: string;
}

/**
 * URL redirect
 */
export interface UrlRedirect {
  /** Host redirect */
  hostRedirect?: string;

  /** Path redirect */
  pathRedirect?: string;

  /** Prefix redirect */
  prefixRedirect?: string;

  /** Response code */
  redirectResponseCode?: RedirectResponseCode;

  /** HTTPS redirect */
  httpsRedirect?: boolean;

  /** Strip query */
  stripQuery?: boolean;
}

/**
 * Redirect response codes
 */
export enum RedirectResponseCode {
  MOVED_PERMANENTLY_DEFAULT = 'MOVED_PERMANENTLY_DEFAULT',
  FOUND = 'FOUND',
  SEE_OTHER = 'SEE_OTHER',
  TEMPORARY_REDIRECT = 'TEMPORARY_REDIRECT',
  PERMANENT_REDIRECT = 'PERMANENT_REDIRECT',
}

/**
 * Retry policy
 */
export interface RetryPolicy {
  /** Retry conditions */
  retryConditions?: string[];

  /** Number of retries */
  numRetries?: number;

  /** Per try timeout */
  perTryTimeout?: string;
}

/**
 * Request mirror policy
 */
export interface RequestMirrorPolicy {
  /** Backend service */
  backendService: string;
}

/**
 * CORS policy
 */
export interface CorsPolicy {
  /** Allow origins */
  allowOrigins?: string[];

  /** Allow origin regexes */
  allowOriginRegexes?: string[];

  /** Allow methods */
  allowMethods?: string[];

  /** Allow headers */
  allowHeaders?: string[];

  /** Expose headers */
  exposeHeaders?: string[];

  /** Max age */
  maxAge?: number;

  /** Allow credentials */
  allowCredentials?: boolean;

  /** Disabled */
  disabled?: boolean;
}

/**
 * Fault injection policy
 */
export interface FaultInjectionPolicy {
  /** Delay */
  delay?: FaultInjectionDelay;

  /** Abort */
  abort?: FaultInjectionAbort;
}

/**
 * Fault injection delay
 */
export interface FaultInjectionDelay {
  /** Fixed delay */
  fixedDelay?: string;

  /** Percentage */
  percentage?: number;
}

/**
 * Fault injection abort
 */
export interface FaultInjectionAbort {
  /** HTTP status */
  httpStatus?: number;

  /** Percentage */
  percentage?: number;
}

/**
 * URL map test
 */
export interface UrlMapTest {
  /** Description */
  description?: string;

  /** Host */
  host: string;

  /** Path */
  path: string;

  /** Expected output URL */
  expectedOutputUrl?: string;

  /** Expected redirect response code */
  expectedRedirectResponseCode?: number;

  /** Headers */
  headers?: TestHeader[];
}

/**
 * Test header
 */
export interface TestHeader {
  /** Name */
  name: string;

  /** Value */
  value: string;
}

/**
 * Load balancer output information
 */
export interface LoadBalancerOutput {
  /** Load balancer ARN/ID */
  loadBalancerArn: string;

  /** Load balancer name */
  loadBalancerName: string;

  /** DNS name */
  dnsName: string;

  /** Hosted zone ID */
  hostedZoneId?: string;

  /** Load balancer type */
  loadBalancerType: string;

  /** Scheme */
  scheme: string;

  /** VPC ID */
  vpcId: string;

  /** Availability zones */
  availabilityZones: string[];

  /** Security groups */
  securityGroups: string[];

  /** Creation time */
  creationTime: string;

  /** State */
  state: LoadBalancerState;

  /** Target groups */
  targetGroups: TargetGroupOutput[];

  /** Listeners */
  listeners: ListenerOutput[];

  /** IP address type */
  ipAddressType: string;

  /** Load balancer attributes */
  attributes: Record<string, any>;
}

/**
 * Load balancer states
 */
export enum LoadBalancerState {
  PROVISIONING = 'provisioning',
  ACTIVE = 'active',
  ACTIVE_IMPAIRED = 'active_impaired',
  FAILED = 'failed',
}

/**
 * Target group output information
 */
export interface TargetGroupOutput {
  /** Target group ARN */
  targetGroupArn: string;

  /** Target group name */
  targetGroupName: string;

  /** Protocol */
  protocol: string;

  /** Port */
  port: number;

  /** VPC ID */
  vpcId: string;

  /** Target type */
  targetType: string;

  /** Health check configuration */
  healthCheck: HealthCheckConfig;

  /** Targets */
  targets: TargetOutput[];

  /** Load balancer ARNs */
  loadBalancerArns: string[];
}

/**
 * Target output information
 */
export interface TargetOutput {
  /** Target ID */
  id: string;

  /** Port */
  port: number;

  /** Availability zone */
  availabilityZone?: string;

  /** Health status */
  healthStatus: TargetHealthStatus;

  /** Health description */
  healthDescription?: string;
}

/**
 * Target health statuses
 */
export enum TargetHealthStatus {
  INITIAL = 'initial',
  HEALTHY = 'healthy',
  UNHEALTHY = 'unhealthy',
  UNUSED = 'unused',
  DRAINING = 'draining',
  UNAVAILABLE = 'unavailable',
}

/**
 * Listener output information
 */
export interface ListenerOutput {
  /** Listener ARN */
  listenerArn: string;

  /** Load balancer ARN */
  loadBalancerArn: string;

  /** Port */
  port: number;

  /** Protocol */
  protocol: string;

  /** SSL policy */
  sslPolicy?: string;

  /** Certificates */
  certificates: CertificateOutput[];

  /** Default actions */
  defaultActions: ListenerAction[];

  /** Rules */
  rules: ListenerRuleOutput[];
}

/**
 * Certificate output information
 */
export interface CertificateOutput {
  /** Certificate ARN */
  certificateArn: string;

  /** Is default */
  isDefault: boolean;
}

/**
 * Listener rule output information
 */
export interface ListenerRuleOutput {
  /** Rule ARN */
  ruleArn: string;

  /** Priority */
  priority: string;

  /** Conditions */
  conditions: RuleCondition[];

  /** Actions */
  actions: ListenerAction[];

  /** Is default */
  isDefault: boolean;
}

/**
 * Default load balancer configuration
 */
export const DEFAULT_LOAD_BALANCER_CONFIG: Partial<LoadBalancerConfig> = {
  loadBalancerType: LoadBalancerType.APPLICATION,
  scheme: LoadBalancerScheme.INTERNET_FACING,
  ipAddressType: IpAddressType.IPV4,
  crossZoneLoadBalancing: true,
  deletionProtection: false,
  idleTimeoutSeconds: 60,
  healthCheck: {
    enabled: true,
    protocol: HealthCheckProtocol.HTTP,
    port: 'traffic-port',
    path: '/health',
    intervalSeconds: 30,
    timeoutSeconds: 5,
    healthyThresholdCount: 2,
    unhealthyThresholdCount: 2,
  },
  accessLogging: {
    enabled: false,
  },
  connectionDraining: {
    enabled: true,
    timeoutSeconds: 300,
  },
};
