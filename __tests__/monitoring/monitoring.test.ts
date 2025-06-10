// Copyright (c) HashiCorp, Inc
// SPDX-License-Identifier: MPL-2.0

import { Testing } from "cdktf";
import "cdktf/lib/testing/adapters/jest";
import {
  Monitoring,
  CloudProvider,
} from "../../src";

describe("Monitoring", () => {
  describe("AWS CloudWatch", () => {
    it("should create basic AWS CloudWatch alarm", () => {
      const synth = Testing.synthScope((scope) => {
        new Monitoring(scope, "test-aws-cloudwatch-alarm", {
          provider: CloudProvider.AWS,
          region: "us-east-1",
          resourceType: "alarm",
          name: "high-cpu-alarm",
          description: "Alarm for high CPU utilization",
          metricName: "CPUUtilization",
          namespace: "AWS/EC2",
          statistic: "Average",
          period: 300,
          evaluationPeriods: 2,
          threshold: 80,
          comparisonOperator: "GreaterThanThreshold",
          alarmActions: [
            "arn:aws:sns:us-east-1:123456789012:high-cpu-notifications",
          ],
          dimensions: {
            InstanceId: "i-1234567890abcdef0",
          },
        });
      });

      expect(synth).toBeDefined();
    });

    it("should create AWS CloudWatch dashboard", () => {
      const synth = Testing.synthScope((scope) => {
        new Monitoring(scope, "test-aws-cloudwatch-dashboard", {
          provider: CloudProvider.AWS,
          region: "us-east-1",
          resourceType: "dashboard",
          name: "application-dashboard",
          dashboardBody: JSON.stringify({
            widgets: [
              {
                type: "metric",
                x: 0,
                y: 0,
                width: 12,
                height: 6,
                properties: {
                  metrics: [
                    ["AWS/EC2", "CPUUtilization", "InstanceId", "i-1234567890abcdef0"],
                    [".", "NetworkIn", ".", "."],
                    [".", "NetworkOut", ".", "."],
                  ],
                  period: 300,
                  stat: "Average",
                  region: "us-east-1",
                  title: "EC2 Instance Metrics",
                },
              },
              {
                type: "log",
                x: 0,
                y: 6,
                width: 24,
                height: 6,
                properties: {
                  query: "SOURCE '/aws/lambda/my-function' | fields @timestamp, @message | sort @timestamp desc | limit 20",
                  region: "us-east-1",
                  title: "Recent Lambda Logs",
                },
              },
            ],
          }),
        });
      });

      expect(synth).toBeDefined();
    });

    it("should create AWS CloudWatch log group", () => {
      const synth = Testing.synthScope((scope) => {
        new Monitoring(scope, "test-aws-cloudwatch-logs", {
          provider: CloudProvider.AWS,
          region: "us-east-1",
          resourceType: "logGroup",
          name: "/aws/lambda/my-function",
          retentionInDays: 14,
          kmsKeyId: "arn:aws:kms:us-east-1:123456789012:key/12345678-1234-1234-1234-123456789012",
          logGroupClass: "STANDARD",
          tags: {
            Environment: "production",
            Application: "web-app",
          },
        });
      });

      expect(synth).toBeDefined();
    });

    it("should create AWS CloudWatch composite alarm", () => {
      const synth = Testing.synthScope((scope) => {
        new Monitoring(scope, "test-aws-composite-alarm", {
          provider: CloudProvider.AWS,
          region: "us-east-1",
          resourceType: "compositeAlarm",
          name: "application-health-alarm",
          description: "Composite alarm for overall application health",
          alarmRule: "(ALARM(high-cpu-alarm) OR ALARM(high-memory-alarm)) AND ALARM(low-disk-space-alarm)",
          actionsEnabled: true,
          alarmActions: [
            "arn:aws:sns:us-east-1:123456789012:critical-alerts",
          ],
          okActions: [
            "arn:aws:sns:us-east-1:123456789012:recovery-notifications",
          ],
          actionsSuppressor: {
            alarm: "maintenance-mode-alarm",
            extensionPeriod: 300,
            waitPeriod: 60,
          },
        });
      });

      expect(synth).toBeDefined();
    });
  });

  describe("Azure Monitor", () => {
    it("should create basic Azure Monitor metric alert", () => {
      const synth = Testing.synthScope((scope) => {
        new Monitoring(scope, "test-azure-metric-alert", {
          provider: CloudProvider.AZURE,
          region: "East US",
          resourceType: "metricAlert",
          name: "vm-cpu-alert",
          description: "Alert for high VM CPU usage",
          severity: 2,
          enabled: true,
          scopes: [
            "/subscriptions/sub-id/resourceGroups/rg-compute/providers/Microsoft.Compute/virtualMachines/vm-web-01",
          ],
          criteria: {
            allOf: [
              {
                metricName: "Percentage CPU",
                metricNamespace: "Microsoft.Compute/virtualMachines",
                operator: "GreaterThan",
                threshold: 80,
                timeAggregation: "Average",
                dimensions: [],
              },
            ],
          },
          evaluationFrequency: "PT1M",
          windowSize: "PT5M",
          actionGroups: [
            "/subscriptions/sub-id/resourceGroups/rg-monitoring/providers/Microsoft.Insights/actionGroups/critical-alerts",
          ],
          tags: {
            environment: "production",
            team: "infrastructure",
          },
        });
      });

      expect(synth).toBeDefined();
    });

    it("should create Azure Monitor log analytics workspace", () => {
      const synth = Testing.synthScope((scope) => {
        new Monitoring(scope, "test-azure-log-analytics", {
          provider: CloudProvider.AZURE,
          region: "East US",
          resourceType: "logAnalyticsWorkspace",
          name: "prod-log-analytics",
          sku: "PerGB2018",
          retentionInDays: 90,
          dailyQuotaGb: 10,
          publicNetworkAccessForIngestion: "Enabled",
          publicNetworkAccessForQuery: "Enabled",
          internetIngestionEnabled: true,
          internetQueryEnabled: true,
          reservationCapacityInGb: 100,
          solutions: [
            {
              solutionType: "SecurityCenterFree",
              publisher: "Microsoft",
              product: "OMSGallery/SecurityCenterFree",
            },
            {
              solutionType: "Updates",
              publisher: "Microsoft",
              product: "OMSGallery/Updates",
            },
          ],
          tags: {
            environment: "production",
            purpose: "centralized-logging",
          },
        });
      });

      expect(synth).toBeDefined();
    });

    it("should create Azure Monitor application insights", () => {
      const synth = Testing.synthScope((scope) => {
        new Monitoring(scope, "test-azure-app-insights", {
          provider: CloudProvider.AZURE,
          region: "East US",
          resourceType: "applicationInsights",
          name: "web-app-insights",
          applicationType: "web",
          workspaceId: "/subscriptions/sub-id/resourceGroups/rg-monitoring/providers/Microsoft.OperationalInsights/workspaces/prod-log-analytics",
          samplingPercentage: 100,
          retentionInDays: 90,
          dailyDataCapInGb: 5,
          dailyDataCapNotificationsDisabled: false,
          publicNetworkAccessForIngestion: "Enabled",
          publicNetworkAccessForQuery: "Enabled",
          internetIngestionEnabled: true,
          internetQueryEnabled: true,
          localAuthenticationDisabled: false,
          continuousExport: [
            {
              destinationType: "Blob",
              destinationAddress: "https://storage.blob.core.windows.net/telemetry",
              documentTypes: [
                "Request",
                "Event",
                "Exception",
                "Metric",
                "PageView",
                "PerformanceCounter",
                "Dependency",
              ],
            },
          ],
          tags: {
            environment: "production",
            application: "web-frontend",
          },
        });
      });

      expect(synth).toBeDefined();
    });

    it("should create Azure Monitor action group", () => {
      const synth = Testing.synthScope((scope) => {
        new Monitoring(scope, "test-azure-action-group", {
          provider: CloudProvider.AZURE,
          region: "East US",
          resourceType: "actionGroup",
          name: "critical-alerts",
          shortName: "critical",
          enabled: true,
          emailReceivers: [
            {
              name: "admin-email",
              emailAddress: "admin@company.com",
              useCommonAlertSchema: true,
            },
          ],
          smsReceivers: [
            {
              name: "admin-sms",
              countryCode: "1",
              phoneNumber: "5551234567",
            },
          ],
          webhookReceivers: [
            {
              name: "slack-webhook",
              serviceUri: "https://hooks.slack.com/services/T00000000/B00000000/XXXXXXXXXXXXXXXXXXXXXXXX",
              useCommonAlertSchema: true,
            },
          ],
          azureFunctionReceivers: [
            {
              name: "alert-processor",
              functionAppResourceId: "/subscriptions/sub-id/resourceGroups/rg-functions/providers/Microsoft.Web/sites/alert-processor",
              functionName: "ProcessAlert",
              httpTriggerUrl: "https://alert-processor.azurewebsites.net/api/ProcessAlert",
              useCommonAlertSchema: true,
            },
          ],
          logicAppReceivers: [
            {
              name: "incident-creator",
              resourceId: "/subscriptions/sub-id/resourceGroups/rg-logic/providers/Microsoft.Logic/workflows/incident-creator",
              callbackUrl: "https://prod-00.eastus.logic.azure.com:443/workflows/xxx/triggers/manual/paths/invoke",
              useCommonAlertSchema: true,
            },
          ],
        });
      });

      expect(synth).toBeDefined();
    });
  });

  describe("GCP Cloud Monitoring", () => {
    it("should create basic GCP monitoring alert policy", () => {
      const synth = Testing.synthScope((scope) => {
        new Monitoring(scope, "test-gcp-alert-policy", {
          provider: CloudProvider.GCP,
          region: "us-central1",
          resourceType: "alertPolicy",
          name: "high-cpu-alert",
          displayName: "High CPU Usage Alert",
          documentation: {
            content: "This alert fires when CPU usage exceeds 80% for 5 minutes",
            mimeType: "text/markdown",
          },
          conditions: [
            {
              displayName: "CPU usage condition",
              conditionThreshold: {
                filter: 'resource.type="gce_instance" AND metric.type="compute.googleapis.com/instance/cpu/utilization"',
                comparison: "COMPARISON_GREATER_THAN",
                thresholdValue: 0.8,
                duration: "300s",
                aggregations: [
                  {
                    alignmentPeriod: "60s",
                    perSeriesAligner: "ALIGN_MEAN",
                    crossSeriesReducer: "REDUCE_MEAN",
                    groupByFields: ["resource.label.instance_id"],
                  },
                ],
                trigger: {
                  count: 1,
                },
              },
            },
          ],
          combiner: "OR",
          enabled: true,
          notificationChannels: [
            "projects/my-project/notificationChannels/12345678901234567890",
          ],
          alertStrategy: {
            autoClose: "1800s",
            notificationRateLimit: {
              period: "300s",
            },
          },
          severity: "ERROR",
        });
      });

      expect(synth).toBeDefined();
    });

    it("should create GCP monitoring dashboard", () => {
      const synth = Testing.synthScope((scope) => {
        new Monitoring(scope, "test-gcp-dashboard", {
          provider: CloudProvider.GCP,
          region: "us-central1",
          resourceType: "dashboard",
          name: "infrastructure-dashboard",
          displayName: "Infrastructure Monitoring Dashboard",
          mosaicLayout: {
            tiles: [
              {
                width: 6,
                height: 4,
                widget: {
                  title: "CPU Utilization",
                  xyChart: {
                    dataSets: [
                      {
                        timeSeriesQuery: {
                          timeSeriesFilter: {
                            filter: 'resource.type="gce_instance" AND metric.type="compute.googleapis.com/instance/cpu/utilization"',
                            aggregation: {
                              alignmentPeriod: "60s",
                              perSeriesAligner: "ALIGN_MEAN",
                              crossSeriesReducer: "REDUCE_MEAN",
                              groupByFields: ["resource.label.instance_id"],
                            },
                          },
                        },
                        plotType: "LINE",
                        targetAxis: "Y1",
                      },
                    ],
                    timeshiftDuration: "0s",
                    yAxis: {
                      label: "CPU Utilization",
                      scale: "LINEAR",
                    },
                  },
                },
              },
              {
                width: 6,
                height: 4,
                xPos: 6,
                widget: {
                  title: "Memory Usage",
                  xyChart: {
                    dataSets: [
                      {
                        timeSeriesQuery: {
                          timeSeriesFilter: {
                            filter: 'resource.type="gce_instance" AND metric.type="compute.googleapis.com/instance/memory/utilization"',
                            aggregation: {
                              alignmentPeriod: "60s",
                              perSeriesAligner: "ALIGN_MEAN",
                              crossSeriesReducer: "REDUCE_MEAN",
                              groupByFields: ["resource.label.instance_id"],
                            },
                          },
                        },
                        plotType: "STACKED_AREA",
                        targetAxis: "Y1",
                      },
                    ],
                    yAxis: {
                      label: "Memory Usage",
                      scale: "LINEAR",
                    },
                  },
                },
              },
            ],
          },
          labels: {
            environment: "production",
            team: "sre",
          },
        });
      });

      expect(synth).toBeDefined();
    });

    it("should create GCP monitoring notification channel", () => {
      const synth = Testing.synthScope((scope) => {
        new Monitoring(scope, "test-gcp-notification-channel", {
          provider: CloudProvider.GCP,
          region: "us-central1",
          resourceType: "notificationChannel",
          name: "email-notifications",
          displayName: "Email Notifications",
          description: "Email notifications for critical alerts",
          type: "email",
          labels: {
            email_address: "alerts@company.com",
          },
          userLabels: {
            team: "sre",
            environment: "production",
          },
          enabled: true,
          forceDelete: false,
        });
      });

      expect(synth).toBeDefined();
    });

    it("should create GCP monitoring uptime check", () => {
      const synth = Testing.synthScope((scope) => {
        new Monitoring(scope, "test-gcp-uptime-check", {
          provider: CloudProvider.GCP,
          region: "us-central1",
          resourceType: "uptimeCheck",
          name: "website-uptime-check",
          displayName: "Website Uptime Check",
          monitoredResource: {
            type: "uptime_url",
            labels: {
              project_id: "my-project",
              host: "example.com",
            },
          },
          httpCheck: {
            path: "/health",
            port: 443,
            useSsl: true,
            validateSsl: true,
            requestMethod: "GET",
            contentType: "URL_ENCODED",
            headers: {
              "User-Agent": "GoogleStackdriverMonitoring-UptimeChecks",
            },
            acceptedResponseStatusCodes: [
              {
                statusClass: "STATUS_CLASS_2XX",
              },
            ],
          },
          period: "60s",
          timeout: "10s",
          contentMatchers: [
            {
              content: "OK",
              matcher: "CONTAINS_STRING",
            },
          ],
          checkerType: "STATIC_IP_CHECKERS",
          selectedRegions: [
            "USA",
            "EUROPE",
            "ASIA_PACIFIC",
          ],
        });
      });

      expect(synth).toBeDefined();
    });
  });

  describe("Validation", () => {
    it("should throw error for invalid resource name", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new Monitoring(scope, "test-invalid-name", {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            resourceType: "alarm",
            name: "invalid..alarm..name",
            description: "Test alarm",
            metricName: "CPUUtilization",
            namespace: "AWS/EC2",
            statistic: "Average",
            period: 300,
            evaluationPeriods: 2,
            threshold: 80,
            comparisonOperator: "GreaterThanThreshold",
          });
        });
      }).toThrow("Resource name must contain only alphanumeric characters, hyphens, and underscores");
    });

    it("should throw error for missing resource name", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new Monitoring(scope, "test-missing-name", {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            resourceType: "alarm",
            name: "",
            description: "Test alarm",
            metricName: "CPUUtilization",
            namespace: "AWS/EC2",
            statistic: "Average",
            period: 300,
            evaluationPeriods: 2,
            threshold: 80,
            comparisonOperator: "GreaterThanThreshold",
          });
        });
      }).toThrow("Resource name is required");
    });

    it("should throw error for invalid resource type", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new Monitoring(scope, "test-invalid-type", {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            resourceType: "invalid-type",
            name: "test-resource",
          });
        });
      }).toThrow("Unsupported resource type");
    });

    it("should validate alarm threshold", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new Monitoring(scope, "test-invalid-threshold", {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            resourceType: "alarm",
            name: "test-alarm",
            description: "Test alarm",
            metricName: "CPUUtilization",
            namespace: "AWS/EC2",
            statistic: "Average",
            period: 300,
            evaluationPeriods: 2,
            threshold: -10, // Invalid negative threshold
            comparisonOperator: "GreaterThanThreshold",
          });
        });
      }).toThrow("Threshold must be a positive number");
    });

    it("should validate evaluation periods", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new Monitoring(scope, "test-invalid-periods", {
            provider: CloudProvider.AWS,
            region: "us-east-1",
            resourceType: "alarm",
            name: "test-alarm",
            description: "Test alarm",
            metricName: "CPUUtilization",
            namespace: "AWS/EC2",
            statistic: "Average",
            period: 300,
            evaluationPeriods: 0, // Invalid
            threshold: 80,
            comparisonOperator: "GreaterThanThreshold",
          });
        });
      }).toThrow("Evaluation periods must be greater than 0");
    });

    it("should validate Azure severity level", () => {
      expect(() => {
        Testing.synthScope((scope) => {
          new Monitoring(scope, "test-invalid-severity", {
            provider: CloudProvider.AZURE,
            region: "East US",
            resourceType: "metricAlert",
            name: "test-alert",
            description: "Test alert",
            severity: 5, // Invalid severity level
            enabled: true,
            scopes: ["/subscriptions/sub-id/resourceGroups/rg/providers/Microsoft.Compute/virtualMachines/vm"],
            criteria: {
              allOf: [
                {
                  metricName: "Percentage CPU",
                  metricNamespace: "Microsoft.Compute/virtualMachines",
                  operator: "GreaterThan",
                  threshold: 80,
                  timeAggregation: "Average",
                  dimensions: [],
                },
              ],
            },
            evaluationFrequency: "PT1M",
            windowSize: "PT5M",
          });
        });
      }).toThrow("Severity must be between 0 and 4");
    });
  });

  describe("Cross-Provider Consistency", () => {
    it("should maintain consistent interface across providers", () => {
      const configs = [
        {
          provider: CloudProvider.AWS,
          region: "us-east-1",
          resourceType: "alarm",
          name: "aws-cpu-alarm",
          description: "AWS CPU alarm",
          metricName: "CPUUtilization",
          namespace: "AWS/EC2",
          statistic: "Average",
          period: 300,
          evaluationPeriods: 2,
          threshold: 80,
          comparisonOperator: "GreaterThanThreshold",
        },
        {
          provider: CloudProvider.AZURE,
          region: "East US",
          resourceType: "metricAlert",
          name: "azure-cpu-alert",
          description: "Azure CPU alert",
          severity: 2,
          enabled: true,
          scopes: ["/subscriptions/sub-id/resourceGroups/rg/providers/Microsoft.Compute/virtualMachines/vm"],
          criteria: {
            allOf: [
              {
                metricName: "Percentage CPU",
                metricNamespace: "Microsoft.Compute/virtualMachines",
                operator: "GreaterThan",
                threshold: 80,
                timeAggregation: "Average",
                dimensions: [],
              },
            ],
          },
          evaluationFrequency: "PT1M",
          windowSize: "PT5M",
        },
        {
          provider: CloudProvider.GCP,
          region: "us-central1",
          resourceType: "alertPolicy",
          name: "gcp-cpu-alert",
          displayName: "GCP CPU Alert",
          conditions: [
            {
              displayName: "CPU condition",
              conditionThreshold: {
                filter: 'resource.type="gce_instance" AND metric.type="compute.googleapis.com/instance/cpu/utilization"',
                comparison: "COMPARISON_GREATER_THAN",
                thresholdValue: 0.8,
                duration: "300s",
                aggregations: [
                  {
                    alignmentPeriod: "60s",
                    perSeriesAligner: "ALIGN_MEAN",
                    crossSeriesReducer: "REDUCE_MEAN",
                  },
                ],
              },
            },
          ],
          combiner: "OR",
          enabled: true,
        },
      ];

      configs.forEach((config, index) => {
        const synth = Testing.synthScope((scope) => {
          return new Monitoring(scope, `test-monitoring-${index}`, config);
        });

        expect(synth).toBeDefined();
      });
    });
  });
});
