# Monitoring and Logging Services

The Multi-Cloud CDK library provides comprehensive monitoring and logging capabilities across AWS CloudWatch, Azure Monitor, and GCP Cloud Monitoring + Cloud Logging. This unified abstraction allows you to monitor applications, infrastructure, and services consistently across all cloud providers.

## Overview

The monitoring services provide:

- **Unified API** across AWS, Azure, and GCP
- **Custom metrics** with dimensions and metadata
- **Metric alarms** with configurable thresholds and actions
- **Log aggregation** and analysis capabilities
- **Real-time alerting** with multiple notification channels
- **Interactive dashboards** with customizable widgets
- **Data export** and archival capabilities
- **Monitoring targets** for infrastructure and applications

## Supported Services

| Provider | Service | Description |
|----------|---------|-------------|
| AWS | CloudWatch | Comprehensive monitoring and logging service |
| AWS | CloudWatch Logs | Centralized log management and analysis |
| AWS | CloudWatch Alarms | Metric-based alerting and notifications |
| Azure | Azure Monitor | Unified monitoring platform for Azure resources |
| Azure | Log Analytics | Advanced log querying and analysis |
| Azure | Application Insights | Application performance monitoring |
| GCP | Cloud Monitoring | Infrastructure and application monitoring |
| GCP | Cloud Logging | Centralized logging service |
| GCP | Error Reporting | Real-time error tracking and alerting |

## Basic Usage

### Enable Monitoring

```typescript
import { Monitoring, CloudProvider, MetricUnit, MetricType } from "@raysamcdklib/multi-cloud-cdk";

const monitoring = new Monitoring(this, "production-monitoring", {
  provider: CloudProvider.AWS,
  region: "us-east-1",
  name: "production-monitoring",
  description: "Production environment monitoring",
  metrics: {
    enabled: true,
    collectionInterval: 60,
    highResolution: true
  },
  logging: {
    enabled: true
  },
  alerting: {
    enabled: true
  }
});
```

### Custom Metrics

Create and manage custom metrics for your applications:

```typescript
const monitoring = new Monitoring(this, "app-monitoring", {
  provider: CloudProvider.AWS,
  region: "us-east-1",
  name: "app-monitoring",
  metrics: {
    enabled: true,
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
        type: MetricType.GAUGE
      }
    ]
  }
});

// Create custom metric at runtime
const customMetric = monitoring.createCustomMetric({
  name: "ErrorRate",
  namespace: "MyApp/Production",
  description: "Application error rate percentage",
  unit: MetricUnit.PERCENT,
  type: MetricType.GAUGE
});
```

### Metric Alarms

Configure alarms to monitor metric thresholds:

```typescript
const alarmConfig = {
  metrics: {
    enabled: true,
    alarms: [
      {
        name: "HighResponseTime",
        description: "Alert when response time exceeds 500ms",
        metricName: "ResponseTime",
        namespace: "MyApp/Production",
        comparisonOperator: ComparisonOperator.GREATER_THAN,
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
        comparisonOperator: ComparisonOperator.LESS_THAN,
        threshold: 10,
        evaluationPeriods: 3,
        period: 300,
        statistic: MetricStatistic.SUM,
        enabled: true
      }
    ]
  }
};
```

### Logging Configuration

Set up centralized logging with retention and analysis:

```typescript
const loggingConfig = {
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
    ],
    logFilters: [
      {
        name: "error-filter",
        pattern: "[timestamp, request_id, ERROR, ...]",
        logGroupName: "/aws/lambda/my-function",
        enabled: true
      }
    ]
  }
};
```

### Alerting and Notifications

Configure alerting rules and notification channels:

```typescript
const alertingConfig = {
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
          operator: ComparisonOperator.GREATER_THAN,
          duration: 300
        },
        severity: AlertSeverity.CRITICAL,
        actions: [
          {
            type: "sns",
            target: "arn:aws:sns:us-east-1:123456789012:critical-alerts"
          }
        ],
        enabled: true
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
          webhook: "https://hooks.slack.com/services/...",
          channel: "#alerts",
          username: "CloudWatch"
        },
        enabled: true
      },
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
};
```

### Interactive Dashboards

Create custom dashboards with various widget types:

