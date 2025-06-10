/**
 * Multi-Cloud CDK Library - Analytics Configuration
 * 
 * This file defines the configuration interfaces and types
 * for analytics services across cloud providers:
 * - AWS: Redshift, Athena, EMR, Kinesis, QuickSight
 * - Azure: Synapse Analytics, Data Factory, HDInsight, Stream Analytics, Power BI
 * - GCP: BigQuery, Dataflow, Dataproc, Pub/Sub, Looker
 */

import { BaseResourceConfig } from "../core/types";

/**
 * Configuration for Analytics Services
 */
export interface AnalyticsConfig extends BaseResourceConfig {
  /** Analytics service type */
  analyticsType: AnalyticsServiceType;
  
  /** Analytics service name */
  serviceName: string;
  
  /** Description of the analytics service */
  description?: string;
  
  /** Data warehouse configuration */
  dataWarehouse?: DataWarehouseConfig;
  
  /** Data processing configuration */
  dataProcessing?: DataProcessingConfig;
  
  /** Streaming analytics configuration */
  streaming?: StreamingAnalyticsConfig;
  
  /** Business intelligence configuration */
  businessIntelligence?: BusinessIntelligenceConfig;
  
  /** Data lake configuration */
  dataLake?: DataLakeConfig;
  
  /** ETL/ELT configuration */
  etl?: EtlConfig;
  
  /** Machine learning configuration */
  machineLearning?: MachineLearningConfig;
  
  /** Security and access control */
  security?: AnalyticsSecurityConfig;
  
  /** Performance and scaling configuration */
  performance?: AnalyticsPerformanceConfig;
  
  /** Cost optimization configuration */
  costOptimization?: AnalyticsCostOptimizationConfig;
  
  /** Monitoring and logging configuration */
  monitoring?: AnalyticsMonitoringConfig;
  
  /** Data governance configuration */
  dataGovernance?: DataGovernanceConfig;
  
  /** Integration configuration */
  integrations?: AnalyticsIntegrationConfig;
  
  /** Backup and disaster recovery */
  backup?: AnalyticsBackupConfig;
  
  /** Network configuration */
  networking?: AnalyticsNetworkingConfig;
  
  /** Metadata configuration */
  metadata?: Record<string, string>;
}

/**
 * Analytics service types
 */
export enum AnalyticsServiceType {
  // Data Warehouse
  DATA_WAREHOUSE = "data-warehouse",
  REDSHIFT = "redshift",
  SYNAPSE_ANALYTICS = "synapse-analytics",
  BIGQUERY = "bigquery",
  
  // Data Processing
  DATA_PROCESSING = "data-processing",
  EMR = "emr",
  HDINSIGHT = "hdinsight",
  DATAPROC = "dataproc",
  
  // Streaming Analytics
  STREAMING_ANALYTICS = "streaming-analytics",
  KINESIS = "kinesis",
  STREAM_ANALYTICS = "stream-analytics",
  DATAFLOW = "dataflow",
  
  // Business Intelligence
  BUSINESS_INTELLIGENCE = "business-intelligence",
  QUICKSIGHT = "quicksight",
  POWER_BI = "power-bi",
  LOOKER = "looker",
  
  // Data Lake
  DATA_LAKE = "data-lake",
  LAKE_FORMATION = "lake-formation",
  DATA_LAKE_ANALYTICS = "data-lake-analytics",
  DATA_LAKE_STORE = "data-lake-store",
  
  // ETL/ELT
  ETL = "etl",
  GLUE = "glue",
  DATA_FACTORY = "data-factory",
  DATAPREP = "dataprep",
  
  // Query Engine
  QUERY_ENGINE = "query-engine",
  ATHENA = "athena",
  SYNAPSE_SQL = "synapse-sql",
  BIGQUERY_SQL = "bigquery-sql"
}

/**
 * Data warehouse configuration
 */
export interface DataWarehouseConfig {
  /** Cluster configuration */
  cluster?: DataWarehouseClusterConfig;

  /** Node configuration */
  nodeType?: string;

  /** Number of nodes */
  numberOfNodes?: number;
  
  /** Database configuration */
  database?: DataWarehouseDatabaseConfig;
  
  /** Storage configuration */
  storage?: DataWarehouseStorageConfig;
  
  /** Compute configuration */
  compute?: DataWarehouseComputeConfig;
  
  /** Scaling configuration */
  scaling?: DataWarehouseScalingConfig;
  
  /** Maintenance configuration */
  maintenance?: DataWarehouseMaintenanceConfig;
  
  /** Snapshot configuration */
  snapshots?: DataWarehouseSnapshotConfig;
}

/**
 * Data warehouse cluster configuration
 */
export interface DataWarehouseClusterConfig {
  /** Cluster identifier */
  clusterIdentifier: string;
  
  /** Cluster type */
  clusterType: DataWarehouseClusterType;
  
  /** Cluster version */
  version?: string;
  
  /** Cluster parameter group */
  parameterGroup?: string;
  
  /** Cluster subnet group */
  subnetGroup?: string;
  
  /** VPC security groups */
  vpcSecurityGroups?: string[];
  
  /** Publicly accessible */
  publiclyAccessible?: boolean;
  
  /** Availability zone */
  availabilityZone?: string;
  
  /** Preferred maintenance window */
  preferredMaintenanceWindow?: string;
  
