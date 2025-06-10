# Secrets Management Services

The Multi-Cloud CDK library provides comprehensive secrets management capabilities across AWS Secrets Manager, Azure Key Vault Secrets, and GCP Secret Manager. This unified abstraction allows you to manage secrets, credentials, and sensitive data consistently across all cloud providers.

## Overview

The secrets management services provide:

- **Unified API** across AWS, Azure, and GCP
- **Secret stores** for organizing and isolating secrets
- **Secret templates** for standardizing secret formats
- **Automatic rotation** with configurable schedules
- **Cross-region replication** for disaster recovery
- **Compliance monitoring** and reporting
- **Fine-grained access control** with policies
- **Backup and recovery** capabilities
- **Audit logging** and monitoring

## Supported Services

| Provider | Service | Description |
|----------|---------|-------------|
| AWS | Secrets Manager | Managed secrets service with automatic rotation |
| Azure | Key Vault Secrets | Secure storage for secrets with HSM backing |
| GCP | Secret Manager | Global secrets management with automatic replication |

## Basic Usage

### Enable Secrets Management

```typescript
import { Security, CloudProvider, SecretStoreType } from "@raysamcdklib/multi-cloud-cdk";

const security = new Security(this, "secrets-management", {
  provider: CloudProvider.AWS,
  region: "us-east-1",
  name: "my-secrets-service",
  secretsManagement: {
    enabled: true,
    secretStores: [
      {
        name: "production-secrets",
        description: "Production environment secrets",
        storeType: SecretStoreType.AWS_SECRETS_MANAGER,
        encryptionConfig: {
          enabled: true,
          keyId: "alias/aws/secretsmanager"
        }
      }
    ]
  }
});
```

### Create Secrets

```typescript
const dbSecret = security.createSecret({
  name: "database-credentials",
  secretType: SecretType.DATABASE_CREDENTIALS,
  value: JSON.stringify({
    username: "app_user",
    password: "SecurePassword123!",
    host: "db.example.com",
    port: 5432
  }),
  autoRotation: {
    enabled: true,
    intervalDays: 30
  }
});
```

## Secret Templates

Templates provide a standardized way to create secrets with validation and consistent structure.

### Define a Template

```typescript
const dbTemplate = {
  name: "database-credentials-template",
  templateType: SecretTemplateType.DATABASE_CREDENTIALS,
  schema: {
    type: "object",
    properties: {
      username: { type: "string", description: "Database username" },
      password: { type: "string", description: "Database password" },
      host: { type: "string", description: "Database host" },
      port: { type: "number", description: "Database port" }
    },
    required: ["username", "password", "host"]
  },
  validation: [
    {
      name: "password-complexity",
      type: SecretValidationRuleType.COMPLEXITY,
      configuration: {
        minLength: 12,
        requireUppercase: true,
        requireNumbers: true,
        requireSpecialChars: true
      }
    }
  ]
};
```

### Create Secret from Template

```typescript
const secret = security.createSecretFromTemplate(
  "database-credentials-template",
  "prod-db-credentials",
  {
    username: "prod_user",
    password: "ComplexP@ssw0rd123!",
    host: "prod-db.example.com",
    port: 5432
  }
);
```

## Automatic Rotation

Configure automatic rotation for secrets to enhance security.

### Basic Rotation

```typescript
const secret = {
  name: "api-key",
  secretType: SecretType.API_KEY,
  autoRotation: {
    enabled: true,
    intervalDays: 90,
    rotationFunction: "arn:aws:lambda:us-east-1:123456789012:function:rotate-api-key"
  }
};
```

### Advanced Rotation Configuration

```typescript
const rotationConfig = {
  enabled: true,
  defaultIntervalDays: 30,
  rotationWindow: {
    startTime: "02:00",
    durationHours: 4,
    timeZone: "UTC",
    daysOfWeek: [0, 6] // Sunday and Saturday
  },
  notifications: [
    {
      type: SecretNotificationType.EMAIL,
      target: "security@example.com",
      events: [
        SecretNotificationEvent.ROTATION_STARTED,
        SecretNotificationEvent.ROTATION_COMPLETED,
        SecretNotificationEvent.ROTATION_FAILED
      ]
    }
  ],
  failureHandling: {
    retryAttempts: 3,
    retryDelayMinutes: 30,
    rollbackOnFailure: true,
    notifyOnFailure: true
  }
};
```

## Access Control

Define fine-grained access policies for secrets.

### Basic Access Policy

```typescript
const accessPolicy = {
  name: "application-read-access",
  principal: {
    type: SecretPrincipalType.ROLE,
    identifier: "arn:aws:iam::123456789012:role/ApplicationRole"
  },
  operations: [SecretOperation.GET, SecretOperation.LIST],
  resources: ["arn:aws:secretsmanager:*:*:secret:app-*"],
  effect: PolicyEffect.ALLOW
};
```

### Conditional Access

