#!/usr/bin/env node
import { App, TerraformStack } from "cdktf";
import { Construct } from "constructs";
import { 
  Security, 
  CloudProvider, 
  SecurityType,
  KeyType,
  KeyUsage,
  KeyAlgorithm,
  SecretType,
  CertificateType,
  VaultType
} from "../src";

class KeyManagementStack extends TerraformStack {
  constructor(scope: Construct, id: string) {
    super(scope, id);

    // AWS KMS Example
    const awsKeyManagement = new Security(this, "aws-key-management", {
      provider: CloudProvider.AWS,
      region: "us-east-1",
      name: "aws-key-management",
      securityType: SecurityType.IAM_USER,
      keyManagement: {
        enabled: true,
        keys: [
          {
            name: "application-encryption-key",
            description: "Main encryption key for application data",
            keyType: KeyType.SYMMETRIC,
            keyUsage: [KeyUsage.ENCRYPT_DECRYPT],
            algorithm: KeyAlgorithm.AES_256,
            multiRegion: true,
            deletionProtection: true
          },
          {
            name: "document-signing-key",
            description: "RSA key for document signing",
            keyType: KeyType.ASYMMETRIC,
            keyUsage: [KeyUsage.SIGN_VERIFY],
            algorithm: KeyAlgorithm.RSA_2048
          }
        ],
        secrets: [
          {
            name: "database-credentials",
            description: "Database connection credentials",
            secretType: SecretType.DATABASE_CREDENTIALS,
            autoRotation: {
              enabled: true,
              rotationIntervalDays: 30,
              automaticRotation: true
            }
          },
          {
            name: "api-keys",
            description: "Third-party API keys",
            secretType: SecretType.API_KEY
          }
        ],
        certificates: [
          {
            name: "web-server-cert",
            description: "SSL certificate for web server",
            certificateType: CertificateType.CA_SIGNED,
            subject: {
              commonName: "api.example.com",
              organization: "Example Corp",
              country: "US"
            },
            keyAlgorithm: KeyAlgorithm.RSA_2048,
            keySize: 2048,
            validityPeriod: 365,
            autoRenewal: true
          }
        ],
        keyRotation: {
          enabled: true,
          rotationIntervalDays: 365
        },
        backupConfig: {
          enabled: true,
          frequency: "weekly" as any,
          retentionDays: 90,
          crossRegionBackup: true
        }
      }
    });

    // Azure Key Vault Example
    const azureKeyManagement = new Security(this, "azure-key-management", {
      provider: CloudProvider.AZURE,
      region: "East US",
      name: "azure-key-management",
      securityType: SecurityType.IAM_USER,
      keyManagement: {
        enabled: true,
        keyVaults: [
          {
            name: "production-key-vault",
            description: "Production environment key vault",
            vaultType: VaultType.PREMIUM,
            softDeleteEnabled: true,
            purgeProtectionEnabled: true,
            accessPolicies: [
              {
                tenantId: "tenant-id",
                objectId: "user-object-id",
                permissions: {
                  keys: ["get" as any, "create" as any, "encrypt" as any, "decrypt" as any],
                  secrets: ["get" as any, "set" as any],
                  certificates: ["get" as any, "create" as any]
                }
              }
            ]
          }
        ],
        keys: [
          {
            name: "master-encryption-key",
            description: "Master key for data encryption",
            keyType: KeyType.RSA,
            keyUsage: [KeyUsage.ENCRYPT_DECRYPT, KeyUsage.WRAP_UNWRAP],
            algorithm: KeyAlgorithm.RSA_2048
          }
        ],
        secrets: [
          {
            name: "connection-strings",
            description: "Application connection strings",
            secretType: SecretType.CONNECTION_STRING,
            contentType: "application/json"
          }
        ],
        certificates: [
          {
            name: "app-service-cert",
            description: "Certificate for Azure App Service",
            certificateType: CertificateType.MANAGED,
            subject: {
              commonName: "app.example.com"
            },
            keyAlgorithm: KeyAlgorithm.RSA_2048,
            keySize: 2048,
            validityPeriod: 365
          }
        ]
      }
    });

    // GCP Cloud KMS Example
    const gcpKeyManagement = new Security(this, "gcp-key-management", {
      provider: CloudProvider.GCP,
      region: "us-central1",
      name: "gcp-key-management",
      securityType: SecurityType.SERVICE_ACCOUNT,
      keyManagement: {
        enabled: true,
        keys: [
          {
            name: "data-encryption-key",
            description: "Key for encrypting sensitive data",
            keyType: KeyType.SYMMETRIC,
            keyUsage: [KeyUsage.ENCRYPT_DECRYPT],
            algorithm: KeyAlgorithm.AES_256
          },
          {
            name: "code-signing-key",
            description: "Key for signing application code",
            keyType: KeyType.ASYMMETRIC,
            keyUsage: [KeyUsage.SIGN_VERIFY],
            algorithm: KeyAlgorithm.EC_P256
          }
        ],
        secrets: [
          {
            name: "oauth-client-secret",
            description: "OAuth client secret for authentication",
            secretType: SecretType.OAUTH_TOKEN
          },
          {
            name: "ssh-private-key",
            description: "SSH private key for server access",
            secretType: SecretType.SSH_KEY
          }
        ],
        certificates: [
          {
            name: "load-balancer-cert",
            description: "Certificate for load balancer",
            certificateType: CertificateType.MANAGED,
            subject: {
              commonName: "lb.example.com"
            },
            keyAlgorithm: KeyAlgorithm.RSA_2048,
            keySize: 2048,
            validityPeriod: 365
          }
        ]
      }
    });

    // Output key management information
    console.log("\n=== Key Management Services ===");
    
    const awsOutput = awsKeyManagement.getSecurityOutput();
    if (awsOutput.keyManagement) {
      console.log(`\nAWS KMS: ${awsOutput.keyManagement.keyManagementArn}`);
      console.log(`Keys: ${awsOutput.keyManagement.encryptionKeys.length}`);
      console.log(`Secrets: ${awsOutput.keyManagement.secrets.length}`);
      console.log(`Certificates: ${awsOutput.keyManagement.certificates.length}`);
    }

    const azureOutput = azureKeyManagement.getSecurityOutput();
    if (azureOutput.keyManagement) {
      console.log(`\nAzure Key Vault: ${azureOutput.keyManagement.keyManagementArn}`);
      console.log(`Key Vaults: ${azureOutput.keyManagement.keyVaults.length}`);
      console.log(`Keys: ${azureOutput.keyManagement.encryptionKeys.length}`);
      console.log(`Secrets: ${azureOutput.keyManagement.secrets.length}`);
      console.log(`Certificates: ${azureOutput.keyManagement.certificates.length}`);
    }

    const gcpOutput = gcpKeyManagement.getSecurityOutput();
    if (gcpOutput.keyManagement) {
      console.log(`\nGCP Cloud KMS: ${gcpOutput.keyManagement.keyManagementArn}`);
      console.log(`Keys: ${gcpOutput.keyManagement.encryptionKeys.length}`);
      console.log(`Secrets: ${gcpOutput.keyManagement.secrets.length}`);
      console.log(`Certificates: ${gcpOutput.keyManagement.certificates.length}`);
    }
  }
}

const app = new App();
new KeyManagementStack(app, "key-management-example");
app.synth();
