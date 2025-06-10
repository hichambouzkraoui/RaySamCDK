import { CloudProvider } from "../core/types";

/**
 * Monitoring service configuration
 */
export interface MonitoringConfig {
  /** Cloud provider */
  provider: CloudProvider;
  
  /** Region */
  region: string;
  
  /** Monitoring service name */
  name: string;
  
  /** Monitoring service description */
  description?: string;
  
  /** Metrics configuration */
  metrics?: MetricsConfig;
  
  /** Logging configuration */
  logging?: LoggingConfig;
  
  /** Alerting configuration */
  alerting?: AlertingConfig;
  
  /** Dashboards configuration */
  dashboards?: DashboardConfig[];
  
  /** Monitoring targets */
  targets?: MonitoringTarget[];
  
  /** Data retention configuration */
  retention?: RetentionConfig;
  
  /** Export configuration */
  export?: ExportConfig;
  
  /** Notification configuration */
  notifications?: NotificationConfig[];
  
  /** Tags */
  tags?: Record<string, string>;
}

/**
 * Metrics configuration
 */
export interface MetricsConfig {
  /** Metrics enabled */
  enabled: boolean;
  
  /** Custom metrics */
  customMetrics?: CustomMetric[];
  
  /** Metric filters */
  filters?: MetricFilter[];
  
  /** Metric alarms */
  alarms?: MetricAlarm[];
  
  /** Metric collection interval */
  collectionInterval?: number;
  
  /** High resolution metrics */
  highResolution?: boolean;
  
  /** Metric namespaces */
  namespaces?: string[];
  
  /** Metric dimensions */
  dimensions?: MetricDimension[];
}

/**
 * Logging configuration
 */
export interface LoggingConfig {
  /** Logging enabled */
  enabled: boolean;
  
  /** Log groups */
  logGroups?: LogGroup[];
  
  /** Log streams */
  logStreams?: LogStream[];
  
  /** Log filters */
  logFilters?: LogFilter[];
  
  /** Log forwarding */
  forwarding?: LogForwarding[];
  
  /** Log aggregation */
  aggregation?: LogAggregation;
  
  /** Log parsing */
  parsing?: LogParsing;
  
  /** Log sampling */
  sampling?: LogSampling;
}

/**
 * Alerting configuration
 */
export interface AlertingConfig {
  /** Alerting enabled */
  enabled: boolean;
  
  /** Alert rules */
  rules?: AlertRule[];
  
  /** Alert channels */
  channels?: AlertChannel[];
  
  /** Alert policies */
  policies?: AlertPolicy[];
  
  /** Escalation rules */
  escalation?: EscalationRule[];
  
  /** Suppression rules */
  suppression?: SuppressionRule[];
  
  /** Alert correlation */
  correlation?: AlertCorrelation;
}

/**
 * Dashboard configuration
 */
export interface DashboardConfig {
  /** Dashboard name */
  name: string;
  
  /** Dashboard description */
  description?: string;
  
  /** Dashboard type */
  type: DashboardType;
  
  /** Dashboard widgets */
  widgets: DashboardWidget[];
  
  /** Dashboard layout */
  layout?: DashboardLayout;
  
  /** Dashboard variables */
  variables?: DashboardVariable[];
  
  /** Dashboard permissions */
  permissions?: DashboardPermission[];
  
  /** Auto-refresh interval */
  refreshInterval?: number;
  
  /** Time range */
  timeRange?: TimeRange;
}

/**
 * Monitoring target
 */
export interface MonitoringTarget {
  /** Target name */
  name: string;
  
  /** Target type */
  type: MonitoringTargetType;
  
  /** Target resource ID */
  resourceId: string;
  
  /** Target metrics */
  metrics?: string[];
  
  /** Target logs */
  logs?: string[];
  
  /** Target configuration */
  configuration?: Record<string, any>;
  
  /** Target enabled */
  enabled: boolean;
}

/**
 * Retention configuration
 */
export interface RetentionConfig {
  /** Metrics retention days */
  metricsRetentionDays: number;
  
  /** Logs retention days */
  logsRetentionDays: number;
  
  /** Traces retention days */
  tracesRetentionDays?: number;
  
  /** Archive configuration */
  archive?: ArchiveConfig;
  
  /** Lifecycle policies */
  lifecyclePolicies?: LifecyclePolicy[];
}