  /** Automated snapshot retention period */
  automatedSnapshotRetentionPeriod?: number;
  
  /** Manual snapshot retention period */
  manualSnapshotRetentionPeriod?: number;
  
  /** Port */
  port?: number;
  
  /** Enhanced VPC routing */
  enhancedVpcRouting?: boolean;
}

/**
 * Data warehouse cluster types
 */
export enum DataWarehouseClusterType {
  SINGLE_NODE = "single-node",
  MULTI_NODE = "multi-node"
}

/**
 * Data warehouse database configuration
 */
export interface DataWarehouseDatabaseConfig {
  /** Database name */
  databaseName: string;
  
  /** Master username */
  masterUsername: string;
  
  /** Master password */
  masterPassword?: string;
  
  /** Character set */
  characterSet?: string;
  
  /** Collation */
  collation?: string;
  
  /** Initial database size */
  initialSize?: number;
  
  /** Max database size */
  maxSize?: number;
  
  /** Service objective */
  serviceObjective?: string;
  
  /** Edition */
  edition?: string;
}

/**
 * Data warehouse storage configuration
 */
export interface DataWarehouseStorageConfig {
  /** Storage type */
  storageType: DataWarehouseStorageType;
  
  /** Storage size in GB */
  storageSizeGb?: number;
  
  /** Storage encrypted */
  encrypted?: boolean;
  
  /** KMS key ID */
  kmsKeyId?: string;
  
  /** Compression */
  compression?: DataWarehouseCompressionType;
  
  /** Distribution style */
  distributionStyle?: DataWarehouseDistributionStyle;
  
  /** Sort keys */
  sortKeys?: string[];
}

/**
 * Data warehouse storage types
 */
export enum DataWarehouseStorageType {
  STANDARD = "standard",
  SSD = "ssd",
  PREMIUM = "premium",
  COLUMNAR = "columnar"
}

/**
 * Data warehouse compression types
 */
export enum DataWarehouseCompressionType {
  NONE = "none",
  GZIP = "gzip",
  LZO = "lzo",
  SNAPPY = "snappy",
  ZSTD = "zstd"
}

/**
 * Data warehouse distribution styles
 */
export enum DataWarehouseDistributionStyle {
  EVEN = "even",
  KEY = "key",
  ALL = "all",
  AUTO = "auto"
}

/**
 * Data warehouse compute configuration
 */
export interface DataWarehouseComputeConfig {
  /** Compute units */
  computeUnits?: number;
  
  /** Max compute units */
  maxComputeUnits?: number;
  
  /** Min compute units */
  minComputeUnits?: number;
  
  /** Auto pause */
  autoPause?: boolean;
  
  /** Auto pause delay */
  autoPauseDelay?: number;
  
  /** Auto resume */
  autoResume?: boolean;
  
  /** Concurrency scaling */
  concurrencyScaling?: boolean;
  
  /** Max concurrency scaling clusters */
  maxConcurrencyScalingClusters?: number;
}

/**
 * Data warehouse scaling configuration
 */
export interface DataWarehouseScalingConfig {
  /** Auto scaling enabled */
  autoScalingEnabled?: boolean;
  
  /** Min capacity */
  minCapacity?: number;
  
  /** Max capacity */
  maxCapacity?: number;
  
  /** Target utilization */
  targetUtilization?: number;
  
  /** Scale out cooldown */
  scaleOutCooldown?: number;
  
  /** Scale in cooldown */
  scaleInCooldown?: number;
  
  /** Scaling policy */
  scalingPolicy?: DataWarehouseScalingPolicy;
}

/**
 * Data warehouse scaling policies
 */
export enum DataWarehouseScalingPolicy {
  TARGET_TRACKING = "target-tracking",
  STEP_SCALING = "step-scaling",
  SIMPLE_SCALING = "simple-scaling"
}

/**
 * Data warehouse maintenance configuration
 */
export interface DataWarehouseMaintenanceConfig {
  /** Maintenance window */
  maintenanceWindow?: string;
  
  /** Allow version upgrade */
  allowVersionUpgrade?: boolean;
  
  /** Auto minor version upgrade */
  autoMinorVersionUpgrade?: boolean;
  
  /** Backup retention period */
  backupRetentionPeriod?: number;
  
  /** Backup window */
  backupWindow?: string;
  
  /** Delete automated backups */
  deleteAutomatedBackups?: boolean;
}

/**
 * Data warehouse snapshot configuration
 */
export interface DataWarehouseSnapshotConfig {
  /** Snapshot identifier prefix */
  snapshotIdentifierPrefix?: string;
  
  /** Snapshot retention period */
  retentionPeriod?: number;
  
  /** Snapshot schedule */
  schedule?: string;
  
  /** Copy tags to snapshot */
  copyTagsToSnapshot?: boolean;
  
  /** Final snapshot identifier */
  finalSnapshotIdentifier?: string;
  
  /** Skip final snapshot */
  skipFinalSnapshot?: boolean;
}

/**
 * Data processing configuration
 */
export interface DataProcessingConfig {
  /** Cluster configuration */
  cluster?: DataProcessingClusterConfig;
  
  /** Job configuration */
  jobs?: DataProcessingJobConfig[];
  
  /** Notebook configuration */
  notebooks?: DataProcessingNotebookConfig;
  
  /** Spark configuration */
  spark?: SparkConfig;
  
  /** Hadoop configuration */
  hadoop?: HadoopConfig;
  
