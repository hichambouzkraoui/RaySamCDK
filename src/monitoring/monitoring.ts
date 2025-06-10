import { Construct } from 'constructs';
import { BaseResource } from '../core/base-resource';
import { CloudProvider, BaseResourceConfig } from '../core/types';
import {
  MonitoringConfig,
  MonitoringOutput,
  DashboardConfig,
  MonitoringTarget,
  CustomMetric,
  MetricAlarm,
  LogGroup,
  AlertRule,
  AlertChannel,
  MonitoringStatus,
  DEFAULT_MONITORING_CONFIG,
} from './monitoring-config';
import { AwsMonitoring } from './providers/aws-monitoring';
import { AzureMonitoring } from './providers/azure-monitoring';
import { GcpMonitoring } from './providers/gcp-monitoring';

/**
 * Multi-cloud monitoring service
 *
 * Provides unified monitoring, logging, and alerting capabilities across
 * AWS CloudWatch, Azure Monitor, and GCP Cloud Monitoring + Cloud Logging.
 */
export class Monitoring extends BaseResource {
  protected readonly config: MonitoringConfig;
  private readonly providerMonitoring: AwsMonitoring | AzureMonitoring | GcpMonitoring;

  constructor(scope: Construct, id: string, config: MonitoringConfig) {
    // Create base resource config from monitoring config
    const baseConfig: BaseResourceConfig = {
      provider: config.provider,
      region: config.region,
      name: config.name,
      tags: config.tags,
    };

    super(scope, id, baseConfig);

    // Merge with default configuration
    this.config = {
      ...DEFAULT_MONITORING_CONFIG,
      ...config,
    };

    // Validate configuration
    this.validateMonitoringConfig(this.config);

    // Create provider-specific monitoring service
    switch (this.config.provider) {
      case CloudProvider.AWS:
        this.providerMonitoring = new AwsMonitoring(scope, `${id}-aws`, this.config);
        break;
      case CloudProvider.AZURE:
        this.providerMonitoring = new AzureMonitoring(scope, `${id}-azure`, this.config);
        break;
      case CloudProvider.GCP:
        this.providerMonitoring = new GcpMonitoring(scope, `${id}-gcp`, this.config);
        break;
      default:
        throw new Error(`Unsupported cloud provider: ${this.config.provider}`);
    }
  }

  /**
   * Create monitoring resources
   */
  protected createResource(): void {
    // Resources are created by provider-specific implementations
    console.log(`Monitoring service ${this.config.name} created successfully`);
  }

  /**
   * Get monitoring resource ID
   */
  public getResourceId(): string {
    const output = this.getMonitoringOutput();
    return output.monitoringId;
  }

  /**
   * Get monitoring resource ARN
   */
  public getResourceArn(): string {
    const output = this.getMonitoringOutput();
    return output.monitoringArn;
  }

  /**
   * Validate base resource configuration
   */
  protected validateConfig(): void {
    // Base validation is handled by validateMonitoringConfig
  }