/**
 * Export configuration
 */
export interface ExportConfig {
  /** Export enabled */
  enabled: boolean;
  
  /** Export destinations */
  destinations: ExportDestination[];
  
  /** Export format */
  format: ExportFormat;
  
  /** Export frequency */
  frequency: ExportFrequency;
  
  /** Export filters */
  filters?: ExportFilter[];
  
  /** Export compression */
  compression?: boolean;
  
  /** Export encryption */
  encryption?: ExportEncryption;
}

/**
 * Notification configuration
 */
export interface NotificationConfig {
  /** Notification name */
  name: string;
  
  /** Notification type */
  type: NotificationType;
  
  /** Notification target */
  target: string;
  
  /** Notification events */
  events: NotificationEvent[];
  
  /** Notification template */
  template?: string;
  
  /** Notification enabled */
  enabled: boolean;
}

/**
 * Custom metric
 */
export interface CustomMetric {
  /** Metric name */
  name: string;
  
  /** Metric namespace */
  namespace: string;
  
  /** Metric description */
  description?: string;
  
  /** Metric unit */
  unit: MetricUnit;
  
  /** Metric type */
  type: MetricType;
  
  /** Metric dimensions */
  dimensions?: MetricDimension[];
  
  /** Metric value */
  value?: number;
  
  /** Metric timestamp */
  timestamp?: Date;
}

/**
 * Metric filter
 */
export interface MetricFilter {
  /** Filter name */
  name: string;
  
  /** Filter pattern */
  pattern: string;
  
  /** Filter metric transformation */
  metricTransformation: MetricTransformation;
  
  /** Filter enabled */
  enabled: boolean;
}

/**
 * Metric alarm
 */
export interface MetricAlarm {
  /** Alarm name */
  name: string;
  
  /** Alarm description */
  description?: string;
  
  /** Metric name */
  metricName: string;
  
  /** Metric namespace */
  namespace: string;
  
  /** Comparison operator */
  comparisonOperator: ComparisonOperator;
  
  /** Threshold */
  threshold: number;
  
  /** Evaluation periods */
  evaluationPeriods: number;
  
  /** Period */
  period: number;
  
  /** Statistic */
  statistic: MetricStatistic;
  
  /** Actions */
  actions?: AlarmAction[];
  
  /** Treat missing data */
  treatMissingData?: TreatMissingData;
  
  /** Alarm enabled */
  enabled: boolean;
}

/**
 * Metric dimension
 */
export interface MetricDimension {
  /** Dimension name */
  name: string;

  /** Dimension value */
  value: string;
}

/**
 * Log group
 */
export interface LogGroup {
  /** Log group name */
  name: string;

  /** Log group description */
  description?: string;

  /** Retention in days */
  retentionInDays?: number;

  /** KMS key ID for encryption */
  kmsKeyId?: string;

  /** Tags */
  tags?: Record<string, string>;
}

/**
 * Log stream
 */
export interface LogStream {
  /** Log stream name */
  name: string;

  /** Log group name */
  logGroupName: string;

  /** Log stream description */
  description?: string;
}

/**
 * Log filter
 */
export interface LogFilter {
  /** Filter name */
  name: string;

  /** Filter pattern */
  pattern: string;

  /** Log group name */
  logGroupName: string;

  /** Destination ARN */
  destinationArn?: string;

  /** Filter enabled */
  enabled: boolean;
}

/**
 * Log forwarding
 */
export interface LogForwarding {
  /** Forwarding name */
  name: string;

  /** Source log group */
  sourceLogGroup: string;

  /** Destination */
  destination: string;

  /** Forwarding filter */
  filter?: string;

  /** Forwarding enabled */
  enabled: boolean;
}

/**
 * Log aggregation
 */
export interface LogAggregation {
  /** Aggregation enabled */
  enabled: boolean;

  /** Aggregation rules */
  rules: AggregationRule[];

  /** Aggregation window */
  window: number;

  /** Aggregation functions */
  functions: AggregationFunction[];
}

/**
 * Log parsing
 */
export interface LogParsing {
  /** Parsing enabled */
  enabled: boolean;

  /** Parsing rules */
  rules: ParsingRule[];

  /** Parsing format */
  format: LogFormat;

  /** Field extraction */
  fieldExtraction?: FieldExtraction[];
}

