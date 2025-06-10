#!/usr/bin/env node
import { App, TerraformStack } from "cdktf";
import { Construct } from "constructs";
import { 
  Security, 
  CloudProvider, 
  SecurityType,
  SecretStoreType,
  SecretTemplateType,
  SecretType,
  SecretFormat,
  SecretBackupFrequency,
  SecretComplianceStandard,
  SecretNotificationType,
  SecretNotificationEvent,
  PolicyEffect
} from "../src";

class SecretsManagementStack extends TerraformStack {
  constructor(scope: Construct, id: string) {
    super(scope, id);

    // AWS Secrets Manager Example
    const awsSecretsManagement = new Security(this, "aws-secrets-management", {
      provider: CloudProvider.AWS,
      region: "us-east-1",
      name: "aws-secrets-management",
      securityType: SecurityType.IAM_USER,
      secretsManagement: {
        enabled: true,
        secretStores: [
          {
            name: "production-secrets-store",
            description: "Production environment secrets store",
            storeType: SecretStoreType.AWS_SECRETS_MANAGER,
            encryptionConfig: {
              enabled: true,
              keyId: "alias/aws/secretsmanager"
            },
            backupEnabled: true,
            tags: {
              Environment: "production",
              Team: "platform"
            }
          }
        ],
        secrets: [
          {
            name: "database-credentials",
            description: "Production database credentials",
            secretType: SecretType.DATABASE_CREDENTIALS,
            format: SecretFormat.JSON,
            versioning: {
              enabled: true,
              maxVersions: 10,
              autoCleanup: true
            },
            autoRotation: {
              enabled: true,
              intervalDays: 30,
              rotationFunction: "arn:aws:lambda:us-east-1:123456789012:function:rotate-db-secret",
              automaticRotation: true
            },
            notifications: [
              {
                type: SecretNotificationType.EMAIL,
                target: "security@example.com",
                events: [
                  SecretNotificationEvent.ROTATED,
                  SecretNotificationEvent.ROTATION_FAILED,
                  SecretNotificationEvent.EXPIRING_SOON
                ]
              }
            ],
            replication: [
              {
                region: "us-west-2",
                mode: "asynchronous" as any,
                enabled: true
              }
            ],
            backup: {
              enabled: true,
              frequency: SecretBackupFrequency.DAILY,
              retentionDays: 30,
              crossRegion: true
            },
            compliance: [
              {
                standard: SecretComplianceStandard.SOC_2,
                required: true
              },
              {
                standard: SecretComplianceStandard.PCI_DSS,
                required: true
              }
            ]
          },
          {
            name: "api-keys",
            description: "Third-party API keys",
            secretType: SecretType.API_KEY,
            format: SecretFormat.KEY_VALUE,
            expirationConfig: {
              enabled: true,
              warningDays: 30,
              autoRenewal: false
            }
          }
        ],
        secretTemplates: [
          {
            name: "database-credentials-template",
            description: "Template for database credentials",
            templateType: SecretTemplateType.DATABASE_CREDENTIALS,
            schema: {
              type: "object",
              properties: {
                username: { type: "string", description: "Database username" },
                password: { type: "string", description: "Database password" },
                host: { type: "string", description: "Database host" },
                port: { type: "number", description: "Database port" },
                database: { type: "string", description: "Database name" }
              },
              required: ["username", "password", "host"],
              additionalProperties: false
            },
            requiredFields: ["username", "password", "host"],
            optionalFields: ["port", "database"],
            validation: [
              {
                name: "password-complexity",
                type: "complexity" as any,
                configuration: {
                  minLength: 12,
                  requireUppercase: true,
                  requireNumbers: true,
                  requireSpecialChars: true
                },
                errorMessage: "Password must meet complexity requirements"
              }
            ]
          }
        ],
        rotationConfig: {
          enabled: true,
          defaultIntervalDays: 90,
          rotationWindow: {
            startTime: "02:00",
            durationHours: 4,
            timeZone: "UTC",
            daysOfWeek: [0, 6] // Sunday and Saturday
          },
          notifications: [
            {
              type: "email",
              target: "security-team@example.com",
              events: ["rotation-started" as any, "rotation-completed" as any, "rotation-failed" as any]
            }
          ],
          failureHandling: {
            retryAttempts: 3,
            retryDelayMinutes: 30,
            rollbackOnFailure: true,
            notifyOnFailure: true
          }
        },
        accessPolicies: [
          {
            name: "application-read-access",
            description: "Read access for application services",
            principal: {
              type: "role" as any,
              identifier: "arn:aws:iam::123456789012:role/ApplicationRole",
              name: "ApplicationRole"
            },
            operations: ["get" as any, "list" as any],
            resources: ["arn:aws:secretsmanager:us-east-1:123456789012:secret:database-credentials*"],
            conditions: [
              {
                key: "aws:RequestedRegion",
                operator: "equals" as any,
                values: ["us-east-1"]
              }
            ],
            timeRestrictions: [
              {
                startTime: "06:00",
                endTime: "22:00",
                timeZone: "UTC"
              }
            ],
            effect: PolicyEffect.ALLOW
          }
        ],
        backupConfig: {
          enabled: true,
          frequency: SecretBackupFrequency.DAILY,
          retentionDays: 90,
          crossRegionBackup: true,
          encryptionEnabled: true,
          compressionEnabled: true,
          verificationEnabled: true
        },
        complianceConfig: {
          standards: [
            SecretComplianceStandard.SOC_2,
            SecretComplianceStandard.PCI_DSS,
            SecretComplianceStandard.HIPAA
          ],
          auditLogging: true,
          monitoring: true,
          reporting: true,
          dataResidency: ["us-east-1", "us-west-2"],
          retentionPolicies: [
            {
              name: "production-retention",
              retentionDays: 2555, // 7 years
              autoDelete: false,
              archiveBeforeDelete: true
            }
          ],
          classification: {
            enabled: true,
            levels: [
              { name: "public", value: 1, description: "Public information" },
              { name: "internal", value: 2, description: "Internal use only" },
              { name: "confidential", value: 3, description: "Confidential data" },
              { name: "restricted", value: 4, description: "Restricted access" }
            ],
            defaultLevel: "confidential"
          }
        },
        replicationConfig: {
          enabled: true,
          targetRegions: ["us-west-2", "eu-west-1"],
          mode: "asynchronous" as any,
          encryptionInTransit: true,
          conflictResolution: "last-writer-wins" as any
        },
        monitoringConfig: {
          enabled: true,
          metricsEnabled: true,
          alerting: {
            enabled: true,
            rules: [
              {
                name: "secret-access-anomaly",
                condition: "access_count > 1000",
                severity: "high" as any,
                enabled: true
              }
            ],
            channels: [
              {
                name: "security-alerts",
                type: SecretNotificationType.EMAIL,
                configuration: {
                  recipients: ["security@example.com"]
                }
              }
            ]
          },
          dashboard: {
            enabled: true,
            name: "Secrets Management Dashboard",
            widgets: [
              {
                name: "secret-access-metrics",
                type: "metric" as any,
                configuration: {
                  metric: "secret_access_count",
                  timeRange: "24h"
                }
              }
            ]
          },
          logAggregation: {
            enabled: true,
            retentionDays: 365,
            format: "json" as any,
            export: {
              enabled: true,
              destination: "s3://security-logs-bucket/secrets-manager/",
              format: "json" as any,
              frequency: "daily"
            }
          }
        }
      }
    });

    // Output secrets management information
    console.log("\n=== Secrets Management Services ===");
    
    const awsOutput = awsSecretsManagement.getSecurityOutput();
    if (awsOutput.secretsManagement) {
      console.log(`\nAWS Secrets Manager: ${awsOutput.secretsManagement.secretsManagementArn}`);
      console.log(`Secret Stores: ${awsOutput.secretsManagement.secretStores.length}`);
      console.log(`Secrets: ${awsOutput.secretsManagement.secrets.length}`);
      console.log(`Templates: ${awsOutput.secretsManagement.secretTemplates.length}`);
      console.log(`Dashboard: ${awsOutput.secretsManagement.dashboardUrl}`);
    }

    // Demonstrate secrets management operations
    this.demonstrateSecretsOperations(awsSecretsManagement);
  }