  /** Applications */
  applications?: DataProcessingApplication[];
  
  /** Bootstrap actions */
  bootstrapActions?: DataProcessingBootstrapAction[];
  
  /** Steps */
  steps?: DataProcessingStep[];
}

/**
 * Data processing cluster configuration
 */
export interface DataProcessingClusterConfig {
  /** Cluster name */
  clusterName: string;
  
  /** Release label */
  releaseLabel?: string;
  
  /** Service role */
  serviceRole?: string;
  
  /** Job flow role */
  jobFlowRole?: string;
  
  /** Auto scaling role */
  autoScalingRole?: string;
  
  /** Scale down behavior */
  scaleDownBehavior?: DataProcessingScaleDownBehavior;
  
  /** Custom AMI ID */
  customAmiId?: string;
  
  /** EBS root volume size */
  ebsRootVolumeSize?: number;
  
  /** Repo upgrade on boot */
  repoUpgradeOnBoot?: DataProcessingRepoUpgrade;
  
  /** Additional info */
  additionalInfo?: string;
  
  /** Log URI */
  logUri?: string;
  
  /** Termination protected */
  terminationProtected?: boolean;
  
  /** Keep job flow alive when no steps */
  keepJobFlowAliveWhenNoSteps?: boolean;
  
  /** Visible to all users */
  visibleToAllUsers?: boolean;
}

/**
 * Data processing scale down behaviors
 */
export enum DataProcessingScaleDownBehavior {
  TERMINATE_AT_INSTANCE_HOUR = "TERMINATE_AT_INSTANCE_HOUR",
  TERMINATE_AT_TASK_COMPLETION = "TERMINATE_AT_TASK_COMPLETION"
}

/**
 * Data processing repo upgrade options
 */
export enum DataProcessingRepoUpgrade {
  SECURITY = "SECURITY",
  NONE = "NONE"
}

/**
 * Data processing job configuration
 */
export interface DataProcessingJobConfig {
  /** Job name */
  jobName: string;
  
  /** Job type */
  jobType: DataProcessingJobType;
  
  /** Job definition */
  jobDefinition?: string;
  
  /** Job parameters */
  parameters?: Record<string, any>;
  
  /** Job timeout */
  timeout?: number;
  
  /** Max retries */
  maxRetries?: number;
  
  /** Job queue */
  jobQueue?: string;
  
  /** Job role ARN */
  jobRoleArn?: string;
  
  /** Container overrides */
  containerOverrides?: Record<string, any>;
  
  /** Depends on */
  dependsOn?: DataProcessingJobDependency[];
}

/**
 * Data processing job types
 */
export enum DataProcessingJobType {
  SPARK = "spark",
  HIVE = "hive",
  PIG = "pig",
  STREAMING = "streaming",
  CUSTOM_JAR = "custom-jar",
  PYTHON = "python",
  SCALA = "scala",
  R = "r"
}

/**
 * Data processing job dependency
 */
export interface DataProcessingJobDependency {
  /** Job ID */
  jobId: string;
  
  /** Dependency type */
  type?: DataProcessingJobDependencyType;
}

/**
 * Data processing job dependency types
 */
export enum DataProcessingJobDependencyType {
  N_TO_N = "N_TO_N",
  SEQUENTIAL = "SEQUENTIAL"
}

/**
 * Data processing notebook configuration
 */
export interface DataProcessingNotebookConfig {
  /** Notebook name */
  notebookName?: string;
  
  /** Notebook instance type */
  instanceType?: string;
  
  /** Notebook role ARN */
  roleArn?: string;
  
  /** Notebook lifecycle config */
  lifecycleConfigName?: string;
  
  /** Default code repository */
  defaultCodeRepository?: string;
  
  /** Additional code repositories */
  additionalCodeRepositories?: string[];
  
  /** Volume size in GB */
  volumeSizeInGb?: number;
  
  /** Direct internet access */
  directInternetAccess?: boolean;
  
  /** Root access */
  rootAccess?: boolean;
}

/**
 * Spark configuration
 */
export interface SparkConfig {
  /** Spark version */
  version?: string;
  
  /** Spark configuration properties */
  properties?: Record<string, string>;
  
  /** Spark submit parameters */
  submitParameters?: string[];
  
  /** Driver memory */
  driverMemory?: string;
  
  /** Driver cores */
  driverCores?: number;
  
  /** Executor memory */
  executorMemory?: string;
  
  /** Executor cores */
  executorCores?: number;
  
  /** Number of executors */
  numExecutors?: number;
  
  /** Dynamic allocation */
  dynamicAllocation?: SparkDynamicAllocationConfig;
}

/**
 * Spark dynamic allocation configuration
 */
export interface SparkDynamicAllocationConfig {
  /** Enabled */
  enabled?: boolean;
  
  /** Min executors */
  minExecutors?: number;
  
  /** Max executors */
  maxExecutors?: number;
  
  /** Initial executors */
  initialExecutors?: number;
  
  /** Target executors */
  targetExecutors?: number;
}

/**
 * Hadoop configuration
 */
export interface HadoopConfig {
  /** Hadoop version */
  version?: string;
  
  /** Hadoop configuration properties */
  properties?: Record<string, string>;
  
  /** HDFS configuration */
  hdfs?: HdfsConfig;
  
  /** YARN configuration */
  yarn?: YarnConfig;
  
