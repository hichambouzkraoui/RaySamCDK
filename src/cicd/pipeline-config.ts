/**
 * Multi-Cloud CDK Library - CI/CD Pipeline Configuration
 * 
 * This file defines the configuration interfaces and types
 * for CI/CD pipeline services across cloud providers:
 * - AWS: CodeBuild, CodeDeploy, CodePipeline
 * - Azure: Azure DevOps, Azure Pipelines
 * - GCP: Cloud Build, Cloud Deploy
 */

import { BaseResourceConfig } from "../core/types";

/**
 * Configuration for CI/CD Pipeline Services
 */
export interface PipelineConfig extends BaseResourceConfig {
  /** Pipeline service type */
  pipelineType: PipelineServiceType;
  
  /** Pipeline name */
  pipelineName: string;
  
  /** Description of the pipeline */
  description?: string;
  
  /** Source configuration */
  source: PipelineSourceConfig;
  
  /** Build configuration */
  build?: PipelineBuildConfig;
  
  /** Deploy configuration */
  deploy?: PipelineDeployConfig;
  
  /** Test configuration */
  test?: PipelineTestConfig;
  
  /** Environment configuration */
  environments?: PipelineEnvironmentConfig[];
  
  /** Trigger configuration */
  triggers?: PipelineTriggerConfig;
  
  /** Artifact configuration */
  artifacts?: PipelineArtifactConfig;
  
  /** Security configuration */
  security?: PipelineSecurityConfig;
  
  /** Notification configuration */
  notifications?: PipelineNotificationConfig;
  
  /** Performance configuration */
  performance?: PipelinePerformanceConfig;
  
  /** Cost optimization configuration */
  costOptimization?: PipelineCostOptimizationConfig;
  
  /** Monitoring configuration */
  monitoring?: PipelineMonitoringConfig;
  
  /** Integration configuration */
  integrations?: PipelineIntegrationConfig;
  
  /** Approval configuration */
  approvals?: PipelineApprovalConfig;
  
  /** Rollback configuration */
  rollback?: PipelineRollbackConfig;
  
  /** Variables and parameters */
  variables?: Record<string, PipelineVariable>;
  
  /** Metadata configuration */
  metadata?: Record<string, string>;
}

/**
 * Pipeline service types
 */
export enum PipelineServiceType {
  // AWS Services
  CODEBUILD = "codebuild",
  CODEDEPLOY = "codedeploy",
  CODEPIPELINE = "codepipeline",
  
  // Azure Services
  AZURE_DEVOPS = "azure-devops",
  AZURE_PIPELINES = "azure-pipelines",
  AZURE_BUILD = "azure-build",
  
  // GCP Services
  CLOUD_BUILD = "cloud-build",
  CLOUD_DEPLOY = "cloud-deploy",
  
  // Generic
  CI_CD_PIPELINE = "ci-cd-pipeline"
}

/**
 * Pipeline source configuration
 */
export interface PipelineSourceConfig {
  /** Source type */
  type: PipelineSourceType;
  
  /** Repository URL */
  repositoryUrl: string;
  
  /** Branch or reference */
  branch?: string;
  
  /** Source version */
  sourceVersion?: string;
  
  /** Authentication configuration */
  auth?: PipelineSourceAuthConfig;
  
  /** Webhook configuration */
  webhook?: PipelineWebhookConfig;
  
  /** Polling configuration */
  polling?: PipelinePollingConfig;
  
  /** Path filters */
  pathFilters?: string[];
  
  /** File filters */
  fileFilters?: string[];
}

/**
 * Pipeline source types
 */
export enum PipelineSourceType {
  GITHUB = "github",
  GITLAB = "gitlab",
  BITBUCKET = "bitbucket",
  AZURE_REPOS = "azure-repos",
  CODECOMMIT = "codecommit",
  CLOUD_SOURCE_REPOSITORIES = "cloud-source-repositories",
  S3 = "s3",
  GCS = "gcs",
  BLOB_STORAGE = "blob-storage"
}

/**
 * Pipeline source authentication configuration
 */
export interface PipelineSourceAuthConfig {
  /** Authentication type */
  type: PipelineAuthType;
  
  /** Token or secret reference */
  tokenRef?: string;
  
  /** Username */
  username?: string;
  
  /** Password reference */
  passwordRef?: string;
  
  /** SSH key reference */
  sshKeyRef?: string;
  
  /** OAuth configuration */
  oauth?: PipelineOAuthConfig;
}

/**
 * Pipeline authentication types
 */
export enum PipelineAuthType {
  TOKEN = "token",
  USERNAME_PASSWORD = "username-password",
  SSH_KEY = "ssh-key",
  OAUTH = "oauth",
  SERVICE_ACCOUNT = "service-account",
  MANAGED_IDENTITY = "managed-identity"
}

/**
 * Pipeline OAuth configuration
 */
export interface PipelineOAuthConfig {
  /** Client ID */
  clientId: string;
  
  /** Client secret reference */
  clientSecretRef: string;
  
  /** Scopes */
  scopes?: string[];
  
  /** Authorization URL */
  authUrl?: string;
  
  /** Token URL */
  tokenUrl?: string;
}

/**
 * Pipeline webhook configuration
 */
export interface PipelineWebhookConfig {
  /** Webhook enabled */
  enabled: boolean;
  
  /** Events to trigger on */
  events: PipelineWebhookEvent[];
  
  /** Secret for webhook validation */
  secret?: string;
  
  /** Filters */
  filters?: PipelineWebhookFilter[];
}

/**
 * Pipeline webhook events
 */
export enum PipelineWebhookEvent {
  PUSH = "push",
  PULL_REQUEST = "pull-request",
  MERGE_REQUEST = "merge-request",
  TAG = "tag",
  RELEASE = "release",
  ISSUE = "issue",
  COMMIT_COMMENT = "commit-comment"
}

/**
 * Pipeline webhook filter
 */
export interface PipelineWebhookFilter {
  /** Filter type */
  type: PipelineWebhookFilterType;
  
  /** Pattern */
  pattern: string;
  
  /** Include or exclude */
  include: boolean;
}

/**
 * Pipeline webhook filter types
 */
export enum PipelineWebhookFilterType {
  BRANCH = "branch",
  TAG = "tag",
  FILE_PATH = "file-path",
  COMMIT_MESSAGE = "commit-message",
  AUTHOR = "author"
}