/**
 * Log sampling
 */
export interface LogSampling {
  /** Sampling enabled */
  enabled: boolean;

  /** Sampling rate */
  rate: number;

  /** Sampling strategy */
  strategy: SamplingStrategy;

  /** Sampling rules */
  rules?: SamplingRule[];
}

/**
 * Alert rule
 */
export interface AlertRule {
  /** Rule name */
  name: string;

  /** Rule description */
  description?: string;

  /** Rule condition */
  condition: AlertCondition;

  /** Rule severity */
  severity: AlertSeverity;

  /** Rule actions */
  actions: AlertAction[];

  /** Rule enabled */
  enabled: boolean;

  /** Rule tags */
  tags?: Record<string, string>;
}

/**
 * Alert channel
 */
export interface AlertChannel {
  /** Channel name */
  name: string;

  /** Channel type */
  type: AlertChannelType;

  /** Channel configuration */
  configuration: Record<string, any>;

  /** Channel enabled */
  enabled: boolean;
}

/**
 * Alert policy
 */
export interface AlertPolicy {
  /** Policy name */
  name: string;

  /** Policy description */
  description?: string;

  /** Policy conditions */
  conditions: AlertCondition[];

  /** Policy notification channels */
  notificationChannels: string[];

  /** Policy enabled */
  enabled: boolean;
}

/**
 * Escalation rule
 */
export interface EscalationRule {
  /** Rule name */
  name: string;

  /** Escalation delay */
  delay: number;

  /** Escalation targets */
  targets: string[];

  /** Rule enabled */
  enabled: boolean;
}

/**
 * Suppression rule
 */
export interface SuppressionRule {
  /** Rule name */
  name: string;

  /** Suppression condition */
  condition: string;

  /** Suppression duration */
  duration: number;

  /** Rule enabled */
  enabled: boolean;
}

/**
 * Alert correlation
 */
export interface AlertCorrelation {
  /** Correlation enabled */
  enabled: boolean;

  /** Correlation rules */
  rules: CorrelationRule[];

  /** Correlation window */
  window: number;

  /** Correlation threshold */
  threshold: number;
}

/**
 * Dashboard widget
 */
export interface DashboardWidget {
  /** Widget name */
  name: string;

  /** Widget type */
  type: WidgetType;

  /** Widget position */
  position: WidgetPosition;

  /** Widget size */
  size: WidgetSize;

  /** Widget configuration */
  configuration: Record<string, any>;

  /** Widget data source */
  dataSource?: DataSource;

  /** Widget queries */
  queries?: WidgetQuery[];
}

/**
 * Dashboard layout
 */
export interface DashboardLayout {
  /** Layout type */
  type: LayoutType;

  /** Grid configuration */
  grid?: GridConfig;

  /** Responsive configuration */
  responsive?: boolean;
}

/**
 * Dashboard variable
 */
export interface DashboardVariable {
  /** Variable name */
  name: string;

  /** Variable type */
  type: VariableType;

  /** Variable query */
  query?: string;

  /** Variable options */
  options?: VariableOption[];

  /** Default value */
  defaultValue?: string;
}

/**
 * Dashboard permission
 */
export interface DashboardPermission {
  /** Principal */
  principal: string;

  /** Permission level */
  level: PermissionLevel;

  /** Permission type */
  type: PermissionType;
}

/**
 * Time range
 */
export interface TimeRange {
  /** Start time */
  start: string;

  /** End time */
  end: string;

  /** Relative time */
  relative?: string;
}

/**
 * Archive configuration
 */
export interface ArchiveConfig {
  /** Archive enabled */
  enabled: boolean;

  /** Archive destination */
  destination: string;

  /** Archive format */
  format: ArchiveFormat;

  /** Archive compression */
  compression: boolean;
}

/**
 * Lifecycle policy
 */
export interface LifecyclePolicy {
  /** Policy name */
  name: string;

  /** Policy rules */
  rules: LifecycleRule[];

  /** Policy enabled */
  enabled: boolean;
}

/**
 * Export destination
 */
export interface ExportDestination {
  /** Destination name */
  name: string;

  /** Destination type */
  type: ExportDestinationType;

  /** Destination configuration */
  configuration: Record<string, any>;
}

/**
 * Export filter
 */
export interface ExportFilter {
  /** Filter name */
  name: string;