```typescript
const dashboardConfig = {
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
            title: "Error Rate"
          }
        },
        {
          name: "Log Insights",
          type: WidgetType.LOG_VIEWER,
          position: { x: 3, y: 4 },
          size: { width: 9, height: 6 },
          configuration: {
            query: "fields @timestamp, @message | filter @message like /ERROR/ | sort @timestamp desc | limit 100",
            region: "us-east-1",
            title: "Recent Errors"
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
  ]
};
```

### Monitoring Targets

Define infrastructure and application targets for monitoring:

```typescript
const monitoringTargets = {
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
    },
    {
      name: "compute-instances",
      type: MonitoringTargetType.COMPUTE_INSTANCE,
      resourceId: "i-1234567890abcdef0",
      metrics: ["CPUUtilization", "NetworkIn", "NetworkOut", "DiskReadOps", "DiskWriteOps"],
      logs: ["/var/log/application.log"],
      enabled: true
    }
  ]
};
```

## Operations

### Metric Operations

```typescript
// Put metric data
await monitoring.putMetricData("MyApp/Production", [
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

// Get metric statistics
const stats = await monitoring.getMetricStatistics(
  "ApplicationRequests",
  "MyApp/Production",
  new Date(Date.now() - 3600000), // 1 hour ago
  new Date()
);

// Create and delete alarms
const alarm = monitoring.createMetricAlarm({
  name: "NewAlarm",
  metricName: "ResponseTime",
  namespace: "MyApp/Production",
  comparisonOperator: ComparisonOperator.GREATER_THAN,
  threshold: 1000,
  evaluationPeriods: 2,
  period: 300,
  statistic: MetricStatistic.AVERAGE,
  enabled: true,
  actions: []
});

monitoring.deleteMetricAlarm("OldAlarm");
```

### Log Operations

```typescript
// Put log events
await monitoring.putLogEvents("/aws/lambda/my-function", "my-log-stream", [
  {
    timestamp: Date.now(),
    message: "Application started successfully"
  },
  {
    timestamp: Date.now(),
    message: "Processing request for user 12345"
  }
]);

// Get log events
const logEvents = await monitoring.getLogEvents(
  "/aws/lambda/my-function",
  "my-log-stream",
  new Date(Date.now() - 3600000),
  new Date()
);

// Query logs with advanced syntax
const queryResults = await monitoring.queryLogs(
  "/aws/lambda/my-function",
  "fields @timestamp, @message | filter @message like /ERROR/ | sort @timestamp desc | limit 100",
  new Date(Date.now() - 3600000),
  new Date()
);
```

### Dashboard Operations

```typescript
// Create dashboard
const dashboard = monitoring.createDashboard({
  name: "Custom Dashboard",
  description: "Custom monitoring dashboard",
  type: DashboardType.CUSTOM,
  widgets: [
    {
      name: "System Metrics",
      type: WidgetType.METRIC_EXPLORER,
      position: { x: 0, y: 0 },
      size: { width: 12, height: 8 },
      configuration: {
        metrics: ["AWS/EC2.CPUUtilization"],
        period: 300
      }
    }
  ]
});

// Delete dashboard
monitoring.deleteDashboard("Old Dashboard");
```

## Provider-Specific Features

### AWS CloudWatch

- **CloudWatch Insights** for advanced log analysis
- **X-Ray integration** for distributed tracing
- **CloudWatch Synthetics** for synthetic monitoring
- **CloudWatch Events** for event-driven monitoring
- **Custom namespaces** for application metrics

### Azure Monitor

- **KQL (Kusto Query Language)** for advanced log queries
- **Application Insights** for application performance monitoring
- **Azure Monitor Workbooks** for advanced visualizations
- **Action Groups** for flexible alerting workflows
- **Azure Monitor for containers** and VMs

### GCP Cloud Monitoring

- **MQL (Monitoring Query Language)** for metric queries
- **Error Reporting** for automatic error detection
- **Cloud Trace** for distributed tracing
- **Cloud Profiler** for application profiling
- **Uptime checks** for availability monitoring

## Best Practices

1. **Use meaningful metric names** and namespaces
2. **Set appropriate retention periods** for logs and metrics
3. **Configure proper alerting thresholds** to avoid alert fatigue
4. **Use dimensions and labels** for metric categorization
5. **Implement log sampling** for high-volume applications
6. **Set up cross-region monitoring** for global applications
7. **Use structured logging** for better analysis capabilities
8. **Monitor the monitoring system** itself for reliability

## Examples

See the [monitoring example](../examples/monitoring-example.ts) for a complete implementation demonstrating all features across AWS, Azure, and GCP.
