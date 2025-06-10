# Key Management Services

The Multi-Cloud CDK library provides comprehensive key management abstractions across AWS KMS, Azure Key Vault, and GCP Cloud KMS. This unified interface allows you to manage encryption keys, secrets, and certificates consistently across all cloud providers.

## Overview

### Supported Services

| Provider | Service | Description |
|----------|---------|-------------|
| **AWS** | KMS | Key Management Service for encryption keys |
| **AWS** | Secrets Manager | Secure storage for secrets and credentials |
| **AWS** | ACM | AWS Certificate Manager for SSL/TLS certificates |
| **Azure** | Key Vault | Unified service for keys, secrets, and certificates |
| **GCP** | Cloud KMS | Key Management Service for encryption keys |
| **GCP** | Secret Manager | Secure storage for secrets |
| **GCP** | Certificate Manager | Managed SSL/TLS certificates |

## Key Features

### 🔐 **Encryption Keys**
- **Symmetric & Asymmetric Keys**: Support for AES, RSA, and Elliptic Curve algorithms
- **Key Usage Controls**: Encrypt/decrypt, sign/verify, wrap/unwrap operations
- **Automatic Rotation**: Configurable key rotation policies
- **Multi-Region Support**: Cross-region key replication (AWS)
- **Hardware Security Modules**: HSM-backed keys for enhanced security

### 🔑 **Secrets Management**
- **Multiple Secret Types**: Database credentials, API keys, connection strings, OAuth tokens
- **Automatic Rotation**: Scheduled rotation with custom functions
- **Version Management**: Multiple secret versions with staging
- **Access Control**: Fine-grained permissions and policies
- **Audit Logging**: Complete audit trail for secret access

### 📜 **Certificate Management**
- **SSL/TLS Certificates**: Domain validation and organization validation
- **Automatic Renewal**: Automated certificate lifecycle management
- **Multiple Certificate Authorities**: Support for public and private CAs
- **Certificate Transparency**: Compliance with CT requirements
- **Integration**: Seamless integration with load balancers and CDNs

### 🛡️ **Security Features**
- **Access Policies**: Role-based access control (RBAC)
- **Network Restrictions**: IP-based and VNet access controls
- **Soft Delete & Purge Protection**: Recovery mechanisms for accidental deletion
- **Compliance**: FIPS 140-2, Common Criteria, SOC 2, ISO 27001 support
- **Backup & Recovery**: Cross-region backup and disaster recovery

## Basic Usage

```typescript
import { Security, CloudProvider, SecurityType, KeyType, KeyUsage } from "multi-cloud-cdk";

const keyManagement = new Security(this, "key-management", {
  provider: CloudProvider.AWS,
  region: "us-east-1",
  name: "my-key-management",
  securityType: SecurityType.IAM_USER,
  keyManagement: {
    enabled: true,
    keys: [
      {
        name: "application-key",
        keyType: KeyType.SYMMETRIC,
        keyUsage: [KeyUsage.ENCRYPT_DECRYPT],
        algorithm: KeyAlgorithm.AES_256
      }
    ],
    secrets: [
      {
        name: "database-password",
        secretType: SecretType.DATABASE_CREDENTIALS
      }
    ],
    certificates: [
      {
        name: "web-cert",
        certificateType: CertificateType.CA_SIGNED,
        subject: { commonName: "api.example.com" },
        keyAlgorithm: KeyAlgorithm.RSA_2048,
        keySize: 2048,
        validityPeriod: 365
      }
    ]
  }
});
```

## Advanced Configuration

### Key Rotation

```typescript
keyManagement: {
  enabled: true,
  keyRotation: {
    enabled: true,
    rotationIntervalDays: 90,
    schedule: "0 2 * * 0", // Weekly on Sunday at 2 AM
    notifications: [
      {
        type: "email",
        target: "security@example.com",
        events: ["rotation-completed", "rotation-failed"]
      }
    ]
  }
}
```

### Access Policies

```typescript
keyManagement: {
  enabled: true,
  accessPolicies: [
    {
      name: "application-access",
      principal: "arn:aws:iam::123456789012:role/ApplicationRole",
      operations: [KeyOperation.ENCRYPT, KeyOperation.DECRYPT],
      conditions: [
        {
          operator: "StringEquals",
          key: "kms:ViaService",
          value: "s3.us-east-1.amazonaws.com"
        }
      ]
    }
  ]
}
```