  /** Filter condition */
  condition: string;

  /** Filter enabled */
  enabled: boolean;
}

/**
 * Export encryption
 */
export interface ExportEncryption {
  /** Encryption enabled */
  enabled: boolean;

  /** Encryption key */
  keyId?: string;

  /** Encryption algorithm */
  algorithm?: string;
}

/**
 * Metric transformation
 */
export interface MetricTransformation {
  /** Metric name */
  metricName: string;

  /** Metric namespace */
  metricNamespace: string;

  /** Metric value */
  metricValue: string;

  /** Default value */
  defaultValue?: number;
}

/**
 * Alert action
 */
export interface AlertAction {
  /** Action type */
  type: string;

  /** Action target */
  target: string;

  /** Action configuration */
  configuration?: Record<string, any>;
}

/**
 * Alarm action
 */
export interface AlarmAction {
  /** Action type */
  type: AlarmActionType;

  /** Action target */
  target: string;

  /** Action configuration */
  configuration?: Record<string, any>;
}

/**
 * Aggregation rule
 */
export interface AggregationRule {
  /** Rule name */
  name: string;

  /** Rule pattern */
  pattern: string;

  /** Rule function */
  function: AggregationFunction;

  /** Rule enabled */
  enabled: boolean;
}

/**
 * Field extraction
 */
export interface FieldExtraction {
  /** Field name */
  name: string;

  /** Field pattern */
  pattern: string;

  /** Field type */
  type: FieldType;
}

/**
 * Sampling rule
 */
export interface SamplingRule {
  /** Rule name */
  name: string;

  /** Rule condition */
  condition: string;

  /** Rule rate */
  rate: number;

  /** Rule enabled */
  enabled: boolean;
}

/**
 * Alert condition
 */
export interface AlertCondition {
  /** Condition type */
  type: ConditionType;

  /** Condition query */
  query: string;

  /** Condition threshold */
  threshold?: number;

  /** Condition operator */
  operator?: ComparisonOperator;

  /** Condition duration */
  duration?: number;
}

/**
 * Correlation rule
 */
export interface CorrelationRule {
  /** Rule name */
  name: string;

  /** Rule pattern */
  pattern: string;

  /** Rule conditions */
  conditions: string[];

  /** Rule enabled */
  enabled: boolean;
}

/**
 * Widget position
 */
export interface WidgetPosition {
  /** X coordinate */
  x: number;

  /** Y coordinate */
  y: number;
}

/**
 * Widget size
 */
export interface WidgetSize {
  /** Width */
  width: number;

  /** Height */
  height: number;
}

/**
 * Data source
 */
export interface DataSource {
  /** Data source name */
  name: string;

  /** Data source type */
  type: DataSourceType;

  /** Data source configuration */
  configuration: Record<string, any>;
}

/**
 * Widget query
 */
export interface WidgetQuery {
  /** Query name */
  name: string;

  /** Query expression */
  expression: string;

  /** Query legend */
  legend?: string;

  /** Query enabled */
  enabled: boolean;
}

/**
 * Grid configuration
 */
export interface GridConfig {
  /** Grid columns */
  columns: number;

  /** Grid rows */
  rows: number;

  /** Grid spacing */
  spacing: number;
}

/**
 * Variable option
 */
export interface VariableOption {
  /** Option label */
  label: string;

  /** Option value */
  value: string;
}

/**
 * Lifecycle rule
 */
export interface LifecycleRule {
  /** Rule name */
  name: string;

  /** Rule condition */
  condition: string;

  /** Rule action */
  action: LifecycleAction;

  /** Rule enabled */
  enabled: boolean;
}

/**
 * Parsing rule
 */
export interface ParsingRule {
  /** Rule name */
  name: string;

  /** Rule pattern */
  pattern: string;

  /** Rule fields */
  fields: string[];

  /** Rule enabled */
  enabled: boolean;
}

// Enums

/**
 * Dashboard type
 */
export enum DashboardType {
  STANDARD = "standard",
  CUSTOM = "custom",
  TEMPLATE = "template"
}

/**
 * Monitoring target type
 */
export enum MonitoringTargetType {
  COMPUTE_INSTANCE = "compute-instance",
  DATABASE = "database",
  LOAD_BALANCER = "load-balancer",
  STORAGE = "storage",
  NETWORK = "network",
  APPLICATION = "application",
  CUSTOM = "custom"
}