  /**
   * Validate monitoring configuration
   */
  private validateMonitoringConfig(config: MonitoringConfig): void {
    // Validate required fields
    if (!config.name || config.name.trim().length === 0) {
      throw new Error('Monitoring service name is required');
    }

    if (!config.region || config.region.trim().length === 0) {
      throw new Error('Region is required');
    }

    // Validate monitoring service name format
    const namePattern = /^[a-zA-Z][a-zA-Z0-9-_]*$/;
    if (!namePattern.test(config.name)) {
      throw new Error(
        'Monitoring service name must start with a letter and contain only letters, numbers, hyphens, and underscores'
      );
    }

    // Validate metrics configuration
    if (config.metrics?.enabled) {
      if (config.metrics.collectionInterval && config.metrics.collectionInterval < 1) {
        throw new Error('Metrics collection interval must be at least 1 second');
      }

      // Validate custom metrics
      if (config.metrics.customMetrics) {
        config.metrics.customMetrics.forEach((metric, index) => {
          if (!metric.name || metric.name.trim().length === 0) {
            throw new Error(`Custom metric at index ${index} must have a name`);
          }
          if (!metric.namespace || metric.namespace.trim().length === 0) {
            throw new Error(`Custom metric '${metric.name}' must have a namespace`);
          }
        });
      }

      // Validate metric alarms
      if (config.metrics.alarms) {
        config.metrics.alarms.forEach((alarm, index) => {
          if (!alarm.name || alarm.name.trim().length === 0) {
            throw new Error(`Metric alarm at index ${index} must have a name`);
          }
          if (!alarm.metricName || alarm.metricName.trim().length === 0) {
            throw new Error(`Metric alarm '${alarm.name}' must have a metric name`);
          }
          if (alarm.threshold === undefined || alarm.threshold === null) {
            throw new Error(`Metric alarm '${alarm.name}' must have a threshold`);
          }
          if (alarm.evaluationPeriods < 1) {
            throw new Error(`Metric alarm '${alarm.name}' must have at least 1 evaluation period`);
          }
        });
      }
    }

    // Validate logging configuration
    if (config.logging?.enabled) {
      // Validate log groups
      if (config.logging.logGroups) {
        config.logging.logGroups.forEach((logGroup, index) => {
          if (!logGroup.name || logGroup.name.trim().length === 0) {
            throw new Error(`Log group at index ${index} must have a name`);
          }
          if (logGroup.retentionInDays && logGroup.retentionInDays < 1) {
            throw new Error(`Log group '${logGroup.name}' retention must be at least 1 day`);
          }
        });
      }

      // Validate log streams
      if (config.logging.logStreams) {
        config.logging.logStreams.forEach((logStream, index) => {
          if (!logStream.name || logStream.name.trim().length === 0) {
            throw new Error(`Log stream at index ${index} must have a name`);
          }
          if (!logStream.logGroupName || logStream.logGroupName.trim().length === 0) {
            throw new Error(`Log stream '${logStream.name}' must have a log group name`);
          }
        });
      }
    }

    // Validate alerting configuration
    if (config.alerting?.enabled) {
      // Validate alert rules
      if (config.alerting.rules) {
        config.alerting.rules.forEach((rule, index) => {
          if (!rule.name || rule.name.trim().length === 0) {
            throw new Error(`Alert rule at index ${index} must have a name`);
          }
          if (!rule.condition) {
            throw new Error(`Alert rule '${rule.name}' must have a condition`);
          }
          if (!rule.actions || rule.actions.length === 0) {
            throw new Error(`Alert rule '${rule.name}' must have at least one action`);
          }
        });
      }

      // Validate alert channels
      if (config.alerting.channels) {
        config.alerting.channels.forEach((channel, index) => {
          if (!channel.name || channel.name.trim().length === 0) {
            throw new Error(`Alert channel at index ${index} must have a name`);
          }
          if (!channel.configuration) {
            throw new Error(`Alert channel '${channel.name}' must have configuration`);
          }
        });
      }
    }

    // Validate dashboards
    if (config.dashboards) {
      config.dashboards.forEach((dashboard, index) => {
        if (!dashboard.name || dashboard.name.trim().length === 0) {
          throw new Error(`Dashboard at index ${index} must have a name`);
        }
        if (!dashboard.widgets || dashboard.widgets.length === 0) {
          throw new Error(`Dashboard '${dashboard.name}' must have at least one widget`);
        }
      });
    }

    // Validate monitoring targets
    if (config.targets) {
      config.targets.forEach((target, index) => {
        if (!target.name || target.name.trim().length === 0) {
          throw new Error(`Monitoring target at index ${index} must have a name`);
        }
        if (!target.resourceId || target.resourceId.trim().length === 0) {
          throw new Error(`Monitoring target '${target.name}' must have a resource ID`);
        }
      });
    }

    // Validate retention configuration
    if (config.retention) {
      if (config.retention.metricsRetentionDays < 1) {
        throw new Error('Metrics retention must be at least 1 day');
      }
      if (config.retention.logsRetentionDays < 1) {
        throw new Error('Logs retention must be at least 1 day');
      }
    }

    // Provider-specific validations
    if (config.provider === CloudProvider.AWS) {
      // AWS-specific validations
      if (config.metrics?.customMetrics) {
        config.metrics.customMetrics.forEach(metric => {
          if (metric.namespace.startsWith('AWS/')) {
            console.warn(
              `Custom metric '${metric.name}' uses AWS reserved namespace '${metric.namespace}'`
            );
          }
        });
      }
    } else if (config.provider === CloudProvider.AZURE) {
      // Azure-specific validations
      if (config.logging?.logGroups) {
        config.logging.logGroups.forEach(logGroup => {
          if (logGroup.name.length > 63) {
            throw new Error(`Azure log group name '${logGroup.name}' cannot exceed 63 characters`);
          }
        });
      }
    } else if (config.provider === CloudProvider.GCP) {
      // GCP-specific validations
      if (config.metrics?.customMetrics) {
        config.metrics.customMetrics.forEach(metric => {
          if (!metric.namespace.startsWith('custom.googleapis.com/')) {
            console.warn(
              `GCP custom metric '${metric.name}' should use namespace starting with 'custom.googleapis.com/'`
            );
          }
        });
      }
    }
  }