/**
 * Pipeline polling configuration
 */
export interface PipelinePollingConfig {
  /** Polling enabled */
  enabled: boolean;
  
  /** Polling interval in minutes */
  intervalMinutes: number;
  
  /** Maximum polling attempts */
  maxAttempts?: number;
}

/**
 * Pipeline build configuration
 */
export interface PipelineBuildConfig {
  /** Build environment */
  environment: PipelineBuildEnvironment;
  
  /** Build commands */
  commands?: PipelineBuildCommands;
  
  /** Build spec file */
  buildSpecFile?: string;
  
  /** Build spec content */
  buildSpec?: PipelineBuildSpec;
  
  /** Build timeout in minutes */
  timeoutMinutes?: number;
  
  /** Compute type */
  computeType?: PipelineComputeType;
  
  /** Build image */
  image?: string;
  
  /** Environment variables */
  environmentVariables?: Record<string, PipelineEnvironmentVariable>;
  
  /** Privileged mode */
  privilegedMode?: boolean;
  
  /** Cache configuration */
  cache?: PipelineCacheConfig;
  
  /** Artifacts configuration */
  artifacts?: PipelineBuildArtifactConfig;
  
  /** Reports configuration */
  reports?: PipelineBuildReportConfig;
}

/**
 * Pipeline build environment
 */
export interface PipelineBuildEnvironment {
  /** Environment type */
  type: PipelineBuildEnvironmentType;
  
  /** Operating system */
  os: PipelineBuildOS;
  
  /** Runtime */
  runtime?: PipelineBuildRuntime;
  
  /** Runtime version */
  runtimeVersion?: string;
  
  /** Custom image */
  customImage?: string;
  
  /** Registry credentials */
  registryCredentials?: PipelineRegistryCredentials;
}

/**
 * Pipeline build environment types
 */
export enum PipelineBuildEnvironmentType {
  LINUX_CONTAINER = "linux-container",
  WINDOWS_CONTAINER = "windows-container",
  LINUX_GPU_CONTAINER = "linux-gpu-container",
  ARM_CONTAINER = "arm-container"
}

/**
 * Pipeline build operating systems
 */
export enum PipelineBuildOS {
  UBUNTU = "ubuntu",
  AMAZON_LINUX = "amazon-linux",
  WINDOWS = "windows",
  MACOS = "macos"
}

/**
 * Pipeline build runtimes
 */
export enum PipelineBuildRuntime {
  NODEJS = "nodejs",
  PYTHON = "python",
  JAVA = "java",
  DOTNET = "dotnet",
  GO = "go",
  RUBY = "ruby",
  PHP = "php",
  DOCKER = "docker",
  ANDROID = "android"
}

/**
 * Pipeline registry credentials
 */
export interface PipelineRegistryCredentials {
  /** Registry URL */
  registryUrl: string;
  
  /** Username */
  username: string;
  
  /** Password reference */
  passwordRef: string;
}

/**
 * Pipeline build commands
 */
export interface PipelineBuildCommands {
  /** Pre-build commands */
  preBuild?: string[];
  
  /** Build commands */
  build?: string[];
  
  /** Post-build commands */
  postBuild?: string[];
  
  /** Install commands */
  install?: string[];
  
  /** Test commands */
  test?: string[];
  
  /** Package commands */
  package?: string[];
}

/**
 * Pipeline build spec
 */
export interface PipelineBuildSpec {
  /** Version */
  version: string;
  
  /** Phases */
  phases?: PipelineBuildPhases;
  
  /** Artifacts */
  artifacts?: PipelineBuildSpecArtifacts;
  
  /** Cache */
  cache?: PipelineBuildSpecCache;
  
  /** Reports */
  reports?: PipelineBuildSpecReports;
  
  /** Environment variables */
  env?: PipelineBuildSpecEnv;
}

/**
 * Pipeline build phases
 */
export interface PipelineBuildPhases {
  /** Install phase */
  install?: PipelineBuildPhase;
  
  /** Pre-build phase */
  preBuild?: PipelineBuildPhase;
  
  /** Build phase */
  build?: PipelineBuildPhase;
  
  /** Post-build phase */
  postBuild?: PipelineBuildPhase;
}

/**
 * Pipeline build phase
 */
export interface PipelineBuildPhase {
  /** Runtime versions */
  runtimeVersions?: Record<string, string>;
  
  /** Commands */
  commands?: string[];
  
  /** On failure commands */
  onFailure?: string[];
  
  /** Finally commands */
  finally?: string[];
}

/**
 * Pipeline compute types
 */
export enum PipelineComputeType {
  BUILD_GENERAL1_SMALL = "BUILD_GENERAL1_SMALL",
  BUILD_GENERAL1_MEDIUM = "BUILD_GENERAL1_MEDIUM",
  BUILD_GENERAL1_LARGE = "BUILD_GENERAL1_LARGE",
  BUILD_GENERAL1_2XLARGE = "BUILD_GENERAL1_2XLARGE"
}

/**
 * Pipeline environment variable
 */
export interface PipelineEnvironmentVariable {
  /** Variable value */
  value: string;
  
  /** Variable type */
  type?: PipelineEnvironmentVariableType;
}

/**
 * Pipeline environment variable types
 */
export enum PipelineEnvironmentVariableType {
  PLAINTEXT = "PLAINTEXT",
  PARAMETER_STORE = "PARAMETER_STORE",
  SECRETS_MANAGER = "SECRETS_MANAGER"
}

/**
 * Pipeline cache configuration
 */
export interface PipelineCacheConfig {
  /** Cache type */
  type: PipelineCacheType;
  
  /** Cache location */
  location?: string;
  
  /** Cache paths */
  paths?: string[];
  
  /** Cache modes */
  modes?: PipelineCacheMode[];
}

/**
 * Pipeline cache types
 */
export enum PipelineCacheType {
  NO_CACHE = "NO_CACHE",
  S3 = "S3",
  LOCAL = "LOCAL"
}

/**
 * Pipeline cache modes
 */
export enum PipelineCacheMode {
  LOCAL_DOCKER_LAYER_CACHE = "LOCAL_DOCKER_LAYER_CACHE",
  LOCAL_SOURCE_CACHE = "LOCAL_SOURCE_CACHE",
  LOCAL_CUSTOM_CACHE = "LOCAL_CUSTOM_CACHE"
}