  /** MapReduce configuration */
  mapReduce?: MapReduceConfig;
}

/**
 * HDFS configuration
 */
export interface HdfsConfig {
  /** Replication factor */
  replicationFactor?: number;
  
  /** Block size */
  blockSize?: number;
  
  /** Name node heap size */
  nameNodeHeapSize?: string;
  
  /** Data node heap size */
  dataNodeHeapSize?: string;
}

/**
 * YARN configuration
 */
export interface YarnConfig {
  /** Resource manager heap size */
  resourceManagerHeapSize?: string;
  
  /** Node manager heap size */
  nodeManagerHeapSize?: string;
  
  /** Container memory */
  containerMemory?: string;
  
  /** Container cores */
  containerCores?: number;
}

/**
 * MapReduce configuration
 */
export interface MapReduceConfig {
  /** Map memory */
  mapMemory?: string;
  
  /** Reduce memory */
  reduceMemory?: string;
  
  /** Map java opts */
  mapJavaOpts?: string;
  
  /** Reduce java opts */
  reduceJavaOpts?: string;
}

/**
 * Data processing application
 */
export interface DataProcessingApplication {
  /** Application name */
  name: string;
  
  /** Application version */
  version?: string;
  
  /** Application arguments */
  args?: string[];
  
  /** Additional info */
  additionalInfo?: Record<string, string>;
}

/**
 * Data processing bootstrap action
 */
export interface DataProcessingBootstrapAction {
  /** Action name */
  name: string;
  
  /** Script bootstrap action */
  scriptBootstrapAction?: DataProcessingScriptBootstrapAction;
}

/**
 * Data processing script bootstrap action
 */
export interface DataProcessingScriptBootstrapAction {
  /** Path */
  path: string;
  
  /** Args */
  args?: string[];
}

/**
 * Data processing step
 */
export interface DataProcessingStep {
  /** Step name */
  name: string;
  
  /** Action on failure */
  actionOnFailure?: DataProcessingStepActionOnFailure;
  
  /** Hadoop JAR step */
  hadoopJarStep?: DataProcessingHadoopJarStep;
}

/**
 * Data processing step action on failure
 */
export enum DataProcessingStepActionOnFailure {
  TERMINATE_JOB_FLOW = "TERMINATE_JOB_FLOW",
  TERMINATE_CLUSTER = "TERMINATE_CLUSTER",
  CANCEL_AND_WAIT = "CANCEL_AND_WAIT",
  CONTINUE = "CONTINUE"
}

/**
 * Data processing Hadoop JAR step
 */
export interface DataProcessingHadoopJarStep {
  /** JAR */
  jar: string;
  
  /** Main class */
  mainClass?: string;
  
  /** Args */
  args?: string[];
  
  /** Properties */
  properties?: Record<string, string>;
}

/**
 * Streaming analytics configuration
 */
export interface StreamingAnalyticsConfig {
  /** Stream configuration */
  streams?: StreamConfig[];

  /** Processing configuration */
  processing?: StreamProcessingConfig;

  /** Output configuration */
  outputs?: StreamOutputConfig[];

  /** Windowing configuration */
  windowing?: StreamWindowingConfig;

  /** State management */
  stateManagement?: StreamStateManagementConfig;

  /** Error handling */
  errorHandling?: StreamErrorHandlingConfig;
}

/**
 * Stream configuration
 */
export interface StreamConfig {
  /** Stream name */
  streamName: string;

  /** Stream type */
  streamType: StreamType;

  /** Shard count */
  shardCount?: number;

  /** Retention period */
  retentionPeriod?: number;

  /** Shard level metrics */
  shardLevelMetrics?: string[];

  /** Encryption */
  encryption?: StreamEncryptionConfig;

  /** Tags */
  tags?: Record<string, string>;
}

/**
 * Stream types
 */
export enum StreamType {
  KINESIS_STREAM = "kinesis-stream",
  KINESIS_FIREHOSE = "kinesis-firehose",
  EVENT_HUB = "event-hub",
  PUBSUB_TOPIC = "pubsub-topic"
}

/**
 * Stream encryption configuration
 */
export interface StreamEncryptionConfig {
  /** Encryption type */
  encryptionType: StreamEncryptionType;

  /** Key ID */
  keyId?: string;
}

/**
 * Stream encryption types
 */
export enum StreamEncryptionType {
  NONE = "NONE",
  KMS = "KMS"
}

/**
 * Stream processing configuration
 */
export interface StreamProcessingConfig {
  /** Application name */
  applicationName: string;

  /** Runtime environment */
  runtimeEnvironment: StreamRuntimeEnvironment;

  /** Application code */
  applicationCode?: StreamApplicationCode;

  /** Application configuration */
  applicationConfiguration?: StreamApplicationConfiguration;

  /** Checkpointing */
  checkpointing?: StreamCheckpointingConfig;

  /** Parallelism */
  parallelism?: StreamParallelismConfig;
}

/**
 * Stream runtime environments
 */
export enum StreamRuntimeEnvironment {
  SQL_1_0 = "SQL-1_0",
  FLINK_1_13 = "FLINK-1_13",
  FLINK_1_15 = "FLINK-1_15",
  SPARK_STREAMING = "SPARK_STREAMING"
}

/**
 * Stream application code
 */
export interface StreamApplicationCode {
  /** Code content type */
  codeContentType: StreamCodeContentType;

  /** Code content */
  codeContent?: StreamCodeContent;
}