/**
 * Export format
 */
export enum ExportFormat {
  JSON = "json",
  CSV = "csv",
  PARQUET = "parquet",
  AVRO = "avro"
}

/**
 * Export frequency
 */
export enum ExportFrequency {
  REAL_TIME = "real-time",
  HOURLY = "hourly",
  DAILY = "daily",
  WEEKLY = "weekly",
  MONTHLY = "monthly"
}

/**
 * Notification type
 */
export enum NotificationType {
  EMAIL = "email",
  SMS = "sms",
  WEBHOOK = "webhook",
  SLACK = "slack",
  TEAMS = "teams",
  PAGERDUTY = "pagerduty"
}

/**
 * Notification event
 */
export enum NotificationEvent {
  ALERT_TRIGGERED = "alert-triggered",
  ALERT_RESOLVED = "alert-resolved",
  METRIC_THRESHOLD = "metric-threshold",
  LOG_ANOMALY = "log-anomaly",
  SYSTEM_ERROR = "system-error"
}

/**
 * Metric unit
 */
export enum MetricUnit {
  COUNT = "count",
  PERCENT = "percent",
  BYTES = "bytes",
  SECONDS = "seconds",
  MILLISECONDS = "milliseconds",
  REQUESTS_PER_SECOND = "requests-per-second",
  BYTES_PER_SECOND = "bytes-per-second"
}

/**
 * Metric type
 */
export enum MetricType {
  GAUGE = "gauge",
  COUNTER = "counter",
  HISTOGRAM = "histogram",
  SUMMARY = "summary"
}

/**
 * Comparison operator
 */
export enum ComparisonOperator {
  GREATER_THAN = "greater-than",
  GREATER_THAN_OR_EQUAL = "greater-than-or-equal",
  LESS_THAN = "less-than",
  LESS_THAN_OR_EQUAL = "less-than-or-equal",
  EQUAL = "equal",
  NOT_EQUAL = "not-equal"
}

/**
 * Metric statistic
 */
export enum MetricStatistic {
  AVERAGE = "average",
  SUM = "sum",
  MINIMUM = "minimum",
  MAXIMUM = "maximum",
  SAMPLE_COUNT = "sample-count"
}

/**
 * Treat missing data
 */
export enum TreatMissingData {
  BREACHING = "breaching",
  NOT_BREACHING = "not-breaching",
  IGNORE = "ignore",
  MISSING = "missing"
}

/**
 * Log format
 */
export enum LogFormat {
  JSON = "json",
  TEXT = "text",
  STRUCTURED = "structured",
  SYSLOG = "syslog",
  APACHE = "apache",
  NGINX = "nginx"
}

/**
 * Aggregation function
 */
export enum AggregationFunction {
  COUNT = "count",
  SUM = "sum",
  AVERAGE = "average",
  MIN = "min",
  MAX = "max",
  PERCENTILE = "percentile"
}

/**
 * Sampling strategy
 */
export enum SamplingStrategy {
  RANDOM = "random",
  SYSTEMATIC = "systematic",
  STRATIFIED = "stratified",
  ADAPTIVE = "adaptive"
}

/**
 * Alert severity
 */
export enum AlertSeverity {
  LOW = "low",
  MEDIUM = "medium",
  HIGH = "high",
  CRITICAL = "critical"
}

/**
 * Alert channel type
 */
export enum AlertChannelType {
  EMAIL = "email",
  SMS = "sms",
  WEBHOOK = "webhook",
  SLACK = "slack",
  TEAMS = "teams",
  PAGERDUTY = "pagerduty",
  OPSGENIE = "opsgenie"
}

/**
 * Widget type
 */
export enum WidgetType {
  LINE_CHART = "line-chart",
  BAR_CHART = "bar-chart",
  PIE_CHART = "pie-chart",
  GAUGE = "gauge",
  TABLE = "table",
  TEXT = "text",
  LOG_VIEWER = "log-viewer",
  METRIC_EXPLORER = "metric-explorer"
}

/**
 * Layout type
 */
export enum LayoutType {
  GRID = "grid",
  FLOW = "flow",
  FIXED = "fixed"
}

/**
 * Variable type
 */
export enum VariableType {
  QUERY = "query",
  CONSTANT = "constant",
  CUSTOM = "custom",
  DATASOURCE = "datasource"
}

