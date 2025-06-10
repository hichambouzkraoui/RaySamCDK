#!/usr/bin/env node
import { App, TerraformStack } from "cdktf";
import { Construct } from "constructs";
import { 
  Monitoring, 
  CloudProvider,
  MetricUnit,
  MetricType,
  ComparisonOperator as MonitoringComparisonOperator,
  MetricStatistic,
  TreatMissingData,
  AlertSeverity,
  AlertChannelType,
  DashboardType,
  WidgetType,
  MonitoringTargetType,
  ExportFormat,
  ExportFrequency,
  MonitoringNotificationType,
  MonitoringNotificationEvent,
  LogFormat,
  AggregationFunction,
  ConditionType
} from "../src";

class MonitoringStack extends TerraformStack {
  constructor(scope: Construct, id: string) {
    super(scope, id);

    // AWS CloudWatch Example
    const awsMonitoring = new Monitoring(this, "aws-monitoring", {
      provider: CloudProvider.AWS,
      region: "us-east-1",
      name: "aws-monitoring-service",
      description: "AWS CloudWatch monitoring for production environment",
      metrics: {
        enabled: true,
        collectionInterval: 60,
        highResolution: true,
        customMetrics: [
          {
            name: "ApplicationRequests",
            namespace: "MyApp/Production",
            description: "Number of application requests per minute",
            unit: MetricUnit.COUNT,
            type: MetricType.COUNTER,
            dimensions: [
              { name: "Environment", value: "production" },
              { name: "Service", value: "web-api" }
            ]
          },
          {
            name: "ResponseTime",
            namespace: "MyApp/Production",
            description: "Average response time in milliseconds",
            unit: MetricUnit.MILLISECONDS,
            type: MetricType.GAUGE,
            dimensions: [
              { name: "Environment", value: "production" },
              { name: "Endpoint", value: "/api/users" }
            ]
          }
        ],
        alarms: [
          {
            name: "HighResponseTime",
            description: "Alert when response time exceeds 500ms",
            metricName: "ResponseTime",
            namespace: "MyApp/Production",
            comparisonOperator: MonitoringComparisonOperator.GREATER_THAN,
            threshold: 500,
            evaluationPeriods: 2,
            period: 300,
            statistic: MetricStatistic.AVERAGE,
            treatMissingData: TreatMissingData.NOT_BREACHING,
            enabled: true,
            actions: [
              {
                type: "sns",
                target: "arn:aws:sns:us-east-1:123456789012:alerts"
              }
            ]
          },
          {
            name: "LowRequestVolume",
            description: "Alert when request volume is too low",
            metricName: "ApplicationRequests",
            namespace: "MyApp/Production",
            comparisonOperator: MonitoringComparisonOperator.LESS_THAN,
            threshold: 10,
            evaluationPeriods: 3,
            period: 300,
            statistic: MetricStatistic.SUM,
            treatMissingData: TreatMissingData.BREACHING,
            enabled: true,
            actions: [
              {
                type: "sns",
                target: "arn:aws:sns:us-east-1:123456789012:alerts"
              }
            ]
          }
        ]
      },
      logging: {
        enabled: true,
        logGroups: [
          {
            name: "/aws/lambda/my-function",
            description: "Lambda function logs",
            retentionInDays: 30,
            kmsKeyId: "arn:aws:kms:us-east-1:123456789012:key/12345678-1234-1234-1234-123456789012"
          },
          {
            name: "/aws/apigateway/my-api",
            description: "API Gateway access logs",
            retentionInDays: 90
          }
        ],
        logStreams: [
          {
            name: "application-logs",
            logGroupName: "/aws/lambda/my-function",
            description: "Application log stream"
          }
        ]
      },
      alerting: {
        enabled: true,
        rules: [
          {
            name: "CriticalErrorRate",
            description: "Alert on critical error rate",
            condition: {
              type: ConditionType.METRIC,
              query: "SELECT AVG(ErrorRate) FROM SCHEMA(\"AWS/ApplicationELB\", LoadBalancer) WHERE LoadBalancer = 'my-alb'",
              threshold: 5,
              operator: MonitoringComparisonOperator.GREATER_THAN,
              duration: 300
            },
            severity: AlertSeverity.CRITICAL,
            actions: [
              {
                type: "sns",
                target: "arn:aws:sns:us-east-1:123456789012:critical-alerts"
              }
            ],
            enabled: true,
            tags: {
              Team: "platform",
              Environment: "production"
            }
          }
        ],
        channels: [
          {
            name: "email-alerts",
            type: AlertChannelType.EMAIL,
            configuration: {
              recipients: ["ops-team@example.com", "on-call@example.com"],
              subject: "Production Alert: {{alarm.name}}"
            },
            enabled: true
          },
          {
            name: "slack-alerts",
            type: AlertChannelType.SLACK,
            configuration: {
              webhook: "https://hooks.slack.com/services/T00000000/B00000000/XXXXXXXXXXXXXXXXXXXXXXXX",
              channel: "#alerts",
              username: "CloudWatch"
            },
            enabled: true
          }
        ]
      },
      dashboards: [
        {
          name: "Production Overview",
          description: "Production environment monitoring dashboard",
          type: DashboardType.STANDARD,
          widgets: [
            {
              name: "Request Volume",
              type: WidgetType.LINE_CHART,
              position: { x: 0, y: 0 },
              size: { width: 6, height: 4 },
              configuration: {
                metrics: [
                  ["MyApp/Production", "ApplicationRequests", "Environment", "production"]
                ],
                period: 300,
                stat: "Sum",
                region: "us-east-1",
                title: "Request Volume"
              }
            },
            {
              name: "Response Time",
              type: WidgetType.LINE_CHART,
              position: { x: 6, y: 0 },
              size: { width: 6, height: 4 },
              configuration: {
                metrics: [
                  ["MyApp/Production", "ResponseTime", "Environment", "production"]
                ],
                period: 300,
                stat: "Average",
                region: "us-east-1",
                title: "Average Response Time"
              }
            },
            {
              name: "Error Rate",
              type: WidgetType.GAUGE,
              position: { x: 0, y: 4 },
              size: { width: 3, height: 3 },
              configuration: {
                metrics: [
                  ["AWS/ApplicationELB", "HTTPCode_Target_5XX_Count", "LoadBalancer", "my-alb"]
                ],
                period: 300,
                stat: "Sum",
                region: "us-east-1",
                title: "Error Rate"
              }
            }
          ],
          refreshInterval: 300,
          timeRange: {
            start: "-PT1H",
            end: "PT0H",
            relative: "1h"
          }
        }
      ],
      targets: [
        {
          name: "web-application",
          type: MonitoringTargetType.APPLICATION,
          resourceId: "arn:aws:elasticloadbalancing:us-east-1:123456789012:loadbalancer/app/my-alb/50dc6c495c0c9188",
          metrics: ["RequestCount", "TargetResponseTime", "HTTPCode_Target_5XX_Count"],
          logs: ["/aws/applicationelb/my-alb"],
          enabled: true
        },
        {
          name: "database-cluster",
          type: MonitoringTargetType.DATABASE,
          resourceId: "arn:aws:rds:us-east-1:123456789012:cluster:my-aurora-cluster",
          metrics: ["DatabaseConnections", "CPUUtilization", "ReadLatency", "WriteLatency"],
          enabled: true
        }
      ],
      retention: {
        metricsRetentionDays: 90,
        logsRetentionDays: 30
      },
      export: {
        enabled: true,
        destinations: [
          {
            name: "s3-export",
            type: "s3" as any,
            configuration: {
              bucket: "monitoring-exports-bucket",
              prefix: "cloudwatch-exports/"
            }
          }
        ],
        format: ExportFormat.JSON,
        frequency: ExportFrequency.DAILY,
        compression: true,
        encryption: {
          enabled: true,
          keyId: "arn:aws:kms:us-east-1:123456789012:key/12345678-1234-1234-1234-123456789012"
        }
      },
      notifications: [
        {
          name: "export-completion",
          type: MonitoringNotificationType.EMAIL,
          target: "data-team@example.com",
          events: [MonitoringNotificationEvent.SYSTEM_ERROR],
          enabled: true
        }
      ],
      tags: {
        Environment: "production",
        Team: "platform",
        Project: "monitoring"
      }
    });

    // Azure Monitor Example
    const azureMonitoring = new Monitoring(this, "azure-monitoring", {
      provider: CloudProvider.AZURE,
      region: "East US",
      name: "azure-monitoring-service",
      description: "Azure Monitor for production environment",
      metrics: {
        enabled: true,
        collectionInterval: 60,
        customMetrics: [
          {
            name: "CustomRequestCount",
            namespace: "MyApp.Production",
            description: "Custom request count metric",
            unit: MetricUnit.COUNT,
            type: MetricType.COUNTER
          }
        ],
        alarms: [
          {
            name: "HighCPUUsage",
            description: "Alert when CPU usage exceeds 80%",
            metricName: "Percentage CPU",
            namespace: "Microsoft.Compute/virtualMachines",
            comparisonOperator: MonitoringComparisonOperator.GREATER_THAN,
            threshold: 80,
            evaluationPeriods: 2,
            period: 300,
            statistic: MetricStatistic.AVERAGE,
            enabled: true,
            actions: [
              {
                type: "action-group",
                target: "/subscriptions/sub-id/resourceGroups/rg/providers/Microsoft.Insights/actionGroups/alerts"
              }
            ]
          }
        ]
      },
      logging: {
        enabled: true,
        logGroups: [
          {
            name: "application-insights",
            description: "Application Insights workspace",
            retentionInDays: 90
          }
        ]
      },
      alerting: {
        enabled: true,
        channels: [
          {
            name: "teams-alerts",
            type: AlertChannelType.TEAMS,
            configuration: {
              webhook: "https://outlook.office.com/webhook/...",
              title: "Azure Alert"
            },
            enabled: true
          }
        ]
      },
      dashboards: [
        {
          name: "Azure Production Dashboard",
          description: "Azure production monitoring",
          type: DashboardType.STANDARD,
          widgets: [
            {
              name: "VM Performance",
              type: WidgetType.LINE_CHART,
              position: { x: 0, y: 0 },
              size: { width: 12, height: 6 },
              configuration: {
                resourceType: "Microsoft.Compute/virtualMachines",
                metricName: "Percentage CPU"
              }
            }
          ]
        }
      ]
    });

    // GCP Cloud Monitoring Example
    const gcpMonitoring = new Monitoring(this, "gcp-monitoring", {
      provider: CloudProvider.GCP,
      region: "us-central1",
      name: "gcp-monitoring-service",
      description: "GCP Cloud Monitoring for production environment",
      metrics: {
        enabled: true,
        collectionInterval: 60,
        customMetrics: [
          {
            name: "custom.googleapis.com/application/request_count",
            namespace: "custom.googleapis.com",
            description: "Application request count",
            unit: MetricUnit.COUNT,
            type: MetricType.COUNTER
          }
        ]
      },
      logging: {
        enabled: true,
        logGroups: [
          {
            name: "application-logs",
            description: "Application log sink",
            retentionInDays: 30
          }
        ]
      },
      alerting: {
        enabled: true,
        channels: [
          {
            name: "pagerduty-alerts",
            type: AlertChannelType.PAGERDUTY,
            configuration: {
              serviceKey: "your-pagerduty-service-key"
            },
            enabled: true
          }
        ]
      }
    });

    // Output monitoring information
    console.log("\n=== Monitoring Services ===");
    
    const awsOutput = awsMonitoring.getMonitoringOutput();
    console.log(`\nAWS CloudWatch: ${awsOutput.monitoringUrl}`);
    console.log(`Metrics: ${awsOutput.metrics?.enabled ? 'Enabled' : 'Disabled'}`);
    console.log(`Logging: ${awsOutput.logging?.enabled ? 'Enabled' : 'Disabled'}`);
    console.log(`Alerting: ${awsOutput.alerting?.enabled ? 'Enabled' : 'Disabled'}`);
    console.log(`Dashboards: ${awsOutput.dashboards?.length || 0}`);

    const azureOutput = azureMonitoring.getMonitoringOutput();
    console.log(`\nAzure Monitor: ${azureOutput.monitoringUrl}`);
    console.log(`Metrics: ${azureOutput.metrics?.enabled ? 'Enabled' : 'Disabled'}`);
    console.log(`Logging: ${azureOutput.logging?.enabled ? 'Enabled' : 'Disabled'}`);
    console.log(`Alerting: ${azureOutput.alerting?.enabled ? 'Enabled' : 'Disabled'}`);

    const gcpOutput = gcpMonitoring.getMonitoringOutput();
    console.log(`\nGCP Cloud Monitoring: ${gcpOutput.monitoringUrl}`);
    console.log(`Metrics: ${gcpOutput.metrics?.enabled ? 'Enabled' : 'Disabled'}`);
    console.log(`Logging: ${gcpOutput.logging?.enabled ? 'Enabled' : 'Disabled'}`);
    console.log(`Alerting: ${gcpOutput.alerting?.enabled ? 'Enabled' : 'Disabled'}`);

    // Demonstrate monitoring operations
    this.demonstrateMonitoringOperations(awsMonitoring, azureMonitoring, gcpMonitoring);
  }