  /**
   * Get monitoring output information
   */
  public getMonitoringOutput(): MonitoringOutput {
    return this.providerMonitoring.getMonitoringOutput();
  }

  /**
   * Get monitoring service ID
   */
  public getMonitoringId(): string {
    const output = this.getMonitoringOutput();
    return output.monitoringId;
  }

  /**
   * Get monitoring service URL
   */
  public getMonitoringUrl(): string {
    const output = this.getMonitoringOutput();
    return output.monitoringUrl;
  }

  /**
   * Get monitoring service status
   */
  public getMonitoringStatus(): MonitoringStatus {
    const output = this.getMonitoringOutput();
    return output.status;
  }

  /**
   * Create custom metric
   */
  public createCustomMetric(metric: CustomMetric): any {
    if ('createCustomMetric' in this.providerMonitoring) {
      return (this.providerMonitoring as any).createCustomMetric(metric);
    } else {
      throw new Error(
        `Create custom metric operation not supported for provider ${this.config.provider}`
      );
    }
  }

  /**
   * Delete custom metric
   */
  public deleteCustomMetric(metricName: string, namespace: string): void {
    if ('deleteCustomMetric' in this.providerMonitoring) {
      (this.providerMonitoring as any).deleteCustomMetric(metricName, namespace);
    } else {
      throw new Error(
        `Delete custom metric operation not supported for provider ${this.config.provider}`
      );
    }
  }

  /**
   * Create metric alarm
   */
  public createMetricAlarm(alarm: MetricAlarm): any {
    if ('createMetricAlarm' in this.providerMonitoring) {
      return (this.providerMonitoring as any).createMetricAlarm(alarm);
    } else {
      throw new Error(
        `Create metric alarm operation not supported for provider ${this.config.provider}`
      );
    }
  }

  /**
   * Delete metric alarm
   */
  public deleteMetricAlarm(alarmName: string): void {
    if ('deleteMetricAlarm' in this.providerMonitoring) {
      (this.providerMonitoring as any).deleteMetricAlarm(alarmName);
    } else {
      throw new Error(
        `Delete metric alarm operation not supported for provider ${this.config.provider}`
      );
    }
  }

  /**
   * Create log group
   */
  public createLogGroup(logGroup: LogGroup): any {
    if ('createLogGroup' in this.providerMonitoring) {
      return (this.providerMonitoring as any).createLogGroup(logGroup);
    } else {
      throw new Error(
        `Create log group operation not supported for provider ${this.config.provider}`
      );
    }
  }

  /**
   * Delete log group
   */
  public deleteLogGroup(logGroupName: string): void {
    if ('deleteLogGroup' in this.providerMonitoring) {
      (this.providerMonitoring as any).deleteLogGroup(logGroupName);
    } else {
      throw new Error(
        `Delete log group operation not supported for provider ${this.config.provider}`
      );
    }
  }

  /**
   * Create alert rule
   */
  public createAlertRule(rule: AlertRule): any {
    if ('createAlertRule' in this.providerMonitoring) {
      return (this.providerMonitoring as any).createAlertRule(rule);
    } else {
      throw new Error(
        `Create alert rule operation not supported for provider ${this.config.provider}`
      );
    }
  }

  /**
   * Delete alert rule
   */
  public deleteAlertRule(ruleName: string): void {
    if ('deleteAlertRule' in this.providerMonitoring) {
      (this.providerMonitoring as any).deleteAlertRule(ruleName);
    } else {
      throw new Error(
        `Delete alert rule operation not supported for provider ${this.config.provider}`
      );
    }
  }

  /**
   * Create alert channel
   */
  public createAlertChannel(channel: AlertChannel): any {
    if ('createAlertChannel' in this.providerMonitoring) {
      return (this.providerMonitoring as any).createAlertChannel(channel);
    } else {
      throw new Error(
        `Create alert channel operation not supported for provider ${this.config.provider}`
      );
    }
  }