/**
 * Pipeline build artifact configuration
 */
export interface PipelineBuildArtifactConfig {
  /** Artifact type */
  type: PipelineArtifactType;

  /** Artifact location */
  location?: string;

  /** Artifact name */
  name?: string;

  /** Artifact paths */
  paths?: string[];

  /** Artifact packaging */
  packaging?: PipelineArtifactPackaging;

  /** Artifact encryption */
  encryption?: boolean;

  /** Artifact retention */
  retention?: PipelineArtifactRetention;
}

/**
 * Pipeline artifact types
 */
export enum PipelineArtifactType {
  CODEPIPELINE = "CODEPIPELINE",
  S3 = "S3",
  NO_ARTIFACTS = "NO_ARTIFACTS"
}

/**
 * Pipeline artifact packaging
 */
export enum PipelineArtifactPackaging {
  NONE = "NONE",
  ZIP = "ZIP"
}

/**
 * Pipeline artifact retention
 */
export interface PipelineArtifactRetention {
  /** Retention days */
  days?: number;

  /** Max artifacts */
  maxArtifacts?: number;

  /** Delete on pipeline deletion */
  deleteOnPipelineDeletion?: boolean;
}

/**
 * Pipeline build report configuration
 */
export interface PipelineBuildReportConfig {
  /** Test reports */
  testReports?: PipelineTestReportConfig[];

  /** Code coverage reports */
  codeCoverageReports?: PipelineCodeCoverageReportConfig[];

  /** Security reports */
  securityReports?: PipelineSecurityReportConfig[];
}

/**
 * Pipeline test report configuration
 */
export interface PipelineTestReportConfig {
  /** Report name */
  name: string;

  /** Report format */
  format: PipelineTestReportFormat;

  /** Report files */
  files: string[];

  /** Base directory */
  baseDirectory?: string;
}

/**
 * Pipeline test report formats
 */
export enum PipelineTestReportFormat {
  JUNITXML = "JUNITXML",
  NUNITXML = "NUNITXML",
  CUCUMBERJSON = "CUCUMBERJSON",
  TESTNGXML = "TESTNGXML",
  VISUALSTUDIOTRX = "VISUALSTUDIOTRX"
}

/**
 * Pipeline code coverage report configuration
 */
export interface PipelineCodeCoverageReportConfig {
  /** Report name */
  name: string;

  /** Report format */
  format: PipelineCodeCoverageReportFormat;

  /** Report files */
  files: string[];

  /** Base directory */
  baseDirectory?: string;
}

/**
 * Pipeline code coverage report formats
 */
export enum PipelineCodeCoverageReportFormat {
  CLOVERXML = "CLOVERXML",
  COBERTURAXML = "COBERTURAXML",
  JACOCOXML = "JACOCOXML",
  SIMPLECOV = "SIMPLECOV"
}

/**
 * Pipeline security report configuration
 */
export interface PipelineSecurityReportConfig {
  /** Report name */
  name: string;

  /** Report format */
  format: PipelineSecurityReportFormat;

  /** Report files */
  files: string[];

  /** Base directory */
  baseDirectory?: string;
}

/**
 * Pipeline security report formats
 */
export enum PipelineSecurityReportFormat {
  SARIF = "SARIF",
  SONARQUBE = "SONARQUBE",
  CHECKMARX = "CHECKMARX"
}

/**
 * Pipeline build spec artifacts
 */
export interface PipelineBuildSpecArtifacts {
  /** Files */
  files?: string[];

  /** Name */
  name?: string;

  /** Base directory */
  baseDirectory?: string;

  /** Secondary artifacts */
  secondaryArtifacts?: Record<string, PipelineBuildSpecArtifacts>;
}

/**
 * Pipeline build spec cache
 */
export interface PipelineBuildSpecCache {
  /** Paths */
  paths?: string[];
}

/**
 * Pipeline build spec reports
 */
export interface PipelineBuildSpecReports {
  /** Test reports */
  testReports?: Record<string, PipelineTestReportConfig>;

  /** Code coverage reports */
  codeCoverageReports?: Record<string, PipelineCodeCoverageReportConfig>;
}

/**
 * Pipeline build spec environment
 */
export interface PipelineBuildSpecEnv {
  /** Variables */
  variables?: Record<string, string>;

  /** Parameter store */
  parameterStore?: Record<string, string>;

  /** Secrets manager */
  secretsManager?: Record<string, string>;

  /** Exported variables */
  exportedVariables?: string[];

  /** Git credential helper */
  gitCredentialHelper?: boolean;
}

/**
 * Pipeline deploy configuration
 */
export interface PipelineDeployConfig {
  /** Deploy type */
  type: PipelineDeployType;

  /** Deploy targets */
  targets: PipelineDeployTarget[];

  /** Deploy strategy */
  strategy?: PipelineDeployStrategy;

  /** Deploy timeout */
  timeoutMinutes?: number;

  /** Rollback configuration */
  rollback?: PipelineDeployRollbackConfig;

  /** Health checks */
  healthChecks?: PipelineHealthCheckConfig[];

  /** Pre-deploy hooks */
  preDeployHooks?: PipelineHookConfig[];

  /** Post-deploy hooks */
  postDeployHooks?: PipelineHookConfig[];
}

/**
 * Pipeline deploy types
 */
export enum PipelineDeployType {
  EC2 = "ec2",
  ECS = "ecs",
  LAMBDA = "lambda",
  S3 = "s3",
  CLOUDFORMATION = "cloudformation",
  KUBERNETES = "kubernetes",
  AZURE_WEB_APP = "azure-web-app",
  AZURE_FUNCTION = "azure-function",
  GKE = "gke",
  CLOUD_RUN = "cloud-run",
  CLOUD_FUNCTIONS = "cloud-functions"
}

/**
 * Pipeline deploy target
 */
export interface PipelineDeployTarget {
  /** Target name */
  name: string;

  /** Target type */
  type: PipelineDeployType;

  /** Target configuration */
  configuration: Record<string, any>;

  /** Target region */
  region?: string;

  /** Target environment */
  environment?: string;
}

/**
 * Pipeline deploy strategies
 */
export enum PipelineDeployStrategy {
  BLUE_GREEN = "blue-green",
  ROLLING = "rolling",
  CANARY = "canary",
  ALL_AT_ONCE = "all-at-once",
  IN_PLACE = "in-place"
}