/**
 * Stream code content types
 */
export enum StreamCodeContentType {
  PLAINTEXT = "PLAINTEXT",
  ZIPFILE = "ZIPFILE"
}

/**
 * Stream code content
 */
export interface StreamCodeContent {
  /** Text content */
  textContent?: string;

  /** ZIP file content */
  zipFileContent?: Buffer;

  /** S3 content location */
  s3ContentLocation?: StreamS3ContentLocation;
}

/**
 * Stream S3 content location
 */
export interface StreamS3ContentLocation {
  /** Bucket ARN */
  bucketArn: string;

  /** File key */
  fileKey: string;

  /** Object version */
  objectVersion?: string;
}

/**
 * Stream application configuration
 */
export interface StreamApplicationConfiguration {
  /** Application code configuration */
  applicationCodeConfiguration?: StreamApplicationCodeConfiguration;

  /** Environment properties */
  environmentProperties?: StreamEnvironmentProperties;

  /** Flink application configuration */
  flinkApplicationConfiguration?: StreamFlinkApplicationConfiguration;

  /** SQL application configuration */
  sqlApplicationConfiguration?: StreamSqlApplicationConfiguration;

  /** VPC configuration */
  vpcConfiguration?: StreamVpcConfiguration;
}

/**
 * Stream application code configuration
 */
export interface StreamApplicationCodeConfiguration {
  /** Code content type */
  codeContentType: StreamCodeContentType;

  /** Code content */
  codeContent?: StreamCodeContent;
}

/**
 * Stream environment properties
 */
export interface StreamEnvironmentProperties {
  /** Property groups */
  propertyGroups?: StreamPropertyGroup[];
}

/**
 * Stream property group
 */
export interface StreamPropertyGroup {
  /** Property group ID */
  propertyGroupId: string;

  /** Property map */
  propertyMap: Record<string, string>;
}

/**
 * Stream Flink application configuration
 */
export interface StreamFlinkApplicationConfiguration {
  /** Checkpoint configuration */
  checkpointConfiguration?: StreamCheckpointConfiguration;

  /** Monitoring configuration */
  monitoringConfiguration?: StreamMonitoringConfiguration;

  /** Parallelism configuration */
  parallelismConfiguration?: StreamParallelismConfiguration;
}

/**
 * Stream checkpoint configuration
 */
export interface StreamCheckpointConfiguration {
  /** Configuration type */
  configurationType: StreamConfigurationType;

  /** Checkpointing enabled */
  checkpointingEnabled?: boolean;

  /** Checkpoint interval */
  checkpointInterval?: number;

  /** Min pause between checkpoints */
  minPauseBetweenCheckpoints?: number;
}

/**
 * Stream configuration types
 */
export enum StreamConfigurationType {
  DEFAULT = "DEFAULT",
  CUSTOM = "CUSTOM"
}

/**
 * Stream monitoring configuration
 */
export interface StreamMonitoringConfiguration {
  /** Configuration type */
  configurationType: StreamConfigurationType;

  /** Log level */
  logLevel?: StreamLogLevel;

  /** Metrics level */
  metricsLevel?: StreamMetricsLevel;
}

/**
 * Stream log levels
 */
export enum StreamLogLevel {
  INFO = "INFO",
  WARN = "WARN",
  ERROR = "ERROR",
  DEBUG = "DEBUG"
}

/**
 * Stream metrics levels
 */
export enum StreamMetricsLevel {
  APPLICATION = "APPLICATION",
  TASK = "TASK",
  OPERATOR = "OPERATOR",
  PARALLELISM = "PARALLELISM"
}

/**
 * Stream parallelism configuration
 */
export interface StreamParallelismConfiguration {
  /** Configuration type */
  configurationType: StreamConfigurationType;

  /** Parallelism */
  parallelism?: number;

  /** Parallelism per KPU */
  parallelismPerKpu?: number;

  /** Auto scaling enabled */
  autoScalingEnabled?: boolean;
}

/**
 * Stream SQL application configuration
 */
export interface StreamSqlApplicationConfiguration {
  /** Inputs */
  inputs?: StreamInput[];

  /** Outputs */
  outputs?: StreamOutput[];

  /** Reference data sources */
  referenceDataSources?: StreamReferenceDataSource[];
}

/**
 * Stream input
 */
export interface StreamInput {
  /** Name prefix */
  namePrefix: string;

  /** Input processing configuration */
  inputProcessingConfiguration?: StreamInputProcessingConfiguration;

  /** Kinesis streams input */
  kinesisStreamsInput?: StreamKinesisStreamsInput;

  /** Kinesis Firehose input */
  kinesisFirehoseInput?: StreamKinesisFirehoseInput;

  /** Input schema */
  inputSchema?: StreamInputSchema;
}

/**
 * Stream input processing configuration
 */
export interface StreamInputProcessingConfiguration {
  /** Input lambda processor */
  inputLambdaProcessor?: StreamInputLambdaProcessor;
}

/**
 * Stream input lambda processor
 */
export interface StreamInputLambdaProcessor {
  /** Resource ARN */
  resourceArn: string;
}

/**
 * Stream Kinesis streams input
 */
export interface StreamKinesisStreamsInput {
  /** Resource ARN */
  resourceArn: string;
}

/**
 * Stream Kinesis Firehose input
 */