/**
 * Permission level
 */
export enum PermissionLevel {
  VIEW = "view",
  EDIT = "edit",
  ADMIN = "admin"
}

/**
 * Permission type
 */
export enum PermissionType {
  USER = "user",
  GROUP = "group",
  ROLE = "role"
}

/**
 * Archive format
 */
export enum ArchiveFormat {
  JSON = "json",
  PARQUET = "parquet",
  GZIP = "gzip",
  TAR = "tar"
}

/**
 * Export destination type
 */
export enum ExportDestinationType {
  S3 = "s3",
  BLOB_STORAGE = "blob-storage",
  CLOUD_STORAGE = "cloud-storage",
  DATABASE = "database",
  WEBHOOK = "webhook"
}

/**
 * Alarm action type
 */
export enum AlarmActionType {
  SNS = "sns",
  SQS = "sqs",
  LAMBDA = "lambda",
  AUTO_SCALING = "auto-scaling",
  EC2 = "ec2"
}

/**
 * Field type
 */
export enum FieldType {
  STRING = "string",
  NUMBER = "number",
  BOOLEAN = "boolean",
  DATE = "date",
  IP_ADDRESS = "ip-address"
}

/**
 * Condition type
 */
export enum ConditionType {
  METRIC = "metric",
  LOG = "log",
  TRACE = "trace",
  COMPOSITE = "composite"
}

/**
 * Data source type
 */
export enum DataSourceType {
  METRICS = "metrics",
  LOGS = "logs",
  TRACES = "traces",
  EVENTS = "events"
}

/**
 * Lifecycle action
 */
export enum LifecycleAction {
  DELETE = "delete",
  ARCHIVE = "archive",
  TRANSITION = "transition"
}

// Output interfaces

/**
 * Monitoring output
 */
export interface MonitoringOutput {
  /** Monitoring service ID */
  monitoringId: string;

  /** Monitoring service ARN/URI */
  monitoringArn: string;

  /** Monitoring service name */
  monitoringName: string;

  /** Monitoring service URL */
  monitoringUrl: string;

  /** Metrics output */
  metrics?: MetricsOutput;

  /** Logging output */
  logging?: LoggingOutput;

  /** Alerting output */
  alerting?: AlertingOutput;

  /** Dashboards output */
  dashboards?: DashboardOutput[];

  /** Created date */
  createdDate: Date;

  /** Status */
  status: MonitoringStatus;

  /** Region */
  region: string;

  /** Provider */
  provider: CloudProvider;
}

/**
 * Metrics output
 */
export interface MetricsOutput {
  /** Metrics service ID */
  metricsId: string;

  /** Metrics service URL */
  metricsUrl: string;

  /** Custom metrics */
  customMetrics: CustomMetricOutput[];

  /** Metric alarms */
  alarms: MetricAlarmOutput[];

  /** Metric filters */
  filters: MetricFilterOutput[];

  /** Metrics enabled */
  enabled: boolean;
}

/**
 * Logging output
 */
export interface LoggingOutput {
  /** Logging service ID */
  loggingId: string;

  /** Logging service URL */
  loggingUrl: string;

  /** Log groups */
  logGroups: LogGroupOutput[];

  /** Log streams */
  logStreams: LogStreamOutput[];

  /** Log filters */
  logFilters: LogFilterOutput[];

  /** Logging enabled */
  enabled: boolean;
}

/**
 * Alerting output
 */
export interface AlertingOutput {
  /** Alerting service ID */
  alertingId: string;

  /** Alerting service URL */
  alertingUrl: string;

  /** Alert rules */
  rules: AlertRuleOutput[];

  /** Alert channels */
  channels: AlertChannelOutput[];

  /** Alert policies */
  policies: AlertPolicyOutput[];

  /** Alerting enabled */
  enabled: boolean;
}

/**
 * Dashboard output
 */
export interface DashboardOutput {
  /** Dashboard ID */
  dashboardId: string;

  /** Dashboard name */
  dashboardName: string;

  /** Dashboard URL */
  dashboardUrl: string;

  /** Dashboard type */
  type: DashboardType;

  /** Widget count */
  widgetCount: number;

  /** Created date */
  createdDate: Date;

  /** Last modified date */
  lastModifiedDate?: Date;
}

/**
 * Custom metric output
 */