/**
 * Pipeline deploy rollback configuration
 */
export interface PipelineDeployRollbackConfig {
  /** Auto rollback enabled */
  enabled: boolean;

  /** Rollback triggers */
  triggers?: PipelineRollbackTrigger[];

  /** Rollback timeout */
  timeoutMinutes?: number;

  /** Rollback strategy */
  strategy?: PipelineDeployStrategy;
}

/**
 * Pipeline rollback triggers
 */
export enum PipelineRollbackTrigger {
  DEPLOYMENT_FAILURE = "deployment-failure",
  HEALTH_CHECK_FAILURE = "health-check-failure",
  MANUAL = "manual",
  ALARM = "alarm"
}

/**
 * Pipeline health check configuration
 */
export interface PipelineHealthCheckConfig {
  /** Health check name */
  name: string;

  /** Health check type */
  type: PipelineHealthCheckType;

  /** Health check URL */
  url?: string;

  /** Health check command */
  command?: string;

  /** Health check timeout */
  timeoutSeconds?: number;

  /** Health check interval */
  intervalSeconds?: number;

  /** Health check retries */
  retries?: number;

  /** Success criteria */
  successCriteria?: PipelineHealthCheckCriteria;
}

/**
 * Pipeline health check types
 */
export enum PipelineHealthCheckType {
  HTTP = "http",
  HTTPS = "https",
  TCP = "tcp",
  COMMAND = "command",
  SCRIPT = "script"
}

/**
 * Pipeline health check criteria
 */
export interface PipelineHealthCheckCriteria {
  /** Expected status codes */
  statusCodes?: number[];

  /** Expected response body */
  responseBody?: string;

  /** Expected response time */
  responseTimeMs?: number;
}

/**
 * Pipeline hook configuration
 */
export interface PipelineHookConfig {
  /** Hook name */
  name: string;

  /** Hook type */
  type: PipelineHookType;

  /** Hook command */
  command?: string;

  /** Hook script */
  script?: string;

  /** Hook timeout */
  timeoutMinutes?: number;

  /** Hook environment variables */
  environmentVariables?: Record<string, string>;

  /** Continue on failure */
  continueOnFailure?: boolean;
}

/**
 * Pipeline hook types
 */
export enum PipelineHookType {
  COMMAND = "command",
  SCRIPT = "script",
  LAMBDA = "lambda",
  AZURE_FUNCTION = "azure-function",
  CLOUD_FUNCTION = "cloud-function"
}

/**
 * Pipeline test configuration
 */
export interface PipelineTestConfig {
  /** Test enabled */
  enabled: boolean;

  /** Test stages */
  stages?: PipelineTestStage[];

  /** Test reports */
  reports?: PipelineTestReportConfig[];

  /** Test coverage */
  coverage?: PipelineTestCoverageConfig;

  /** Test parallelization */
  parallelization?: PipelineTestParallelizationConfig;
}

/**
 * Pipeline test stage
 */
export interface PipelineTestStage {
  /** Stage name */
  name: string;

  /** Stage type */
  type: PipelineTestStageType;

  /** Stage commands */
  commands: string[];

  /** Stage environment */
  environment?: Record<string, string>;

  /** Stage timeout */
  timeoutMinutes?: number;

  /** Stage dependencies */
  dependsOn?: string[];
}

/**
 * Pipeline test stage types
 */
export enum PipelineTestStageType {
  UNIT = "unit",
  INTEGRATION = "integration",
  E2E = "e2e",
  PERFORMANCE = "performance",
  SECURITY = "security",
  SMOKE = "smoke"
}

/**
 * Pipeline test coverage configuration
 */
export interface PipelineTestCoverageConfig {
  /** Coverage enabled */
  enabled: boolean;

  /** Coverage threshold */
  threshold?: number;

  /** Coverage format */
  format?: PipelineCodeCoverageReportFormat;

  /** Coverage paths */
  paths?: string[];

  /** Coverage exclusions */
  exclusions?: string[];
}

/**
 * Pipeline test parallelization configuration
 */
export interface PipelineTestParallelizationConfig {
  /** Parallelization enabled */
  enabled: boolean;

  /** Max parallel jobs */
  maxJobs?: number;

  /** Test splitting strategy */
  strategy?: PipelineTestSplittingStrategy;
}

/**
 * Pipeline test splitting strategies
 */
export enum PipelineTestSplittingStrategy {
  BY_FILE = "by-file",
  BY_TIME = "by-time",
  BY_SIZE = "by-size",
  CUSTOM = "custom"
}

/**
 * Pipeline environment configuration
 */
export interface PipelineEnvironmentConfig {
  /** Environment name */
  name: string;

  /** Environment type */
  type: PipelineEnvironmentType;

  /** Environment variables */
  variables?: Record<string, PipelineVariable>;

  /** Environment secrets */
  secrets?: Record<string, string>;

  /** Environment approvals */
  approvals?: PipelineApprovalConfig;

  /** Environment protection rules */
  protectionRules?: PipelineProtectionRule[];

  /** Environment deployment targets */
  deploymentTargets?: PipelineDeployTarget[];
}

/**
 * Pipeline environment types
 */
export enum PipelineEnvironmentType {
  DEVELOPMENT = "development",
  TESTING = "testing",
  STAGING = "staging",
  PRODUCTION = "production",
  PREVIEW = "preview"
}

/**
 * Pipeline variable
 */
export interface PipelineVariable {
  /** Variable value */
  value: string;

  /** Variable type */
  type?: PipelineVariableType;

  /** Variable description */
  description?: string;

  /** Variable is secret */
  isSecret?: boolean;
}

/**
 * Pipeline variable types
 */
export enum PipelineVariableType {
  STRING = "string",
  NUMBER = "number",
  BOOLEAN = "boolean",
  OBJECT = "object",
  ARRAY = "array"
}

/**
 * Pipeline trigger configuration
 */
export interface PipelineTriggerConfig {
  /** Webhook configuration */
  webhook?: PipelineWebhookConfig;

  /** Schedule configuration */
  schedule?: PipelineScheduleConfig;

  /** Manual trigger configuration */
  manual?: PipelineManualTriggerConfig;

  /** Pipeline trigger configuration */
  pipeline?: PipelinePipelineTriggerConfig;
}

/**
 * Pipeline schedule configuration
 */