export interface StreamKinesisFirehoseInput {
  /** Resource ARN */
  resourceArn: string;
}

/**
 * Stream input schema
 */
export interface StreamInputSchema {
  /** Record columns */
  recordColumns: StreamRecordColumn[];

  /** Record format */
  recordFormat: StreamRecordFormat;

  /** Record encoding */
  recordEncoding?: string;
}

/**
 * Stream record column
 */
export interface StreamRecordColumn {
  /** Name */
  name: string;

  /** SQL type */
  sqlType: string;

  /** Mapping */
  mapping?: string;
}

/**
 * Stream record format
 */
export interface StreamRecordFormat {
  /** Record format type */
  recordFormatType: StreamRecordFormatType;

  /** Mapping parameters */
  mappingParameters?: StreamMappingParameters;
}

/**
 * Stream record format types
 */
export enum StreamRecordFormatType {
  JSON = "JSON",
  CSV = "CSV"
}

/**
 * Stream mapping parameters
 */
export interface StreamMappingParameters {
  /** JSON mapping parameters */
  jsonMappingParameters?: StreamJsonMappingParameters;

  /** CSV mapping parameters */
  csvMappingParameters?: StreamCsvMappingParameters;
}

/**
 * Stream JSON mapping parameters
 */
export interface StreamJsonMappingParameters {
  /** Record row path */
  recordRowPath: string;
}

/**
 * Stream CSV mapping parameters
 */
export interface StreamCsvMappingParameters {
  /** Record row delimiter */
  recordRowDelimiter: string;

  /** Record column delimiter */
  recordColumnDelimiter: string;
}

/**
 * Business intelligence configuration
 */
export interface BusinessIntelligenceConfig {
  /** Dashboard configuration */
  dashboards?: DashboardConfig[];

  /** Report configuration */
  reports?: ReportConfig[];

  /** Dataset configuration */
  datasets?: DatasetConfig[];

  /** Data source configuration */
  dataSources?: DataSourceConfig[];

  /** User management */
  userManagement?: BiUserManagementConfig;

  /** Embedding configuration */
  embedding?: BiEmbeddingConfig;

  /** Theming configuration */
  theming?: BiThemingConfig;
}

/**
 * Dashboard configuration
 */
export interface DashboardConfig {
  /** Dashboard name */
  dashboardName: string;

  /** Dashboard description */
  description?: string;

  /** Dashboard definition */
  definition?: DashboardDefinition;

  /** Permissions */
  permissions?: DashboardPermission[];

  /** Tags */
  tags?: Record<string, string>;
}

/**
 * Dashboard definition
 */
export interface DashboardDefinition {
  /** Data sets */
  dataSets?: DashboardDataSet[];

  /** Sheets */
  sheets?: DashboardSheet[];

  /** Calculated fields */
  calculatedFields?: DashboardCalculatedField[];

  /** Parameter declarations */
  parameterDeclarations?: DashboardParameterDeclaration[];

  /** Filter groups */
  filterGroups?: DashboardFilterGroup[];

  /** Column configurations */
  columnConfigurations?: DashboardColumnConfiguration[];
}

/**
 * Analytics security configuration
 */
export interface AnalyticsSecurityConfig {
  /** Encryption configuration */
  encryption?: AnalyticsEncryptionConfig;

  /** Access control configuration */
  accessControl?: AnalyticsAccessControlConfig;

  /** Network security */
  networkSecurity?: AnalyticsNetworkSecurityConfig;

  /** Audit configuration */
  audit?: AnalyticsAuditConfig;

  /** Data masking */
  dataMasking?: AnalyticsDataMaskingConfig;

  /** Row-level security */
  rowLevelSecurity?: AnalyticsRowLevelSecurityConfig;
}

/**
 * Analytics encryption configuration
 */
export interface AnalyticsEncryptionConfig {
  /** Encryption enabled */
  enabled: boolean;

  /** Encryption type */
  type: AnalyticsEncryptionType;

  /** KMS key ID */
  kmsKeyId?: string;

  /** Encryption at rest */
  encryptionAtRest?: boolean;

  /** Encryption in transit */
  encryptionInTransit?: boolean;

  /** Client-side encryption */
  clientSideEncryption?: boolean;
}

/**
 * Analytics encryption types
 */
export enum AnalyticsEncryptionType {
  SERVER_SIDE = "server-side",
  CLIENT_SIDE = "client-side",
  KMS_MANAGED = "kms-managed",
  CUSTOMER_MANAGED = "customer-managed"
}

/**
 * Analytics access control configuration
 */
export interface AnalyticsAccessControlConfig {
  /** Access control enabled */
  enabled: boolean;

  /** Authentication method */
  authenticationMethod?: AnalyticsAuthenticationMethod;

  /** Authorization method */
  authorizationMethod?: AnalyticsAuthorizationMethod;

  /** IAM roles */
  iamRoles?: string[];

  /** Service accounts */
  serviceAccounts?: string[];

  /** User groups */
  userGroups?: AnalyticsUserGroup[];

  /** Permissions */
  permissions?: AnalyticsPermission[];
}

/**
 * Analytics authentication methods
 */
export enum AnalyticsAuthenticationMethod {
  IAM = "iam",
  ACTIVE_DIRECTORY = "active-directory",
  OAUTH = "oauth",
  SAML = "saml",
  LDAP = "ldap"
}

/**
 * Analytics authorization methods
 */