  /**
   * Delete alert channel
   */
  public deleteAlertChannel(channelName: string): void {
    if ('deleteAlertChannel' in this.providerMonitoring) {
      (this.providerMonitoring as any).deleteAlertChannel(channelName);
    } else {
      throw new Error(
        `Delete alert channel operation not supported for provider ${this.config.provider}`
      );
    }
  }

  /**
   * Create dashboard
   */
  public createDashboard(dashboard: DashboardConfig): any {
    if ('createDashboard' in this.providerMonitoring) {
      return (this.providerMonitoring as any).createDashboard(dashboard);
    } else {
      throw new Error(
        `Create dashboard operation not supported for provider ${this.config.provider}`
      );
    }
  }

  /**
   * Delete dashboard
   */
  public deleteDashboard(dashboardName: string): void {
    if ('deleteDashboard' in this.providerMonitoring) {
      (this.providerMonitoring as any).deleteDashboard(dashboardName);
    } else {
      throw new Error(
        `Delete dashboard operation not supported for provider ${this.config.provider}`
      );
    }
  }

  /**
   * Add monitoring target
   */
  public addMonitoringTarget(target: MonitoringTarget): void {
    if ('addMonitoringTarget' in this.providerMonitoring) {
      (this.providerMonitoring as any).addMonitoringTarget(target);
    } else {
      throw new Error(
        `Add monitoring target operation not supported for provider ${this.config.provider}`
      );
    }
  }

  /**
   * Remove monitoring target
   */
  public removeMonitoringTarget(targetName: string): void {
    if ('removeMonitoringTarget' in this.providerMonitoring) {
      (this.providerMonitoring as any).removeMonitoringTarget(targetName);
    } else {
      throw new Error(
        `Remove monitoring target operation not supported for provider ${this.config.provider}`
      );
    }
  }

  /**
   * Put metric data
   */
  public async putMetricData(namespace: string, metricData: any[]): Promise<void> {
    if ('putMetricData' in this.providerMonitoring) {
      return (this.providerMonitoring as any).putMetricData(namespace, metricData);
    } else {
      throw new Error(
        `Put metric data operation not supported for provider ${this.config.provider}`
      );
    }
  }

  /**
   * Get metric statistics
   */
  public async getMetricStatistics(
    metricName: string,
    namespace: string,
    startTime: Date,
    endTime: Date
  ): Promise<any> {
    if ('getMetricStatistics' in this.providerMonitoring) {
      return (this.providerMonitoring as any).getMetricStatistics(
        metricName,
        namespace,
        startTime,
        endTime
      );
    } else {
      throw new Error(
        `Get metric statistics operation not supported for provider ${this.config.provider}`
      );
    }
  }

  /**
   * Put log events
   */
  public async putLogEvents(
    logGroupName: string,
    logStreamName: string,
    logEvents: any[]
  ): Promise<void> {
    if ('putLogEvents' in this.providerMonitoring) {
      return (this.providerMonitoring as any).putLogEvents(logGroupName, logStreamName, logEvents);
    } else {
      throw new Error(
        `Put log events operation not supported for provider ${this.config.provider}`
      );
    }
  }

  /**
   * Get log events
   */
  public async getLogEvents(
    logGroupName: string,
    logStreamName?: string,
    startTime?: Date,
    endTime?: Date
  ): Promise<any> {
    if ('getLogEvents' in this.providerMonitoring) {
      return (this.providerMonitoring as any).getLogEvents(
        logGroupName,
        logStreamName,
        startTime,
        endTime
      );
    } else {
      throw new Error(
        `Get log events operation not supported for provider ${this.config.provider}`
      );
    }
  }

  /**
   * Query logs
   */
  public async queryLogs(
    logGroupName: string,
    query: string,
    startTime: Date,
    endTime: Date
  ): Promise<any> {
    if ('queryLogs' in this.providerMonitoring) {
      return (this.providerMonitoring as any).queryLogs(logGroupName, query, startTime, endTime);
    } else {
      throw new Error(`Query logs operation not supported for provider ${this.config.provider}`);
    }
  }

  /**
   * Get monitoring metrics
   */
  public async getMonitoringMetrics(): Promise<any> {
    if ('getMonitoringMetrics' in this.providerMonitoring) {
      return (this.providerMonitoring as any).getMonitoringMetrics();
    } else {
      throw new Error(
        `Get monitoring metrics operation not supported for provider ${this.config.provider}`
      );
    }
  }
}