export interface PipelineScheduleConfig {
  /** Schedule enabled */
  enabled: boolean;

  /** Cron expression */
  cronExpression?: string;

  /** Schedule timezone */
  timezone?: string;

  /** Schedule branches */
  branches?: string[];
}

/**
 * Pipeline manual trigger configuration
 */
export interface PipelineManualTriggerConfig {
  /** Manual trigger enabled */
  enabled: boolean;

  /** Required approvals */
  requiredApprovals?: number;

  /** Allowed users */
  allowedUsers?: string[];

  /** Allowed groups */
  allowedGroups?: string[];
}

/**
 * Pipeline pipeline trigger configuration
 */
export interface PipelinePipelineTriggerConfig {
  /** Source pipeline */
  sourcePipeline: string;

  /** Source branch */
  sourceBranch?: string;

  /** Trigger on success */
  triggerOnSuccess?: boolean;

  /** Trigger on failure */
  triggerOnFailure?: boolean;
}

/**
 * Pipeline artifact configuration
 */
export interface PipelineArtifactConfig {
  /** Artifact store */
  store: PipelineArtifactStore;

  /** Artifact encryption */
  encryption?: PipelineArtifactEncryption;

  /** Artifact retention */
  retention?: PipelineArtifactRetention;

  /** Artifact versioning */
  versioning?: PipelineArtifactVersioning;
}

/**
 * Pipeline artifact store
 */
export interface PipelineArtifactStore {
  /** Store type */
  type: PipelineArtifactStoreType;

  /** Store location */
  location: string;

  /** Store region */
  region?: string;

  /** Store encryption key */
  encryptionKey?: string;
}

/**
 * Pipeline artifact store types
 */
export enum PipelineArtifactStoreType {
  S3 = "s3",
  AZURE_BLOB = "azure-blob",
  GCS = "gcs"
}

/**
 * Pipeline artifact encryption
 */
export interface PipelineArtifactEncryption {
  /** Encryption enabled */
  enabled: boolean;

  /** Encryption type */
  type?: PipelineArtifactEncryptionType;

  /** Encryption key */
  key?: string;
}

/**
 * Pipeline artifact encryption types
 */
export enum PipelineArtifactEncryptionType {
  KMS = "kms",
  SSE_S3 = "sse-s3",
  SSE_KMS = "sse-kms",
  CUSTOMER_MANAGED = "customer-managed"
}

/**
 * Pipeline artifact versioning
 */
export interface PipelineArtifactVersioning {
  /** Versioning enabled */
  enabled: boolean;

  /** Version format */
  format?: PipelineArtifactVersionFormat;

  /** Version prefix */
  prefix?: string;

  /** Version suffix */
  suffix?: string;
}

/**
 * Pipeline artifact version formats
 */
export enum PipelineArtifactVersionFormat {
  SEMANTIC = "semantic",
  TIMESTAMP = "timestamp",
  BUILD_NUMBER = "build-number",
  COMMIT_SHA = "commit-sha",
  CUSTOM = "custom"
}

/**
 * Pipeline security configuration
 */
export interface PipelineSecurityConfig {
  /** IAM configuration */
  iam?: PipelineIamConfig;

  /** Secret management */
  secrets?: PipelineSecretsConfig;

  /** Network security */
  network?: PipelineNetworkSecurityConfig;

  /** Code scanning */
  codeScanning?: PipelineCodeScanningConfig;

  /** Vulnerability scanning */
  vulnerabilityScanning?: PipelineVulnerabilityScanningConfig;

  /** Compliance */
  compliance?: PipelineComplianceConfig;
}

/**
 * Pipeline IAM configuration
 */
export interface PipelineIamConfig {
  /** Service role */
  serviceRole?: string;

  /** Execution role */
  executionRole?: string;

  /** Cross-account roles */
  crossAccountRoles?: string[];

  /** Permissions boundary */
  permissionsBoundary?: string;
}

/**
 * Pipeline secrets configuration
 */
export interface PipelineSecretsConfig {
  /** Secret provider */
  provider: PipelineSecretsProvider;

  /** Secret references */
  secrets?: Record<string, string>;

  /** Secret rotation */
  rotation?: PipelineSecretsRotationConfig;
}

/**
 * Pipeline secrets providers
 */
export enum PipelineSecretsProvider {
  AWS_SECRETS_MANAGER = "aws-secrets-manager",
  AWS_PARAMETER_STORE = "aws-parameter-store",
  AZURE_KEY_VAULT = "azure-key-vault",
  GCP_SECRET_MANAGER = "gcp-secret-manager",
  HASHICORP_VAULT = "hashicorp-vault"
}

/**
 * Pipeline secrets rotation configuration
 */
export interface PipelineSecretsRotationConfig {
  /** Rotation enabled */
  enabled: boolean;

  /** Rotation interval days */
  intervalDays?: number;

  /** Rotation lambda function */
  rotationFunction?: string;
}

/**
 * Pipeline network security configuration
 */
export interface PipelineNetworkSecurityConfig {
  /** VPC configuration */
  vpc?: PipelineVpcConfig;

  /** Security groups */
  securityGroups?: string[];

  /** Subnets */
  subnets?: string[];

  /** Private endpoints */
  privateEndpoints?: boolean;
}

/**
 * Pipeline VPC configuration
 */
export interface PipelineVpcConfig {
  /** VPC ID */
  vpcId: string;

  /** Subnet IDs */
  subnetIds: string[];

  /** Security group IDs */
  securityGroupIds: string[];
}

/**
 * Pipeline code scanning configuration
 */
export interface PipelineCodeScanningConfig {
  /** Code scanning enabled */
  enabled: boolean;

  /** SAST tools */
  sastTools?: PipelineSastTool[];

  /** DAST tools */
  dastTools?: PipelineDastTool[];

  /** License scanning */
  licenseScanning?: PipelineLicenseScanningConfig;
}

/**
 * Pipeline SAST tool
 */
export interface PipelineSastTool {
  /** Tool name */
  name: string;

  /** Tool configuration */
  configuration?: Record<string, any>;

  /** Tool version */
  version?: string;
}

/**
 * Pipeline DAST tool
 */
export interface PipelineDastTool {
  /** Tool name */
  name: string;

  /** Target URL */
  targetUrl: string;

  /** Tool configuration */
  configuration?: Record<string, any>;
}

/**
 * Pipeline license scanning configuration
 */