export enum AnalyticsAuthorizationMethod {
  RBAC = "rbac",
  ABAC = "abac",
  ACL = "acl"
}

/**
 * Analytics user group
 */
export interface AnalyticsUserGroup {
  /** Group name */
  groupName: string;

  /** Group description */
  description?: string;

  /** Members */
  members?: string[];

  /** Permissions */
  permissions?: string[];
}

/**
 * Analytics permission
 */
export interface AnalyticsPermission {
  /** Permission name */
  permissionName: string;

  /** Resource */
  resource: string;

  /** Actions */
  actions: string[];

  /** Conditions */
  conditions?: Record<string, any>;
}

/**
 * Analytics performance configuration
 */
export interface AnalyticsPerformanceConfig {
  /** Auto scaling enabled */
  autoScaling?: boolean;

  /** Caching enabled */
  caching?: boolean;

  /** Query optimization */
  queryOptimization?: AnalyticsQueryOptimizationConfig;

  /** Resource allocation */
  resourceAllocation?: AnalyticsResourceAllocationConfig;

  /** Performance monitoring */
  performanceMonitoring?: AnalyticsPerformanceMonitoringConfig;

  /** Concurrency configuration */
  concurrency?: AnalyticsConcurrencyConfig;
}

/**
 * Analytics query optimization configuration
 */
export interface AnalyticsQueryOptimizationConfig {
  /** Query caching */
  queryCaching?: boolean;

  /** Result caching */
  resultCaching?: boolean;

  /** Query compilation */
  queryCompilation?: boolean;

  /** Columnar storage */
  columnarStorage?: boolean;

  /** Compression */
  compression?: boolean;

  /** Indexing */
  indexing?: AnalyticsIndexingConfig;

  /** Partitioning */
  partitioning?: AnalyticsPartitioningConfig;
}

/**
 * Analytics indexing configuration
 */
export interface AnalyticsIndexingConfig {
  /** Auto indexing */
  autoIndexing?: boolean;

  /** Index types */
  indexTypes?: AnalyticsIndexType[];

  /** Index maintenance */
  indexMaintenance?: AnalyticsIndexMaintenanceConfig;
}

/**
 * Analytics index types
 */
export enum AnalyticsIndexType {
  BTREE = "btree",
  HASH = "hash",
  BITMAP = "bitmap",
  COLUMNSTORE = "columnstore"
}

/**
 * Analytics index maintenance configuration
 */
export interface AnalyticsIndexMaintenanceConfig {
  /** Auto rebuild */
  autoRebuild?: boolean;

  /** Rebuild threshold */
  rebuildThreshold?: number;

  /** Maintenance window */
  maintenanceWindow?: string;
}

/**
 * Analytics partitioning configuration
 */
export interface AnalyticsPartitioningConfig {
  /** Auto partitioning */
  autoPartitioning?: boolean;

  /** Partition strategy */
  partitionStrategy?: AnalyticsPartitionStrategy;

  /** Partition key */
  partitionKey?: string;

  /** Partition size */
  partitionSize?: number;
}

/**
 * Analytics partition strategies
 */
export enum AnalyticsPartitionStrategy {
  RANGE = "range",
  HASH = "hash",
  LIST = "list",
  TIME = "time"
}

/**
 * Analytics cost optimization configuration
 */
export interface AnalyticsCostOptimizationConfig {
  /** Auto scaling enabled */
  autoScaling?: boolean;

  /** Spot instances enabled */
  spotInstances?: boolean;

  /** Reserved capacity enabled */
  reservedCapacity?: boolean;

  /** Resource scheduling */
  resourceScheduling?: AnalyticsResourceSchedulingConfig;

  /** Cost monitoring */
  costMonitoring?: AnalyticsCostMonitoringConfig;

  /** Budget alerts */
  budgetAlerts?: AnalyticsBudgetAlertConfig[];
}

/**
 * Analytics monitoring configuration
 */
export interface AnalyticsMonitoringConfig {
  /** Monitoring enabled */
  enabled?: boolean;

  /** Metrics enabled */
  metricsEnabled?: boolean;

  /** Logging enabled */
  loggingEnabled?: boolean;

  /** Alerting configuration */
  alerting?: AnalyticsAlertingConfig;

  /** Performance monitoring */
  performanceMonitoring?: AnalyticsPerformanceMonitoringConfig;

  /** Health checks */
  healthChecks?: AnalyticsHealthCheckConfig[];
}

/**
 * Analytics output information
 */
export interface AnalyticsOutput {
  /** Service ID */
  serviceId: string;

  /** Service name */
  serviceName: string;

  /** Service type */
  serviceType: string;

  /** Region */
  region: string;

  /** Endpoint URL */
  endpoint?: string;

  /** ARN */
  arn: string;

  /** Creation time */
  creationTime: string;

  /** Status */
  status: string;

  /** Connection string */
  connectionString?: string;

  /** Dashboard URL */
  dashboardUrl?: string;

  /** API endpoints */
  apiEndpoints?: Record<string, string>;

  /** Metrics */
  metrics?: AnalyticsMetrics;
}

/**
 * Analytics metrics
 */
export interface AnalyticsMetrics {
  /** CPU utilization */
  cpuUtilization?: number;

  /** Memory utilization */
  memoryUtilization?: number;

  /** Storage utilization */
  storageUtilization?: number;

  /** Query count */
  queryCount?: number;

  /** Average query time */
  averageQueryTime?: number;