```typescript
const conditionalPolicy = {
  name: "time-restricted-access",
  principal: {
    type: SecretPrincipalType.USER,
    identifier: "arn:aws:iam::123456789012:user/developer"
  },
  operations: [SecretOperation.GET],
  conditions: [
    {
      key: "aws:RequestedRegion",
      operator: SecretConditionOperator.EQUALS,
      values: ["us-east-1"]
    }
  ],
  timeRestrictions: [
    {
      startTime: "09:00",
      endTime: "17:00",
      daysOfWeek: [1, 2, 3, 4, 5], // Monday to Friday
      timeZone: "America/New_York"
    }
  ],
  effect: PolicyEffect.ALLOW
};
```

## Cross-Region Replication

Enable cross-region replication for disaster recovery and global access.

```typescript
const replicationConfig = {
  enabled: true,
  targetRegions: ["us-west-2", "eu-west-1"],
  mode: SecretReplicationMode.ASYNCHRONOUS,
  encryptionInTransit: true,
  conflictResolution: SecretConflictResolution.LAST_WRITER_WINS
};

// Apply to specific secret
const secret = {
  name: "global-api-key",
  secretType: SecretType.API_KEY,
  replication: [
    {
      region: "us-west-2",
      mode: SecretReplicationMode.ASYNCHRONOUS,
      enabled: true
    },
    {
      region: "eu-west-1",
      mode: SecretReplicationMode.SYNCHRONOUS,
      enabled: true
    }
  ]
};
```

## Backup and Recovery

Configure backup policies for secrets.

```typescript
const backupConfig = {
  enabled: true,
  frequency: SecretBackupFrequency.DAILY,
  retentionDays: 90,
  crossRegionBackup: true,
  encryptionEnabled: true,
  compressionEnabled: true,
  verificationEnabled: true
};

// Backup specific secret
const backupId = await security.backupSecret("critical-secret");

// Restore from backup
const restoredSecret = await security.restoreSecret(backupId);
```

## Compliance and Monitoring

### Compliance Configuration

```typescript
const complianceConfig = {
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
  ]
};
```

### Monitoring and Alerting

```typescript
const monitoringConfig = {
  enabled: true,
  metricsEnabled: true,
  alerting: {
    enabled: true,
    rules: [
      {
        name: "unusual-access-pattern",
        condition: "access_count > 1000 AND time_window = '1h'",
        severity: SecretAlertSeverity.HIGH,
        enabled: true
      },
      {
        name: "failed-rotation",
        condition: "rotation_status = 'failed'",
        severity: SecretAlertSeverity.CRITICAL,
        enabled: true
      }
    ],
    channels: [
      {
        name: "security-team",
        type: SecretNotificationType.EMAIL,
        configuration: {
          recipients: ["security@example.com"]
        }
      }
    ]
  }
};
```

## Operations

### Secret Operations

```typescript
// Get secret value
const value = await security.getSecretValue("my-secret");

// Update secret value
await security.updateSecretValue("my-secret", "new-value");

// Rotate secret
security.rotateSecret("my-secret");

// Get secret versions
const versions = await security.getSecretVersions("my-secret");

// Get specific version value
const versionValue = await security.getSecretVersionValue("my-secret", "v2");
```

### Management Operations

```typescript
// Create secret store
const store = security.createSecretStore({
  name: "new-store",
  storeType: SecretStoreType.AWS_SECRETS_MANAGER,
  encryptionConfig: { enabled: true }
});

// Create secret template
const template = security.createSecretTemplate({
  name: "api-key-template",
  templateType: SecretTemplateType.API_CREDENTIALS,
  schema: { /* template schema */ }
});

// Get compliance status
const compliance = await security.getSecretComplianceStatus("my-secret");
```

## Provider-Specific Features

### AWS Secrets Manager

- **Lambda rotation functions** for custom rotation logic
- **VPC endpoint support** for private network access
- **CloudTrail integration** for comprehensive auditing
- **Resource-based policies** for cross-account access

### Azure Key Vault Secrets

- **HSM-backed secrets** for enhanced security
- **Managed identity integration** for Azure services
- **Private endpoint support** for network isolation
- **Azure Monitor integration** for logging and metrics

### GCP Secret Manager

- **Global replication** with automatic failover
- **IAM integration** with fine-grained permissions
- **VPC Service Controls** for data perimeter security
- **Cloud Audit Logs** for comprehensive tracking

## Best Practices

1. **Use templates** for consistent secret formats
2. **Enable automatic rotation** for enhanced security
3. **Implement least privilege** access policies
4. **Enable cross-region replication** for critical secrets
5. **Configure monitoring and alerting** for anomaly detection
6. **Regular compliance assessments** and reporting
7. **Use encryption at rest and in transit**
8. **Implement proper backup and recovery procedures**

## Examples

See the [secrets management example](../examples/secrets-management-example.ts) for a complete implementation demonstrating all features across AWS, Azure, and GCP.