export interface PipelineLicenseScanningConfig {
  /** License scanning enabled */
  enabled: boolean;

  /** Allowed licenses */
  allowedLicenses?: string[];

  /** Forbidden licenses */
  forbiddenLicenses?: string[];
}

/**
 * Pipeline vulnerability scanning configuration
 */
export interface PipelineVulnerabilityScanningConfig {
  /** Vulnerability scanning enabled */
  enabled: boolean;

  /** Container scanning */
  containerScanning?: PipelineContainerScanningConfig;

  /** Dependency scanning */
  dependencyScanning?: PipelineDependencyScanningConfig;

  /** Infrastructure scanning */
  infrastructureScanning?: PipelineInfrastructureScanningConfig;
}

/**
 * Pipeline container scanning configuration
 */
export interface PipelineContainerScanningConfig {
  /** Container scanning enabled */
  enabled: boolean;

  /** Scanner */
  scanner?: string;

  /** Severity threshold */
  severityThreshold?: PipelineVulnerabilitySeverity;
}

/**
 * Pipeline vulnerability severities
 */
export enum PipelineVulnerabilitySeverity {
  LOW = "low",
  MEDIUM = "medium",
  HIGH = "high",
  CRITICAL = "critical"
}

/**
 * Pipeline dependency scanning configuration
 */
export interface PipelineDependencyScanningConfig {
  /** Dependency scanning enabled */
  enabled: boolean;

  /** Package managers */
  packageManagers?: string[];

  /** Severity threshold */
  severityThreshold?: PipelineVulnerabilitySeverity;
}

/**
 * Pipeline infrastructure scanning configuration
 */
export interface PipelineInfrastructureScanningConfig {
  /** Infrastructure scanning enabled */
  enabled: boolean;

  /** IaC scanners */
  iacScanners?: string[];

  /** Cloud config scanners */
  cloudConfigScanners?: string[];
}

/**
 * Pipeline compliance configuration
 */
export interface PipelineComplianceConfig {
  /** Compliance frameworks */
  frameworks?: PipelineComplianceFramework[];

  /** Compliance checks */
  checks?: PipelineComplianceCheck[];

  /** Compliance reporting */
  reporting?: PipelineComplianceReportingConfig;
}

/**
 * Pipeline compliance frameworks
 */
export enum PipelineComplianceFramework {
  SOC2 = "soc2",
  PCI_DSS = "pci-dss",
  HIPAA = "hipaa",
  GDPR = "gdpr",
  ISO_27001 = "iso-27001"
}

/**
 * Pipeline compliance check
 */
export interface PipelineComplianceCheck {
  /** Check name */
  name: string;

  /** Check type */
  type: PipelineComplianceCheckType;

  /** Check configuration */
  configuration?: Record<string, any>;
}

/**
 * Pipeline compliance check types
 */
export enum PipelineComplianceCheckType {
  POLICY = "policy",
  RULE = "rule",
  CUSTOM = "custom"
}

/**
 * Pipeline compliance reporting configuration
 */
export interface PipelineComplianceReportingConfig {
  /** Reporting enabled */
  enabled: boolean;

  /** Report format */
  format?: PipelineComplianceReportFormat;

  /** Report destination */
  destination?: string;
}

/**
 * Pipeline compliance report formats
 */
export enum PipelineComplianceReportFormat {
  JSON = "json",
  XML = "xml",
  PDF = "pdf",
  HTML = "html"
}

/**
 * Pipeline notification configuration
 */
export interface PipelineNotificationConfig {
  /** Notification channels */
  channels?: PipelineNotificationChannel[];

  /** Notification events */
  events?: PipelineNotificationEvent[];

  /** Notification filters */
  filters?: PipelineNotificationFilter[];
}

/**
 * Pipeline notification channel
 */
export interface PipelineNotificationChannel {
  /** Channel type */
  type: PipelineNotificationChannelType;

  /** Channel configuration */
  configuration: Record<string, any>;

  /** Channel name */
  name?: string;
}

/**
 * Pipeline notification channel types
 */
export enum PipelineNotificationChannelType {
  EMAIL = "email",
  SLACK = "slack",
  TEAMS = "teams",
  WEBHOOK = "webhook",
  SNS = "sns",
  SMS = "sms"
}

/**
 * Pipeline notification events
 */
export enum PipelineNotificationEvent {
  PIPELINE_STARTED = "pipeline-started",
  PIPELINE_SUCCEEDED = "pipeline-succeeded",
  PIPELINE_FAILED = "pipeline-failed",
  STAGE_STARTED = "stage-started",
  STAGE_SUCCEEDED = "stage-succeeded",
  STAGE_FAILED = "stage-failed",
  APPROVAL_NEEDED = "approval-needed"
}

/**
 * Pipeline notification filter
 */
export interface PipelineNotificationFilter {
  /** Filter type */
  type: PipelineNotificationFilterType;

  /** Filter value */
  value: string;

  /** Include or exclude */
  include: boolean;
}

/**
 * Pipeline notification filter types
 */
export enum PipelineNotificationFilterType {
  BRANCH = "branch",
  ENVIRONMENT = "environment",
  USER = "user",
  STATUS = "status"
}

/**
 * Pipeline performance configuration
 */
export interface PipelinePerformanceConfig {
  /** Parallel execution */
  parallelExecution?: PipelineParallelExecutionConfig;

  /** Caching */
  caching?: PipelineCacheConfig;

  /** Resource optimization */
  resourceOptimization?: PipelineResourceOptimizationConfig;
}

/**
 * Pipeline parallel execution configuration
 */
export interface PipelineParallelExecutionConfig {
  /** Parallel execution enabled */
  enabled: boolean;

  /** Max parallel jobs */
  maxParallelJobs?: number;

  /** Job dependencies */
  jobDependencies?: Record<string, string[]>;
}

/**
 * Pipeline resource optimization configuration
 */
export interface PipelineResourceOptimizationConfig {
  /** Auto scaling */
  autoScaling?: boolean;

  /** Resource limits */
  resourceLimits?: PipelineResourceLimits;

  /** Spot instances */
  spotInstances?: boolean;
}

/**
 * Pipeline resource limits
 */
export interface PipelineResourceLimits {
  /** CPU limit */
  cpu?: string;

  /** Memory limit */
  memory?: string;

  /** Storage limit */
  storage?: string;
}