  /** Error rate */
  errorRate?: number;

  /** Throughput */
  throughput?: number;

  /** Cost per hour */
  costPerHour?: number;
}

/**
 * Placeholder interfaces for missing types
 */
export interface DataLakeConfig {
  enabled?: boolean;
  location?: string;
  format?: string;
}

export interface EtlConfig {
  enabled?: boolean;
  schedule?: string;
  transformations?: any[];
}

export interface MachineLearningConfig {
  enabled?: boolean;
  models?: any[];
  training?: any;
}

export interface DataGovernanceConfig {
  enabled?: boolean;
  policies?: any[];
  compliance?: any;
}

export interface AnalyticsIntegrationConfig {
  enabled?: boolean;
  connectors?: any[];
}

export interface AnalyticsBackupConfig {
  enabled?: boolean;
  schedule?: string;
  retention?: number;
}

export interface AnalyticsNetworkingConfig {
  vpcId?: string;
  subnetIds?: string[];
  securityGroups?: string[];
}

export interface StreamOutputConfig {
  name: string;
  type: string;
  destination: string;
}

export interface StreamWindowingConfig {
  type: string;
  size: number;
  interval?: number;
}

export interface StreamStateManagementConfig {
  enabled?: boolean;
  backend?: string;
  checkpointInterval?: number;
}

export interface StreamErrorHandlingConfig {
  retryPolicy?: any;
  deadLetterQueue?: string;
}

export interface StreamCheckpointingConfig {
  enabled?: boolean;
  interval?: number;
}

export interface StreamParallelismConfig {
  parallelism?: number;
  maxParallelism?: number;
}

export interface StreamVpcConfiguration {
  vpcId: string;
  subnetIds: string[];
  securityGroupIds: string[];
}

export interface StreamOutput {
  name: string;
  type: string;
  destination: string;
}

export interface StreamReferenceDataSource {
  name: string;
  source: string;
  schema: any;
}

export interface ReportConfig {
  name: string;
  description?: string;
  query?: string;
}

export interface DatasetConfig {
  name: string;
  description?: string;
  schema?: any;
}

export interface DataSourceConfig {
  name: string;
  type: string;
  connectionString: string;
}

export interface BiUserManagementConfig {
  enabled?: boolean;
  users?: any[];
  groups?: any[];
}

export interface BiEmbeddingConfig {
  enabled?: boolean;
  domains?: string[];
}

export interface BiThemingConfig {
  theme?: string;
  customCss?: string;
}

export interface DashboardPermission {
  principal: string;
  actions: string[];
}

export interface DashboardDataSet {
  name: string;
  source: string;
}

export interface DashboardSheet {
  name: string;
  visuals: any[];
}

export interface DashboardCalculatedField {
  name: string;
  expression: string;
}

export interface DashboardParameterDeclaration {
  name: string;
  type: string;
  defaultValue?: any;
}

export interface DashboardFilterGroup {
  name: string;
  filters: any[];
}

export interface DashboardColumnConfiguration {
  column: string;
  configuration: any;
}

export interface AnalyticsNetworkSecurityConfig {
  firewallRules?: any[];
  accessControl?: any;
}

export interface AnalyticsAuditConfig {
  enabled?: boolean;
  logDestination?: string;
}

export interface AnalyticsDataMaskingConfig {
  enabled?: boolean;
  rules?: any[];
}

export interface AnalyticsRowLevelSecurityConfig {
  enabled?: boolean;
  policies?: any[];
}

export interface AnalyticsResourceAllocationConfig {
  cpu?: number;
  memory?: number;
  storage?: number;
}

export interface AnalyticsPerformanceMonitoringConfig {
  enabled?: boolean;
  metrics?: string[];
}

export interface AnalyticsConcurrencyConfig {
  maxConcurrentQueries?: number;
  queueTimeout?: number;
}

export interface AnalyticsResourceSchedulingConfig {
  enabled?: boolean;
  schedule?: string;
}

export interface AnalyticsCostMonitoringConfig {
  enabled?: boolean;
  budgets?: any[];
}

export interface AnalyticsBudgetAlertConfig {
  name: string;
  threshold: number;
  actions: string[];
}

export interface AnalyticsAlertingConfig {
  enabled?: boolean;
  rules?: any[];
}

export interface AnalyticsHealthCheckConfig {
  name: string;
  endpoint: string;
  interval: number;
}

/**
 * Default analytics configuration
 */
export const DEFAULT_ANALYTICS_CONFIG: Partial<AnalyticsConfig> = {
  analyticsType: AnalyticsServiceType.DATA_WAREHOUSE,
  performance: {
    autoScaling: true,
    caching: true,
    queryOptimization: {
      queryCaching: true,
      resultCaching: true,
      compression: true
    }
  },
  security: {
    encryption: {
      enabled: true,
      type: AnalyticsEncryptionType.SERVER_SIDE,
      encryptionAtRest: true,
      encryptionInTransit: true
    },
    accessControl: {
      enabled: true,
      authenticationMethod: AnalyticsAuthenticationMethod.IAM,
      authorizationMethod: AnalyticsAuthorizationMethod.RBAC
    }
  },
  monitoring: {
    enabled: true,
    metricsEnabled: true,
    loggingEnabled: true
  },
  costOptimization: {
    autoScaling: true,
    spotInstances: false,
    reservedCapacity: false
  }
};