### Backup Configuration

```typescript
keyManagement: {
  enabled: true,
  backupConfig: {
    enabled: true,
    frequency: BackupFrequency.DAILY,
    retentionDays: 30,
    crossRegionBackup: true,
    encryptionEnabled: true
  }
}
```

## Provider-Specific Features

### AWS KMS
- **Customer Managed Keys**: Full control over key policies and rotation
- **AWS Managed Keys**: Service-specific keys managed by AWS
- **External Key Store**: Bring your own key material
- **Multi-Region Keys**: Automatic replication across regions
- **CloudTrail Integration**: Complete audit logging

### Azure Key Vault
- **Premium Tier**: HSM-backed keys for enhanced security
- **Soft Delete**: Recovery period for deleted keys/secrets
- **Purge Protection**: Prevent permanent deletion
- **Network ACLs**: VNet and IP-based access control
- **Private Endpoints**: Secure connectivity via private networks

### GCP Cloud KMS
- **Global Keys**: Keys available across all regions
- **Regional Keys**: Keys restricted to specific regions
- **External Key Manager**: Integration with external HSMs
- **Cloud HSM**: Dedicated hardware security modules
- **Audit Logs**: Integration with Cloud Audit Logs

## Operations

### Encryption/Decryption

```typescript
// Encrypt data
const encrypted = await keyManagement.encryptData("application-key", "sensitive data");

// Decrypt data
const decrypted = await keyManagement.decryptData("application-key", encrypted);

// Generate data key
const dataKey = await keyManagement.generateDataKey("application-key", "AES_256");
```

### Secret Management

```typescript
// Create secret
const secret = keyManagement.createSecret({
  name: "api-key",
  secretType: SecretType.API_KEY,
  value: "secret-api-key-value"
});

// Get secret value
const value = await keyManagement.getSecretValue("api-key");

// Update secret
keyManagement.updateSecretValue("api-key", "new-secret-value");

// Delete secret
keyManagement.deleteSecret("api-key");
```

### Certificate Operations

```typescript
// Create certificate
const cert = keyManagement.createCertificate({
  name: "web-certificate",
  certificateType: CertificateType.MANAGED,
  subject: { commonName: "www.example.com" },
  keyAlgorithm: KeyAlgorithm.RSA_2048,
  keySize: 2048,
  validityPeriod: 365,
  autoRenewal: true
});

// Delete certificate
keyManagement.deleteCertificate("web-certificate");
```

## Best Practices

### Security
1. **Principle of Least Privilege**: Grant minimal required permissions
2. **Key Rotation**: Enable automatic rotation for all keys
3. **Audit Logging**: Monitor all key and secret access
4. **Network Security**: Use private endpoints and network ACLs
5. **Backup Strategy**: Implement cross-region backup for critical keys

### Performance
1. **Caching**: Cache decrypted secrets to reduce API calls
2. **Regional Placement**: Place keys close to consuming applications
3. **Batch Operations**: Use batch APIs when available
4. **Connection Pooling**: Reuse connections to key management services

### Cost Optimization
1. **Key Consolidation**: Use fewer keys with broader scope when appropriate
2. **Request Optimization**: Minimize API requests through caching
3. **Lifecycle Management**: Delete unused keys and secrets
4. **Monitoring**: Track usage patterns and costs

## Compliance & Standards

The key management implementation supports various compliance standards:

- **FIPS 140-2**: Hardware security modules for cryptographic operations
- **Common Criteria**: Evaluated security controls
- **SOC 2**: System and organization controls
- **ISO 27001**: Information security management
- **PCI DSS**: Payment card industry data security
- **HIPAA**: Healthcare information privacy and security
- **GDPR**: General data protection regulation compliance

## Monitoring & Alerting

```typescript
keyManagement: {
  enabled: true,
  complianceConfig: {
    standards: [ComplianceStandard.SOC_2, ComplianceStandard.ISO_27001],
    auditLogging: true,
    monitoring: true,
    reporting: true
  }
}
```

## Examples

See the [Key Management Example](../examples/key-management-example.ts) for a complete implementation demonstrating all features across AWS, Azure, and GCP.