  private async demonstrateMonitoringOperations(
    awsMonitoring: Monitoring, 
    azureMonitoring: Monitoring, 
    gcpMonitoring: Monitoring
  ) {
    console.log("\n=== Monitoring Operations Demo ===");

    try {
      // Put metric data
      await awsMonitoring.putMetricData("MyApp/Production", [
        {
          MetricName: "ApplicationRequests",
          Value: 150,
          Unit: "Count",
          Timestamp: new Date(),
          Dimensions: [
            { Name: "Environment", Value: "production" }
          ]
        }
      ]);
      console.log("✅ AWS: Put metric data");

      // Get metric statistics
      const stats = await awsMonitoring.getMetricStatistics(
        "ApplicationRequests",
        "MyApp/Production",
        new Date(Date.now() - 3600000), // 1 hour ago
        new Date()
      );
      console.log(`📊 AWS: Retrieved metric statistics: ${stats.datapoints?.length || 0} data points`);

      // Query logs
      const logResults = await azureMonitoring.queryLogs(
        "application-insights",
        "requests | where timestamp > ago(1h) | summarize count() by bin(timestamp, 5m)",
        new Date(Date.now() - 3600000),
        new Date()
      );
      console.log(`📋 Azure: Log query results: ${logResults.tables?.[0]?.rows?.length || 0} rows`);

      // Create custom metric
      const customMetric = gcpMonitoring.createCustomMetric({
        name: "custom.googleapis.com/application/error_rate",
        namespace: "custom.googleapis.com",
        description: "Application error rate",
        unit: MetricUnit.PERCENT,
        type: MetricType.GAUGE
      });
      console.log(`📈 GCP: Created custom metric: ${customMetric.metricName}`);

      // Create dashboard
      const dashboard = awsMonitoring.createDashboard({
        name: "Runtime Dashboard",
        description: "Runtime monitoring dashboard",
        type: DashboardType.CUSTOM,
        widgets: [
          {
            name: "Live Metrics",
            type: WidgetType.METRIC_EXPLORER,
            position: { x: 0, y: 0 },
            size: { width: 12, height: 8 },
            configuration: {
              metrics: ["MyApp/Production.ApplicationRequests"],
              period: 60
            }
          }
        ]
      });
      console.log(`📊 AWS: Created dashboard: ${dashboard.dashboardName}`);

      // Get monitoring metrics
      const awsMetrics = await awsMonitoring.getMonitoringMetrics();
      console.log(`📈 AWS Monitoring metrics: ${JSON.stringify(awsMetrics, null, 2)}`);

    } catch (error) {
      console.error(`❌ Error in monitoring operations: ${error}`);
    }
  }
}

const app = new App();
new MonitoringStack(app, "monitoring-example");
app.synth();