export interface CustomMetricOutput {
  /** Metric ID */
  metricId: string;

  /** Metric name */
  metricName: string;

  /** Metric namespace */
  namespace: string;

  /** Metric unit */
  unit: MetricUnit;

  /** Metric type */
  type: MetricType;

  /** Created date */
  createdDate: Date;
}

/**
 * Metric alarm output
 */
export interface MetricAlarmOutput {
  /** Alarm ID */
  alarmId: string;

  /** Alarm name */
  alarmName: string;

  /** Alarm ARN */
  alarmArn: string;

  /** Alarm state */
  state: AlarmState;

  /** Alarm enabled */
  enabled: boolean;

  /** Created date */
  createdDate: Date;
}

/**
 * Metric filter output
 */
export interface MetricFilterOutput {
  /** Filter ID */
  filterId: string;

  /** Filter name */
  filterName: string;

  /** Filter pattern */
  pattern: string;

  /** Filter enabled */
  enabled: boolean;

  /** Created date */
  createdDate: Date;
}

/**
 * Log group output
 */
export interface LogGroupOutput {
  /** Log group ID */
  logGroupId: string;

  /** Log group name */
  logGroupName: string;

  /** Log group ARN */
  logGroupArn: string;

  /** Retention in days */
  retentionInDays?: number;

  /** Storage bytes */
  storedBytes?: number;

  /** Created date */
  createdDate: Date;
}

/**
 * Log stream output
 */
export interface LogStreamOutput {
  /** Log stream ID */
  logStreamId: string;

  /** Log stream name */
  logStreamName: string;

  /** Log stream ARN */
  logStreamArn: string;

  /** Log group name */
  logGroupName: string;

  /** Created date */
  createdDate: Date;

  /** Last event time */
  lastEventTime?: Date;
}

/**
 * Log filter output
 */
export interface LogFilterOutput {
  /** Filter ID */
  filterId: string;

  /** Filter name */
  filterName: string;

  /** Filter pattern */
  pattern: string;

  /** Log group name */
  logGroupName: string;

  /** Filter enabled */
  enabled: boolean;

  /** Created date */
  createdDate: Date;
}

/**
 * Alert rule output
 */
export interface AlertRuleOutput {
  /** Rule ID */
  ruleId: string;

  /** Rule name */
  ruleName: string;

  /** Rule severity */
  severity: AlertSeverity;

  /** Rule state */
  state: AlertRuleState;

  /** Rule enabled */
  enabled: boolean;

  /** Created date */
  createdDate: Date;
}

/**
 * Alert channel output
 */
export interface AlertChannelOutput {
  /** Channel ID */
  channelId: string;

  /** Channel name */
  channelName: string;

  /** Channel type */
  type: AlertChannelType;

  /** Channel enabled */
  enabled: boolean;

  /** Created date */
  createdDate: Date;
}

/**
 * Alert policy output
 */
export interface AlertPolicyOutput {
  /** Policy ID */
  policyId: string;

  /** Policy name */
  policyName: string;

  /** Policy enabled */
  enabled: boolean;

  /** Condition count */
  conditionCount: number;

  /** Created date */
  createdDate: Date;
}

/**
 * Monitoring status
 */
export enum MonitoringStatus {
  ACTIVE = "active",
  INACTIVE = "inactive",
  CREATING = "creating",
  DELETING = "deleting",
  ERROR = "error"
}

/**
 * Alarm state
 */
export enum AlarmState {
  OK = "ok",
  ALARM = "alarm",
  INSUFFICIENT_DATA = "insufficient-data"
}

/**
 * Alert rule state
 */
export enum AlertRuleState {
  ENABLED = "enabled",
  DISABLED = "disabled",
  FIRING = "firing",
  PENDING = "pending"
}

/**
 * Default monitoring configuration
 */
export const DEFAULT_MONITORING_CONFIG: Partial<MonitoringConfig> = {
  metrics: {
    enabled: true,
    collectionInterval: 60,
    highResolution: false
  },
  logging: {
    enabled: true
  },
  alerting: {
    enabled: false
  },
  retention: {
    metricsRetentionDays: 30,
    logsRetentionDays: 7
  },
  export: {
    enabled: false,
    format: ExportFormat.JSON,
    frequency: ExportFrequency.DAILY,
    destinations: []
  }
};