/**
 * Pipeline cost optimization configuration
 */
export interface PipelineCostOptimizationConfig {
  /** Auto shutdown */
  autoShutdown?: boolean;

  /** Spot instances */
  spotInstances?: boolean;

  /** Resource scheduling */
  resourceScheduling?: PipelineResourceSchedulingConfig;

  /** Cost monitoring */
  costMonitoring?: PipelineCostMonitoringConfig;
}

/**
 * Pipeline resource scheduling configuration
 */
export interface PipelineResourceSchedulingConfig {
  /** Scheduling enabled */
  enabled: boolean;

  /** Schedule expression */
  scheduleExpression?: string;

  /** Time zone */
  timeZone?: string;
}

/**
 * Pipeline cost monitoring configuration
 */
export interface PipelineCostMonitoringConfig {
  /** Cost monitoring enabled */
  enabled: boolean;

  /** Budget alerts */
  budgetAlerts?: PipelineBudgetAlert[];

  /** Cost reports */
  costReports?: PipelineCostReportConfig;
}

/**
 * Pipeline budget alert
 */
export interface PipelineBudgetAlert {
  /** Alert name */
  name: string;

  /** Budget amount */
  budgetAmount: number;

  /** Alert threshold */
  threshold: number;

  /** Alert actions */
  actions: string[];
}

/**
 * Pipeline cost report configuration
 */
export interface PipelineCostReportConfig {
  /** Report enabled */
  enabled: boolean;

  /** Report frequency */
  frequency?: PipelineCostReportFrequency;

  /** Report recipients */
  recipients?: string[];
}

/**
 * Pipeline cost report frequencies
 */
export enum PipelineCostReportFrequency {
  DAILY = "daily",
  WEEKLY = "weekly",
  MONTHLY = "monthly"
}

/**
 * Pipeline monitoring configuration
 */
export interface PipelineMonitoringConfig {
  /** Monitoring enabled */
  enabled?: boolean;

  /** Metrics enabled */
  metricsEnabled?: boolean;

  /** Logging enabled */
  loggingEnabled?: boolean;

  /** Tracing enabled */
  tracingEnabled?: boolean;

  /** Alerting configuration */
  alerting?: PipelineAlertingConfig;

  /** Dashboard configuration */
  dashboard?: PipelineDashboardConfig;
}

/**
 * Pipeline alerting configuration
 */
export interface PipelineAlertingConfig {
  /** Alerting enabled */
  enabled: boolean;

  /** Alert rules */
  rules?: PipelineAlertRule[];

  /** Alert channels */
  channels?: PipelineNotificationChannel[];
}

/**
 * Pipeline alert rule
 */
export interface PipelineAlertRule {
  /** Rule name */
  name: string;

  /** Rule condition */
  condition: string;

  /** Rule threshold */
  threshold?: number;

  /** Rule duration */
  duration?: string;

  /** Rule severity */
  severity?: PipelineAlertSeverity;
}

/**
 * Pipeline alert severities
 */
export enum PipelineAlertSeverity {
  INFO = "info",
  WARNING = "warning",
  ERROR = "error",
  CRITICAL = "critical"
}

/**
 * Pipeline dashboard configuration
 */
export interface PipelineDashboardConfig {
  /** Dashboard enabled */
  enabled: boolean;

  /** Dashboard URL */
  url?: string;

  /** Dashboard widgets */
  widgets?: PipelineDashboardWidget[];
}

/**
 * Pipeline dashboard widget
 */
export interface PipelineDashboardWidget {
  /** Widget type */
  type: PipelineDashboardWidgetType;

  /** Widget title */
  title: string;

  /** Widget configuration */
  configuration?: Record<string, any>;
}

/**
 * Pipeline dashboard widget types
 */
export enum PipelineDashboardWidgetType {
  METRICS = "metrics",
  LOGS = "logs",
  TRACES = "traces",
  ALERTS = "alerts",
  PIPELINE_STATUS = "pipeline-status"
}

/**
 * Pipeline integration configuration
 */
export interface PipelineIntegrationConfig {
  /** Issue tracking */
  issueTracking?: PipelineIssueTrackingConfig;

  /** Code quality */
  codeQuality?: PipelineCodeQualityConfig;

  /** Testing tools */
  testingTools?: PipelineTestingToolConfig[];

  /** Deployment tools */
  deploymentTools?: PipelineDeploymentToolConfig[];
}

/**
 * Pipeline issue tracking configuration
 */
export interface PipelineIssueTrackingConfig {
  /** Issue tracking system */
  system: PipelineIssueTrackingSystem;

  /** Configuration */
  configuration: Record<string, any>;
}

/**
 * Pipeline issue tracking systems
 */
export enum PipelineIssueTrackingSystem {
  JIRA = "jira",
  GITHUB_ISSUES = "github-issues",
  AZURE_BOARDS = "azure-boards",
  GITLAB_ISSUES = "gitlab-issues"
}

/**
 * Pipeline code quality configuration
 */
export interface PipelineCodeQualityConfig {
  /** Code quality tool */
  tool: PipelineCodeQualityTool;

  /** Configuration */
  configuration: Record<string, any>;

  /** Quality gates */
  qualityGates?: PipelineQualityGate[];
}

/**
 * Pipeline code quality tools
 */
export enum PipelineCodeQualityTool {
  SONARQUBE = "sonarqube",
  SONARCLOUD = "sonarcloud",
  CODECLIMATE = "codeclimate",
  CODEACY = "codeacy"
}

/**
 * Pipeline quality gate
 */
export interface PipelineQualityGate {
  /** Gate name */
  name: string;

  /** Gate metric */
  metric: string;

  /** Gate threshold */
  threshold: number;

  /** Gate operator */
  operator: PipelineQualityGateOperator;
}

/**
 * Pipeline quality gate operators
 */
export enum PipelineQualityGateOperator {
  GREATER_THAN = "gt",
  LESS_THAN = "lt",
  EQUALS = "eq",
  NOT_EQUALS = "ne"
}

/**
 * Pipeline testing tool configuration
 */
export interface PipelineTestingToolConfig {
  /** Tool name */
  name: string;

  /** Tool type */
  type: PipelineTestingToolType;

  /** Tool configuration */
  configuration: Record<string, any>;
}

/**
 * Pipeline testing tool types
 */