  private async demonstrateSecretsOperations(security: Security) {
    console.log("\n=== Secrets Management Operations Demo ===");

    try {
      // Create a secret from template
      const dbSecret = security.createSecretFromTemplate(
        "database-credentials-template",
        "production-db-credentials",
        {
          username: "app_user",
          password: "SecureP@ssw0rd123!",
          host: "prod-db.example.com",
          port: 5432,
          database: "production"
        }
      );
      console.log(`✅ Created secret from template: ${dbSecret.secretName}`);

      // Get secret versions
      const versions = await security.getSecretVersions("production-db-credentials");
      console.log(`📋 Secret versions: ${versions.length}`);

      // Rotate a secret
      security.rotateSecret("production-db-credentials");
      console.log(`🔄 Initiated secret rotation`);

      // Get compliance status
      const compliance = await security.getSecretComplianceStatus("production-db-credentials");
      console.log(`📊 Compliance score: ${compliance.score}%`);

      // Backup secret
      const backupId = await security.backupSecret("production-db-credentials");
      console.log(`💾 Created backup: ${backupId}`);

      // Replicate secret to other regions
      security.replicateSecret("production-db-credentials", ["us-west-2", "eu-west-1"]);
      console.log(`🌍 Initiated cross-region replication`);

    } catch (error) {
      console.error(`❌ Error in secrets operations: ${error}`);
    }
  }
}

const app = new App();
new SecretsManagementStack(app, "secrets-management-example");
app.synth();