export enum PipelineTestingToolType {
  UNIT_TEST = "unit-test",
  INTEGRATION_TEST = "integration-test",
  E2E_TEST = "e2e-test",
  PERFORMANCE_TEST = "performance-test",
  SECURITY_TEST = "security-test"
}

/**
 * Pipeline deployment tool configuration
 */
export interface PipelineDeploymentToolConfig {
  /** Tool name */
  name: string;

  /** Tool type */
  type: PipelineDeploymentToolType;

  /** Tool configuration */
  configuration: Record<string, any>;
}

/**
 * Pipeline deployment tool types
 */
export enum PipelineDeploymentToolType {
  TERRAFORM = "terraform",
  ANSIBLE = "ansible",
  HELM = "helm",
  KUBECTL = "kubectl",
  DOCKER = "docker"
}

/**
 * Pipeline approval configuration
 */
export interface PipelineApprovalConfig {
  /** Approval required */
  required: boolean;

  /** Approval type */
  type?: PipelineApprovalType;

  /** Required approvers */
  requiredApprovers?: number;

  /** Approvers */
  approvers?: PipelineApprover[];

  /** Approval timeout */
  timeoutMinutes?: number;

  /** Auto approval conditions */
  autoApprovalConditions?: PipelineAutoApprovalCondition[];
}

/**
 * Pipeline approval types
 */
export enum PipelineApprovalType {
  MANUAL = "manual",
  AUTOMATIC = "automatic",
  CONDITIONAL = "conditional"
}

/**
 * Pipeline approver
 */
export interface PipelineApprover {
  /** Approver type */
  type: PipelineApproverType;

  /** Approver identifier */
  identifier: string;

  /** Approver name */
  name?: string;
}

/**
 * Pipeline approver types
 */
export enum PipelineApproverType {
  USER = "user",
  GROUP = "group",
  ROLE = "role",
  SERVICE_ACCOUNT = "service-account"
}

/**
 * Pipeline auto approval condition
 */
export interface PipelineAutoApprovalCondition {
  /** Condition type */
  type: PipelineAutoApprovalConditionType;

  /** Condition value */
  value: string;

  /** Condition operator */
  operator?: PipelineConditionOperator;
}

/**
 * Pipeline auto approval condition types
 */
export enum PipelineAutoApprovalConditionType {
  BRANCH = "branch",
  AUTHOR = "author",
  FILE_CHANGED = "file-changed",
  TEST_RESULT = "test-result"
}

/**
 * Pipeline condition operators
 */
export enum PipelineConditionOperator {
  EQUALS = "equals",
  NOT_EQUALS = "not-equals",
  CONTAINS = "contains",
  NOT_CONTAINS = "not-contains",
  STARTS_WITH = "starts-with",
  ENDS_WITH = "ends-with"
}

/**
 * Pipeline rollback configuration
 */
export interface PipelineRollbackConfig {
  /** Rollback enabled */
  enabled: boolean;

  /** Rollback strategy */
  strategy?: PipelineRollbackStrategy;

  /** Rollback triggers */
  triggers?: PipelineRollbackTrigger[];

  /** Rollback timeout */
  timeoutMinutes?: number;

  /** Rollback approval */
  approval?: PipelineApprovalConfig;
}

/**
 * Pipeline rollback strategies
 */
export enum PipelineRollbackStrategy {
  PREVIOUS_VERSION = "previous-version",
  SPECIFIC_VERSION = "specific-version",
  BLUE_GREEN = "blue-green",
  CANARY = "canary"
}

/**
 * Pipeline protection rule
 */
export interface PipelineProtectionRule {
  /** Rule type */
  type: PipelineProtectionRuleType;

  /** Rule configuration */
  configuration: Record<string, any>;

  /** Rule enabled */
  enabled?: boolean;
}

/**
 * Pipeline protection rule types
 */
export enum PipelineProtectionRuleType {
  REQUIRED_REVIEWS = "required-reviews",
  REQUIRED_STATUS_CHECKS = "required-status-checks",
  RESTRICT_PUSHES = "restrict-pushes",
  REQUIRED_DEPLOYMENTS = "required-deployments"
}

/**
 * Pipeline output information
 */
export interface PipelineOutput {
  /** Pipeline ID */
  pipelineId: string;

  /** Pipeline name */
  pipelineName: string;

  /** Pipeline type */
  pipelineType: string;

  /** Region */
  region: string;

  /** Pipeline URL */
  pipelineUrl?: string;

  /** Pipeline ARN */
  arn: string;

  /** Creation time */
  creationTime: string;

  /** Status */
  status: string;

  /** Build project ARN */
  buildProjectArn?: string;

  /** Deploy application name */
  deployApplicationName?: string;

  /** Artifact store location */
  artifactStoreLocation?: string;

  /** Service endpoints */
  serviceEndpoints?: Record<string, string>;

  /** Metrics */
  metrics?: PipelineMetrics;
}

/**
 * Pipeline metrics
 */
export interface PipelineMetrics {
  /** Total builds */
  totalBuilds?: number;

  /** Successful builds */
  successfulBuilds?: number;

  /** Failed builds */
  failedBuilds?: number;

  /** Average build time */
  averageBuildTime?: number;

  /** Success rate */
  successRate?: number;

  /** Last build time */
  lastBuildTime?: string;

  /** Build frequency */
  buildFrequency?: number;

  /** Cost per build */
  costPerBuild?: number;
}

/**
 * Default pipeline configuration
 */
export const DEFAULT_PIPELINE_CONFIG: Partial<PipelineConfig> = {
  pipelineType: PipelineServiceType.CI_CD_PIPELINE,
  build: {
    environment: {
      type: PipelineBuildEnvironmentType.LINUX_CONTAINER,
      os: PipelineBuildOS.UBUNTU,
      runtime: PipelineBuildRuntime.NODEJS,
      runtimeVersion: "18"
    },
    computeType: PipelineComputeType.BUILD_GENERAL1_SMALL,
    timeoutMinutes: 60,
    privilegedMode: false
  },
  triggers: {
    webhook: {
      enabled: true,
      events: [PipelineWebhookEvent.PUSH, PipelineWebhookEvent.PULL_REQUEST]
    }
  },
  monitoring: {
    enabled: true,
    metricsEnabled: true,
    loggingEnabled: true
  },
  costOptimization: {
    autoShutdown: true,
    spotInstances: false
  }
};
