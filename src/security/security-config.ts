/**
 * Multi-Cloud CDK Library - Security Configuration
 * 
 * This file contains configuration interfaces and types for security services
 * across AWS IAM, Azure Active Directory (Entra ID), and GCP Cloud IAM.
 */

import { BaseResourceConfig } from "../core/types";

/**
 * Configuration for Security Services (IAM, Azure AD/Entra ID, Cloud IAM)
 */
export interface SecurityConfig extends BaseResourceConfig {
  /** Security service type */
  securityType: SecurityType;
  
  /** Security service name/identifier */
  name: string;
  
  /** Description */
  description?: string;
  
  /** User configuration */
  users?: UserConfig[];
  
  /** Group configuration */
  groups?: GroupConfig[];
  
  /** Role configuration */
  roles?: RoleConfig[];
  
  /** Policy configuration */
  policies?: PolicyConfig[];
  
  /** Service account configuration (GCP) / Service principal configuration (Azure) */
  serviceAccounts?: ServiceAccountConfig[];
  
  /** Application configuration (Azure AD) */
  applications?: ApplicationConfig[];
  
  /** Access control configuration */
  accessControl?: AccessControlConfig;
  
  /** Multi-factor authentication configuration */
  mfaConfig?: MfaConfig;
  
  /** Password policy configuration */
  passwordPolicy?: PasswordPolicyConfig;
  
  /** Audit and logging configuration */
  auditConfig?: AuditConfig;
  
  /** Federation configuration */
  federationConfig?: FederationConfig;

  /** Key management configuration */
  keyManagement?: KeyManagementConfig;

  /** Secrets management configuration */
  secretsManagement?: SecretsManagementConfig;
}

/**
 * Security service types
 */
export enum SecurityType {
  IAM_USER = "iam-user",
  IAM_ROLE = "iam-role",
  IAM_GROUP = "iam-group",
  IAM_POLICY = "iam-policy",
  SERVICE_ACCOUNT = "service-account",
  APPLICATION = "application",
  DIRECTORY = "directory"
}

/**
 * User configuration
 */
export interface UserConfig {
  /** Username */
  username: string;
  
  /** Display name */
  displayName?: string;
  
  /** Email address */
  email?: string;
  
  /** Password (for initial setup) */
  password?: string;
  
  /** Force password change on first login */
  forcePasswordChange?: boolean;
  
  /** User enabled/disabled */
  enabled?: boolean;
  
  /** Groups the user belongs to */
  groups?: string[];
  
  /** Roles assigned to the user */
  roles?: string[];
  
  /** Policies attached to the user */
  policies?: string[];
  
  /** Access keys configuration (AWS) */
  accessKeys?: AccessKeyConfig[];
  
  /** User attributes */
  attributes?: Record<string, string>;
  
  /** MFA configuration */
  mfaEnabled?: boolean;
}

/**
 * Group configuration
 */
export interface GroupConfig {
  /** Group name */
  name: string;
  
  /** Display name */
  displayName?: string;
  
  /** Description */
  description?: string;
  
  /** Members of the group */
  members?: string[];
  
  /** Roles assigned to the group */
  roles?: string[];
  
  /** Policies attached to the group */
  policies?: string[];
  
  /** Group type (Azure AD) */
  groupType?: GroupType;
  
  /** Mail enabled (Azure AD) */
  mailEnabled?: boolean;
  
  /** Security enabled (Azure AD) */
  securityEnabled?: boolean;
}

/**
 * Role configuration
 */
export interface RoleConfig {
  /** Role name */
  name: string;
  
  /** Display name */
  displayName?: string;
  
  /** Description */
  description?: string;
  
  /** Trust policy/assume role policy */
  trustPolicy?: PolicyDocument;
  
  /** Permissions policies */
  policies?: string[];
  
  /** Inline policies */
  inlinePolicies?: PolicyDocument[];
  
  /** Maximum session duration (AWS) */
  maxSessionDuration?: number;
  
  /** Role type */
  roleType?: RoleType;
  
  /** Assignable scopes (Azure) */
  assignableScopes?: string[];
  
  /** Permissions (Azure/GCP) */
  permissions?: string[];
}

/**
 * Policy configuration
 */
export interface PolicyConfig {
  /** Policy name */
  name: string;
  
  /** Display name */
  displayName?: string;
  
  /** Description */
  description?: string;
  
  /** Policy document */
  document: PolicyDocument;
  
  /** Policy type */
  policyType?: PolicyType;
  
  /** Policy version */
  version?: string;
  
  /** Attachable entities */
  attachTo?: AttachmentTarget[];
}

/**
 * Service account configuration
 */
export interface ServiceAccountConfig {
  /** Service account name */
  name: string;
  
  /** Display name */
  displayName?: string;
  
  /** Description */
  description?: string;
  
  /** Roles assigned to the service account */
  roles?: string[];
  
  /** Policies attached to the service account */
  policies?: string[];
  
  /** Key configuration */
  keys?: ServiceAccountKeyConfig[];
  
  /** Project ID (GCP) */
  projectId?: string;
  
  /** Application ID (Azure) */
  applicationId?: string;
}

/**
 * Application configuration (Azure AD)
 */
export interface ApplicationConfig {
  /** Application name */
  name: string;
  
  /** Display name */
  displayName?: string;
  
  /** Description */
  description?: string;
  
  /** Application type */
  applicationType?: ApplicationType;
  
  /** Redirect URIs */
  redirectUris?: string[];
  
  /** Required resource access */
  requiredResourceAccess?: ResourceAccess[];
  
  /** App roles */
  appRoles?: AppRole[];
  
  /** OAuth2 permissions */
  oauth2Permissions?: OAuth2Permission[];
  
  /** Public client */
  publicClient?: boolean;
}

/**
 * Access control configuration
 */
export interface AccessControlConfig {
  /** Conditional access policies */
  conditionalAccess?: ConditionalAccessPolicy[];
  
  /** IP restrictions */
  ipRestrictions?: IpRestriction[];
  
  /** Time-based access */
  timeBasedAccess?: TimeBasedAccess[];
  
  /** Device compliance requirements */
  deviceCompliance?: DeviceCompliancePolicy[];
}

/**
 * Multi-factor authentication configuration
 */
export interface MfaConfig {
  /** MFA enabled */
  enabled: boolean;
  
  /** Required MFA methods */
  requiredMethods?: MfaMethod[];
  
  /** Grace period for MFA setup */
  gracePeriodDays?: number;
  
  /** Trusted devices */
  trustedDevices?: boolean;
  
  /** Remember MFA for days */
  rememberMfaDays?: number;
}

/**
 * Password policy configuration
 */
export interface PasswordPolicyConfig {
  /** Minimum password length */
  minLength?: number;
  
  /** Require uppercase letters */
  requireUppercase?: boolean;
  
  /** Require lowercase letters */
  requireLowercase?: boolean;
  
  /** Require numbers */
  requireNumbers?: boolean;
  
  /** Require special characters */
  requireSpecialChars?: boolean;
  
  /** Password expiration days */
  expirationDays?: number;
  
  /** Password history count */
  historyCount?: number;
  
  /** Account lockout threshold */
  lockoutThreshold?: number;
  
  /** Account lockout duration */
  lockoutDurationMinutes?: number;
}

/**
 * Audit configuration
 */
export interface AuditConfig {
  /** Audit logging enabled */
  enabled: boolean;
  
  /** Log retention days */
  retentionDays?: number;
  
  /** Events to audit */
  auditEvents?: AuditEvent[];
  
  /** Log destination */
  logDestination?: LogDestination;
  
  /** Real-time monitoring */
  realTimeMonitoring?: boolean;
}

/**
 * Federation configuration
 */
export interface FederationConfig {
  /** Federation enabled */
  enabled: boolean;
  
  /** Identity providers */
  identityProviders?: IdentityProvider[];
  
  /** SAML configuration */
  samlConfig?: SamlConfig;
  
  /** OIDC configuration */
  oidcConfig?: OidcConfig;
  
  /** Attribute mapping */
  attributeMapping?: AttributeMapping[];
}

/**
 * Group types (Azure AD)
 */
export enum GroupType {
  SECURITY = "Security",
  OFFICE365 = "Office365",
  DISTRIBUTION = "Distribution"
}

/**
 * Role types
 */
export enum RoleType {
  SERVICE_ROLE = "service-role",
  USER_ROLE = "user-role",
  CROSS_ACCOUNT_ROLE = "cross-account-role",
  FEDERATED_ROLE = "federated-role",
  CUSTOM_ROLE = "custom-role",
  BUILT_IN_ROLE = "built-in-role"
}

/**
 * Policy types
 */
export enum PolicyType {
  MANAGED = "managed",
  INLINE = "inline",
  CUSTOMER_MANAGED = "customer-managed",
  AWS_MANAGED = "aws-managed",
  AZURE_BUILT_IN = "azure-built-in",
  AZURE_CUSTOM = "azure-custom",
  GCP_PREDEFINED = "gcp-predefined",
  GCP_CUSTOM = "gcp-custom"
}

/**
 * Application types (Azure AD)
 */
export enum ApplicationType {
  WEB = "web",
  NATIVE = "native",
  SPA = "spa",
  API = "api"
}

/**
 * MFA methods
 */
export enum MfaMethod {
  SMS = "sms",
  VOICE = "voice",
  EMAIL = "email",
  AUTHENTICATOR_APP = "authenticator-app",
  HARDWARE_TOKEN = "hardware-token",
  BIOMETRIC = "biometric"
}

/**
 * Audit events
 */
export enum AuditEvent {
  LOGIN = "login",
  LOGOUT = "logout",
  FAILED_LOGIN = "failed-login",
  PASSWORD_CHANGE = "password-change",
  ROLE_ASSIGNMENT = "role-assignment",
  POLICY_CHANGE = "policy-change",
  RESOURCE_ACCESS = "resource-access",
  ADMIN_ACTION = "admin-action",
  KEY_CREATED = "key-created",
  KEY_DELETED = "key-deleted",
  KEY_USED = "key-used",
  SECRET_ACCESSED = "secret-accessed"
}

/**
 * Key management configuration
 */
export interface KeyManagementConfig {
  /** Key management service enabled */
  enabled: boolean;

  /** Encryption keys configuration */
  keys?: EncryptionKeyConfig[];

  /** Secrets configuration */
  secrets?: SecretConfig[];

  /** Certificates configuration */
  certificates?: CertificateConfig[];

  /** Key vaults/key rings configuration */
  keyVaults?: KeyVaultConfig[];

  /** Key rotation configuration */
  keyRotation?: KeyRotationConfig;

  /** Access policies for key management */
  accessPolicies?: KeyAccessPolicy[];

  /** Backup and recovery configuration */
  backupConfig?: KeyBackupConfig;

  /** Compliance and auditing */
  complianceConfig?: KeyComplianceConfig;
}

/**
 * Encryption key configuration
 */
export interface EncryptionKeyConfig {
  /** Key name/identifier */
  name: string;

  /** Key description */
  description?: string;

  /** Key type */
  keyType: KeyType;

  /** Key usage */
  keyUsage: KeyUsage[];

  /** Key size in bits */
  keySize?: number;

  /** Key algorithm */
  algorithm?: KeyAlgorithm;

  /** Key origin */
  origin?: KeyOrigin;

  /** Key state */
  state?: KeyState;

  /** Key material type */
  materialType?: KeyMaterialType;

  /** Multi-region key */
  multiRegion?: boolean;

  /** Key policy */
  keyPolicy?: KeyPolicyDocument;

  /** Tags */
  tags?: Record<string, string>;

  /** Expiration date */
  expirationDate?: Date;

  /** Deletion protection */
  deletionProtection?: boolean;
}

/**
 * Secret configuration
 */
export interface SecretConfig {
  /** Secret name */
  name: string;

  /** Secret description */
  description?: string;

  /** Secret value */
  value?: string;

  /** Secret type */
  secretType: SecretType;

  /** Content type */
  contentType?: string;

  /** Secret versions */
  versions?: SecretVersionConfig[];

  /** Automatic rotation */
  autoRotation?: SecretRotationConfig;

  /** Access policies */
  accessPolicies?: SecretAccessPolicy[];

  /** Expiration date */
  expirationDate?: Date;

  /** Tags */
  tags?: Record<string, string>;
}

/**
 * Certificate configuration
 */
export interface CertificateConfig {
  /** Certificate name */
  name: string;

  /** Certificate description */
  description?: string;

  /** Certificate type */
  certificateType: CertificateType;

  /** Subject information */
  subject: CertificateSubject;

  /** Subject alternative names */
  subjectAlternativeNames?: string[];

  /** Key algorithm */
  keyAlgorithm: KeyAlgorithm;

  /** Key size */
  keySize: number;

  /** Validity period in days */
  validityPeriod: number;

  /** Certificate authority */
  certificateAuthority?: string;

  /** Auto-renewal */
  autoRenewal?: boolean;

  /** Certificate policy */
  certificatePolicy?: CertificatePolicyConfig;

  /** Tags */
  tags?: Record<string, string>;
}

/**
 * Key vault configuration
 */
export interface KeyVaultConfig {
  /** Vault name */
  name: string;

  /** Vault description */
  description?: string;

  /** Vault type */
  vaultType: VaultType;

  /** Access policies */
  accessPolicies?: VaultAccessPolicy[];

  /** Network access rules */
  networkRules?: NetworkAccessRule[];

  /** Soft delete enabled */
  softDeleteEnabled?: boolean;

  /** Soft delete retention days */
  softDeleteRetentionDays?: number;

  /** Purge protection enabled */
  purgeProtectionEnabled?: boolean;

  /** Backup configuration */
  backupEnabled?: boolean;

  /** Logging configuration */
  loggingEnabled?: boolean;

  /** Tags */
  tags?: Record<string, string>;
}

/**
 * Key types
 */
export enum KeyType {
  SYMMETRIC = "symmetric",
  ASYMMETRIC = "asymmetric",
  RSA = "rsa",
  EC = "ec",
  AES = "aes",
  HMAC = "hmac"
}

/**
 * Key usage types
 */
export enum KeyUsage {
  ENCRYPT_DECRYPT = "encrypt-decrypt",
  SIGN_VERIFY = "sign-verify",
  GENERATE_VERIFY_MAC = "generate-verify-mac",
  DERIVE_KEY = "derive-key",
  WRAP_UNWRAP = "wrap-unwrap"
}

/**
 * Key algorithms
 */
export enum KeyAlgorithm {
  RSA_2048 = "rsa-2048",
  RSA_3072 = "rsa-3072",
  RSA_4096 = "rsa-4096",
  EC_P256 = "ec-p256",
  EC_P384 = "ec-p384",
  EC_P521 = "ec-p521",
  EC_SECP256K1 = "ec-secp256k1",
  AES_128 = "aes-128",
  AES_192 = "aes-192",
  AES_256 = "aes-256",
  HMAC_SHA256 = "hmac-sha256",
  HMAC_SHA384 = "hmac-sha384",
  HMAC_SHA512 = "hmac-sha512"
}

/**
 * Key origin
 */
export enum KeyOrigin {
  AWS_KMS = "aws-kms",
  EXTERNAL = "external",
  AWS_CLOUDHSM = "aws-cloudhsm",
  AZURE_KEY_VAULT = "azure-key-vault",
  AZURE_HSM = "azure-hsm",
  GCP_KMS = "gcp-kms",
  GCP_HSM = "gcp-hsm"
}

/**
 * Key state
 */
export enum KeyState {
  ENABLED = "enabled",
  DISABLED = "disabled",
  PENDING_DELETION = "pending-deletion",
  PENDING_IMPORT = "pending-import",
  UNAVAILABLE = "unavailable"
}

/**
 * Key material type
 */
export enum KeyMaterialType {
  CUSTOMER_PROVIDED = "customer-provided",
  AWS_OWNED = "aws-owned",
  CUSTOMER_MANAGED = "customer-managed"
}

/**
 * Secret types
 */
export enum SecretType {
  OPAQUE = "opaque",
  DATABASE_CREDENTIALS = "database-credentials",
  API_KEY = "api-key",
  CERTIFICATE = "certificate",
  SSH_KEY = "ssh-key",
  OAUTH_TOKEN = "oauth-token",
  CONNECTION_STRING = "connection-string"
}

/**
 * Certificate types
 */
export enum CertificateType {
  SELF_SIGNED = "self-signed",
  CA_SIGNED = "ca-signed",
  IMPORTED = "imported",
  MANAGED = "managed"
}

/**
 * Vault types
 */
export enum VaultType {
  STANDARD = "standard",
  PREMIUM = "premium",
  HSM = "hsm"
}

/**
 * Key rotation configuration
 */
export interface KeyRotationConfig {
  /** Automatic rotation enabled */
  enabled: boolean;

  /** Rotation interval in days */
  rotationIntervalDays: number;

  /** Rotation schedule */
  schedule?: string;

  /** Notification settings */
  notifications?: RotationNotificationConfig[];
}

/**
 * Key access policy
 */
export interface KeyAccessPolicy {
  /** Policy name */
  name: string;

  /** Principal (user, role, service) */
  principal: string;

  /** Allowed operations */
  operations: KeyOperation[];

  /** Resource constraints */
  resources?: string[];

  /** Conditions */
  conditions?: PolicyCondition[];
}

/**
 * Key backup configuration
 */
export interface KeyBackupConfig {
  /** Backup enabled */
  enabled: boolean;

  /** Backup frequency */
  frequency: BackupFrequency;

  /** Retention period in days */
  retentionDays: number;

  /** Cross-region backup */
  crossRegionBackup?: boolean;

  /** Backup encryption */
  encryptionEnabled?: boolean;
}

/**
 * Key compliance configuration
 */
export interface KeyComplianceConfig {
  /** Compliance standards */
  standards: ComplianceStandard[];

  /** Audit logging */
  auditLogging: boolean;

  /** Compliance monitoring */
  monitoring: boolean;

  /** Compliance reports */
  reporting: boolean;

  /** Data residency requirements */
  dataResidency?: string[];
}

/**
 * Key policy document
 */
export interface KeyPolicyDocument {
  /** Policy version */
  Version?: string;

  /** Policy ID */
  Id?: string;

  /** Policy statements */
  Statement: KeyPolicyStatement[];
}

/**
 * Key policy statement
 */
export interface KeyPolicyStatement {
  /** Statement ID */
  Sid?: string;

  /** Effect */
  Effect: "Allow" | "Deny";

  /** Principal */
  Principal?: string | string[] | { [key: string]: string | string[] };

  /** Actions */
  Action: string | string[];

  /** Resources */
  Resource?: string | string[];

  /** Conditions */
  Condition?: { [key: string]: { [key: string]: string | string[] } };
}

/**
 * Secret version configuration
 */
export interface SecretVersionConfig {
  /** Version ID */
  versionId?: string;

  /** Version value */
  value: string;

  /** Version stage */
  stage?: SecretVersionStage;

  /** Creation date */
  createdDate?: Date;

  /** Expiration date */
  expirationDate?: Date;
}

/**
 * Secret rotation configuration
 */
export interface SecretRotationConfig {
  /** Rotation enabled */
  enabled: boolean;

  /** Rotation interval in days */
  rotationIntervalDays: number;

  /** Rotation function/lambda */
  rotationFunction?: string;

  /** Automatic rotation */
  automaticRotation: boolean;

  /** Rotation schedule */
  schedule?: string;
}

/**
 * Secret access policy
 */
export interface SecretAccessPolicy {
  /** Policy name */
  name: string;

  /** Principal */
  principal: string;

  /** Allowed operations */
  operations: SecretOperation[];

  /** Conditions */
  conditions?: PolicyCondition[];
}

/**
 * Certificate subject
 */
export interface CertificateSubject {
  /** Common name */
  commonName: string;

  /** Organization */
  organization?: string;

  /** Organizational unit */
  organizationalUnit?: string;

  /** Country */
  country?: string;

  /** State/Province */
  state?: string;

  /** Locality/City */
  locality?: string;

  /** Email address */
  emailAddress?: string;
}

/**
 * Certificate policy configuration
 */
export interface CertificatePolicyConfig {
  /** Key properties */
  keyProperties: CertificateKeyProperties;

  /** Secret properties */
  secretProperties?: CertificateSecretProperties;

  /** X.509 properties */
  x509Properties?: CertificateX509Properties;

  /** Lifetime actions */
  lifetimeActions?: CertificateLifetimeAction[];

  /** Issuer parameters */
  issuerParameters?: CertificateIssuerParameters;
}

/**
 * Vault access policy
 */
export interface VaultAccessPolicy {
  /** Tenant ID */
  tenantId: string;

  /** Object ID */
  objectId: string;

  /** Application ID */
  applicationId?: string;

  /** Permissions */
  permissions: VaultPermissions;
}

/**
 * Network access rule
 */
export interface NetworkAccessRule {
  /** Rule type */
  type: NetworkRuleType;

  /** IP address or range */
  value: string;

  /** Action */
  action: NetworkRuleAction;
}

/**
 * Key operations
 */
export enum KeyOperation {
  ENCRYPT = "encrypt",
  DECRYPT = "decrypt",
  SIGN = "sign",
  VERIFY = "verify",
  WRAP_KEY = "wrap-key",
  UNWRAP_KEY = "unwrap-key",
  DERIVE_KEY = "derive-key",
  GENERATE_DATA_KEY = "generate-data-key",
  GENERATE_DATA_KEY_WITHOUT_PLAINTEXT = "generate-data-key-without-plaintext",
  RE_ENCRYPT_FROM = "re-encrypt-from",
  RE_ENCRYPT_TO = "re-encrypt-to",
  CREATE_GRANT = "create-grant",
  RETIRE_GRANT = "retire-grant",
  DESCRIBE_KEY = "describe-key"
}

/**
 * Secret operations
 */
export enum SecretOperation {
  GET = "get",
  SET = "set",
  DELETE = "delete",
  LIST = "list",
  BACKUP = "backup",
  RESTORE = "restore",
  RECOVER = "recover",
  PURGE = "purge"
}

/**
 * Secret version stages
 */
export enum SecretVersionStage {
  AWSCURRENT = "AWSCURRENT",
  AWSPENDING = "AWSPENDING",
  AWSPREVIOUS = "AWSPREVIOUS",
  CURRENT = "current",
  PENDING = "pending",
  PREVIOUS = "previous"
}

/**
 * Backup frequency
 */
export enum BackupFrequency {
  DAILY = "daily",
  WEEKLY = "weekly",
  MONTHLY = "monthly"
}

/**
 * Compliance standards
 */
export enum ComplianceStandard {
  FIPS_140_2 = "fips-140-2",
  COMMON_CRITERIA = "common-criteria",
  SOC_2 = "soc-2",
  ISO_27001 = "iso-27001",
  PCI_DSS = "pci-dss",
  HIPAA = "hipaa",
  GDPR = "gdpr"
}

/**
 * Network rule types
 */
export enum NetworkRuleType {
  IP_ADDRESS = "ip-address",
  IP_RANGE = "ip-range",
  VIRTUAL_NETWORK = "virtual-network",
  SERVICE_ENDPOINT = "service-endpoint"
}

/**
 * Network rule actions
 */
export enum NetworkRuleAction {
  ALLOW = "allow",
  DENY = "deny"
}

/**
 * Rotation notification configuration
 */
export interface RotationNotificationConfig {
  /** Notification type */
  type: "email" | "sms" | "webhook";

  /** Notification target */
  target: string;

  /** Events to notify */
  events: RotationEvent[];
}

/**
 * Certificate key properties
 */
export interface CertificateKeyProperties {
  /** Exportable */
  exportable: boolean;

  /** Key type */
  keyType: KeyType;

  /** Key size */
  keySize: number;

  /** Reuse key */
  reuseKey?: boolean;
}

/**
 * Certificate secret properties
 */
export interface CertificateSecretProperties {
  /** Content type */
  contentType: string;
}

/**
 * Certificate X.509 properties
 */
export interface CertificateX509Properties {
  /** Subject */
  subject: string;

  /** Extended key usage */
  extendedKeyUsage?: string[];

  /** Key usage */
  keyUsage?: string[];

  /** Subject alternative names */
  subjectAlternativeNames?: SubjectAlternativeName[];

  /** Validity in months */
  validityInMonths: number;
}

/**
 * Certificate lifetime action
 */
export interface CertificateLifetimeAction {
  /** Trigger */
  trigger: CertificateLifetimeTrigger;

  /** Action */
  action: CertificateLifetimeActionType;
}

/**
 * Certificate issuer parameters
 */
export interface CertificateIssuerParameters {
  /** Issuer name */
  name: string;

  /** Certificate type */
  certificateType?: string;

  /** Certificate transparency */
  certificateTransparency?: boolean;
}

/**
 * Vault permissions
 */
export interface VaultPermissions {
  /** Key permissions */
  keys?: KeyPermission[];

  /** Secret permissions */
  secrets?: SecretPermission[];

  /** Certificate permissions */
  certificates?: CertificatePermission[];

  /** Storage permissions */
  storage?: StoragePermission[];
}

/**
 * Subject alternative name
 */
export interface SubjectAlternativeName {
  /** Type */
  type: SubjectAlternativeNameType;

  /** Value */
  value: string;
}

/**
 * Certificate lifetime trigger
 */
export interface CertificateLifetimeTrigger {
  /** Days before expiry */
  daysBeforeExpiry?: number;

  /** Lifetime percentage */
  lifetimePercentage?: number;
}

/**
 * Rotation events
 */
export enum RotationEvent {
  ROTATION_STARTED = "rotation-started",
  ROTATION_COMPLETED = "rotation-completed",
  ROTATION_FAILED = "rotation-failed"
}

/**
 * Certificate lifetime action types
 */
export enum CertificateLifetimeActionType {
  AUTO_RENEW = "auto-renew",
  EMAIL_CONTACTS = "email-contacts"
}

/**
 * Subject alternative name types
 */
export enum SubjectAlternativeNameType {
  DNS_NAME = "dns-name",
  EMAIL = "email",
  UPN = "upn",
  IP_ADDRESS = "ip-address"
}

/**
 * Key permissions
 */
export enum KeyPermission {
  BACKUP = "backup",
  CREATE = "create",
  DECRYPT = "decrypt",
  DELETE = "delete",
  ENCRYPT = "encrypt",
  GET = "get",
  IMPORT = "import",
  LIST = "list",
  PURGE = "purge",
  RECOVER = "recover",
  RESTORE = "restore",
  SIGN = "sign",
  UNWRAP_KEY = "unwrap-key",
  UPDATE = "update",
  VERIFY = "verify",
  WRAP_KEY = "wrap-key"
}

/**
 * Secret permissions
 */
export enum SecretPermission {
  BACKUP = "backup",
  DELETE = "delete",
  GET = "get",
  LIST = "list",
  PURGE = "purge",
  RECOVER = "recover",
  RESTORE = "restore",
  SET = "set"
}

/**
 * Certificate permissions
 */
export enum CertificatePermission {
  BACKUP = "backup",
  CREATE = "create",
  DELETE = "delete",
  DELETE_ISSUERS = "delete-issuers",
  GET = "get",
  GET_ISSUERS = "get-issuers",
  IMPORT = "import",
  LIST = "list",
  LIST_ISSUERS = "list-issuers",
  MANAGE_CONTACTS = "manage-contacts",
  MANAGE_ISSUERS = "manage-issuers",
  PURGE = "purge",
  RECOVER = "recover",
  RESTORE = "restore",
  SET_ISSUERS = "set-issuers",
  UPDATE = "update"
}

/**
 * Storage permissions
 */
export enum StoragePermission {
  BACKUP = "backup",
  DELETE = "delete",
  DELETE_SAS = "delete-sas",
  GET = "get",
  GET_SAS = "get-sas",
  LIST = "list",
  LIST_SAS = "list-sas",
  PURGE = "purge",
  RECOVER = "recover",
  REGENERATE_KEY = "regenerate-key",
  RESTORE = "restore",
  SET = "set",
  SET_SAS = "set-sas",
  UPDATE = "update"
}

/**
 * Policy condition
 */
export interface PolicyCondition {
  /** Condition operator */
  operator: string;

  /** Condition key */
  key: string;

  /** Condition value */
  value: string | string[];
}

/**
 * Secrets management configuration
 */
export interface SecretsManagementConfig {
  /** Secrets management enabled */
  enabled: boolean;

  /** Secret stores configuration */
  secretStores?: SecretStoreConfig[];

  /** Secrets configuration */
  secrets?: SecretManagerConfig[];

  /** Secret templates */
  secretTemplates?: SecretTemplateConfig[];

  /** Automatic rotation configuration */
  rotationConfig?: SecretRotationGlobalConfig;

  /** Access policies for secrets */
  accessPolicies?: SecretAccessPolicyConfig[];

  /** Backup and recovery configuration */
  backupConfig?: SecretBackupConfig;

  /** Compliance and auditing */
  complianceConfig?: SecretComplianceConfig;

  /** Cross-region replication */
  replicationConfig?: SecretReplicationConfig;

  /** Monitoring and alerting */
  monitoringConfig?: SecretMonitoringConfig;
}

/**
 * Secret store configuration
 */
export interface SecretStoreConfig {
  /** Store name */
  name: string;

  /** Store description */
  description?: string;

  /** Store type */
  storeType: SecretStoreType;

  /** Store region */
  region?: string;

  /** Access policies */
  accessPolicies?: SecretStoreAccessPolicy[];

  /** Network access rules */
  networkRules?: SecretNetworkRule[];

  /** Encryption configuration */
  encryptionConfig?: SecretEncryptionConfig;

  /** Backup configuration */
  backupEnabled?: boolean;

  /** Soft delete configuration */
  softDeleteConfig?: SecretSoftDeleteConfig;

  /** Tags */
  tags?: Record<string, string>;
}

/**
 * Secret manager configuration (enhanced)
 */
export interface SecretManagerConfig {
  /** Secret name */
  name: string;

  /** Secret description */
  description?: string;

  /** Secret value (for creation) */
  value?: string;

  /** Secret type */
  secretType: SecretType;

  /** Content type */
  contentType?: string;

  /** Secret format */
  format?: SecretFormat;

  /** Secret versions configuration */
  versioning?: SecretVersioningConfig;

  /** Automatic rotation */
  autoRotation?: SecretAutoRotationConfig;

  /** Manual rotation */
  manualRotation?: SecretManualRotationConfig;

  /** Access policies */
  accessPolicies?: SecretAccessPolicy[];

  /** Expiration configuration */
  expirationConfig?: SecretExpirationConfig;

  /** Notification configuration */
  notifications?: SecretNotificationConfig[];

  /** Cross-region replication */
  replication?: SecretReplicationPolicy[];

  /** Backup configuration */
  backup?: SecretBackupPolicy;

  /** Compliance requirements */
  compliance?: SecretComplianceRequirement[];

  /** Tags */
  tags?: Record<string, string>;

  /** Custom metadata */
  metadata?: Record<string, any>;
}

/**
 * Secret template configuration
 */
export interface SecretTemplateConfig {
  /** Template name */
  name: string;

  /** Template description */
  description?: string;

  /** Template type */
  templateType: SecretTemplateType;

  /** Template schema */
  schema: SecretTemplateSchema;

  /** Default values */
  defaults?: Record<string, any>;

  /** Validation rules */
  validation?: SecretValidationRule[];

  /** Required fields */
  requiredFields?: string[];

  /** Optional fields */
  optionalFields?: string[];
}

/**
 * Secret rotation global configuration
 */
export interface SecretRotationGlobalConfig {
  /** Global rotation enabled */
  enabled: boolean;

  /** Default rotation interval in days */
  defaultIntervalDays: number;

  /** Rotation window configuration */
  rotationWindow?: SecretRotationWindow;

  /** Rotation notification settings */
  notifications?: RotationNotificationConfig[];

  /** Rotation failure handling */
  failureHandling?: RotationFailureHandling;

  /** Rotation monitoring */
  monitoring?: RotationMonitoringConfig;
}

/**
 * Secret access policy configuration
 */
export interface SecretAccessPolicyConfig {
  /** Policy name */
  name: string;

  /** Policy description */
  description?: string;

  /** Principal (user, role, service) */
  principal: SecretPrincipal;

  /** Allowed operations */
  operations: SecretOperation[];

  /** Resource patterns */
  resources?: string[];

  /** Conditions */
  conditions?: SecretPolicyCondition[];

  /** Time-based restrictions */
  timeRestrictions?: SecretTimeRestriction[];

  /** IP-based restrictions */
  ipRestrictions?: string[];

  /** Policy effect */
  effect: PolicyEffect;
}

/**
 * Secret backup configuration
 */
export interface SecretBackupConfig {
  /** Backup enabled */
  enabled: boolean;

  /** Backup frequency */
  frequency: SecretBackupFrequency;

  /** Retention period in days */
  retentionDays: number;

  /** Cross-region backup */
  crossRegionBackup?: boolean;

  /** Backup encryption */
  encryptionEnabled?: boolean;

  /** Backup compression */
  compressionEnabled?: boolean;

  /** Backup verification */
  verificationEnabled?: boolean;
}

/**
 * Secret compliance configuration
 */
export interface SecretComplianceConfig {
  /** Compliance standards */
  standards: SecretComplianceStandard[];

  /** Audit logging */
  auditLogging: boolean;

  /** Compliance monitoring */
  monitoring: boolean;

  /** Compliance reporting */
  reporting: boolean;

  /** Data residency requirements */
  dataResidency?: string[];

  /** Retention policies */
  retentionPolicies?: SecretRetentionPolicy[];

  /** Classification requirements */
  classification?: SecretClassificationConfig;
}

/**
 * Secret replication configuration
 */
export interface SecretReplicationConfig {
  /** Replication enabled */
  enabled: boolean;

  /** Target regions */
  targetRegions: string[];

  /** Replication mode */
  mode: SecretReplicationMode;

  /** Encryption in transit */
  encryptionInTransit: boolean;

  /** Conflict resolution */
  conflictResolution: SecretConflictResolution;
}

/**
 * Secret monitoring configuration
 */
export interface SecretMonitoringConfig {
  /** Monitoring enabled */
  enabled: boolean;

  /** Metrics collection */
  metricsEnabled: boolean;

  /** Alerting configuration */
  alerting?: SecretAlertingConfig;

  /** Dashboard configuration */
  dashboard?: SecretDashboardConfig;

  /** Log aggregation */
  logAggregation?: SecretLogAggregationConfig;
}

/**
 * Secret store types
 */
export enum SecretStoreType {
  AWS_SECRETS_MANAGER = "aws-secrets-manager",
  AZURE_KEY_VAULT = "azure-key-vault",
  GCP_SECRET_MANAGER = "gcp-secret-manager",
  HASHICORP_VAULT = "hashicorp-vault",
  KUBERNETES_SECRETS = "kubernetes-secrets"
}

/**
 * Secret store access policy
 */
export interface SecretStoreAccessPolicy {
  /** Policy name */
  name: string;

  /** Principal */
  principal: string;

  /** Permissions */
  permissions: SecretStorePermission[];

  /** Conditions */
  conditions?: PolicyCondition[];
}

/**
 * Secret network rule
 */
export interface SecretNetworkRule {
  /** Rule type */
  type: SecretNetworkRuleType;

  /** Source */
  source: string;

  /** Action */
  action: NetworkRuleAction;

  /** Description */
  description?: string;
}

/**
 * Secret encryption configuration
 */
export interface SecretEncryptionConfig {
  /** Encryption enabled */
  enabled: boolean;

  /** Encryption key */
  keyId?: string;

  /** Encryption algorithm */
  algorithm?: string;

  /** Key rotation */
  keyRotation?: boolean;
}

/**
 * Secret soft delete configuration
 */
export interface SecretSoftDeleteConfig {
  /** Soft delete enabled */
  enabled: boolean;

  /** Retention period in days */
  retentionDays: number;

  /** Purge protection */
  purgeProtection?: boolean;
}

/**
 * Secret format
 */
export enum SecretFormat {
  TEXT = "text",
  JSON = "json",
  YAML = "yaml",
  XML = "xml",
  BINARY = "binary",
  KEY_VALUE = "key-value"
}

/**
 * Secret versioning configuration
 */
export interface SecretVersioningConfig {
  /** Versioning enabled */
  enabled: boolean;

  /** Maximum versions */
  maxVersions?: number;

  /** Version labels */
  versionLabels?: string[];

  /** Automatic cleanup */
  autoCleanup?: boolean;
}

/**
 * Secret auto rotation configuration
 */
export interface SecretAutoRotationConfig {
  /** Auto rotation enabled */
  enabled: boolean;

  /** Rotation interval in days */
  intervalDays: number;

  /** Rotation function */
  rotationFunction?: string;

  /** Rotation schedule */
  schedule?: string;

  /** Rotation window */
  window?: SecretRotationWindow;
}

/**
 * Secret manual rotation configuration
 */
export interface SecretManualRotationConfig {
  /** Manual rotation enabled */
  enabled: boolean;

  /** Rotation approvers */
  approvers?: string[];

  /** Rotation notification */
  notifications?: SecretNotificationConfig[];
}

/**
 * Secret expiration configuration
 */
export interface SecretExpirationConfig {
  /** Expiration enabled */
  enabled: boolean;

  /** Expiration date */
  expirationDate?: Date;

  /** Warning period in days */
  warningDays?: number;

  /** Auto-renewal */
  autoRenewal?: boolean;
}

/**
 * Secret notification configuration
 */
export interface SecretNotificationConfig {
  /** Notification type */
  type: SecretNotificationType;

  /** Target */
  target: string;

  /** Events */
  events: SecretNotificationEvent[];

  /** Template */
  template?: string;
}

/**
 * Secret replication policy
 */
export interface SecretReplicationPolicy {
  /** Target region */
  region: string;

  /** Replication mode */
  mode: SecretReplicationMode;

  /** Encryption key */
  encryptionKey?: string;

  /** Enabled */
  enabled: boolean;
}

/**
 * Secret backup policy
 */
export interface SecretBackupPolicy {
  /** Backup enabled */
  enabled: boolean;

  /** Backup frequency */
  frequency: SecretBackupFrequency;

  /** Retention days */
  retentionDays: number;

  /** Cross-region backup */
  crossRegion?: boolean;
}

/**
 * Secret compliance requirement
 */
export interface SecretComplianceRequirement {
  /** Standard */
  standard: SecretComplianceStandard;

  /** Required */
  required: boolean;

  /** Configuration */
  configuration?: Record<string, any>;
}

/**
 * Secret template type
 */
export enum SecretTemplateType {
  DATABASE_CREDENTIALS = "database-credentials",
  API_CREDENTIALS = "api-credentials",
  CERTIFICATE = "certificate",
  SSH_KEY = "ssh-key",
  OAUTH_TOKEN = "oauth-token",
  CUSTOM = "custom"
}

/**
 * Secret template schema
 */
export interface SecretTemplateSchema {
  /** Schema type */
  type: string;

  /** Properties */
  properties: Record<string, SecretTemplateProperty>;

  /** Required fields */
  required?: string[];

  /** Additional properties allowed */
  additionalProperties?: boolean;
}

/**
 * Secret template property
 */
export interface SecretTemplateProperty {
  /** Property type */
  type: string;

  /** Description */
  description?: string;

  /** Default value */
  default?: any;

  /** Validation pattern */
  pattern?: string;

  /** Minimum length */
  minLength?: number;

  /** Maximum length */
  maxLength?: number;
}

/**
 * Secret validation rule
 */
export interface SecretValidationRule {
  /** Rule name */
  name: string;

  /** Rule type */
  type: SecretValidationRuleType;

  /** Rule configuration */
  configuration: Record<string, any>;

  /** Error message */
  errorMessage?: string;
}

/**
 * Secret rotation window
 */
export interface SecretRotationWindow {
  /** Start time */
  startTime: string;

  /** Duration in hours */
  durationHours: number;

  /** Time zone */
  timeZone?: string;

  /** Days of week */
  daysOfWeek?: number[];
}

/**
 * Rotation failure handling
 */
export interface RotationFailureHandling {
  /** Retry attempts */
  retryAttempts: number;

  /** Retry delay in minutes */
  retryDelayMinutes: number;

  /** Rollback on failure */
  rollbackOnFailure: boolean;

  /** Notification on failure */
  notifyOnFailure: boolean;
}

/**
 * Rotation monitoring configuration
 */
export interface RotationMonitoringConfig {
  /** Monitoring enabled */
  enabled: boolean;

  /** Metrics collection */
  metricsEnabled: boolean;

  /** Alerting enabled */
  alertingEnabled: boolean;

  /** Dashboard enabled */
  dashboardEnabled: boolean;
}

/**
 * Secret principal
 */
export interface SecretPrincipal {
  /** Principal type */
  type: SecretPrincipalType;

  /** Principal identifier */
  identifier: string;

  /** Principal name */
  name?: string;
}

/**
 * Secret policy condition
 */
export interface SecretPolicyCondition {
  /** Condition key */
  key: string;

  /** Condition operator */
  operator: SecretConditionOperator;

  /** Condition values */
  values: string[];
}

/**
 * Secret time restriction
 */
export interface SecretTimeRestriction {
  /** Start time */
  startTime: string;

  /** End time */
  endTime: string;

  /** Days of week */
  daysOfWeek?: number[];

  /** Time zone */
  timeZone?: string;
}

/**
 * Secret replication mode
 */
export enum SecretReplicationMode {
  SYNCHRONOUS = "synchronous",
  ASYNCHRONOUS = "asynchronous",
  EVENTUAL_CONSISTENCY = "eventual-consistency"
}

/**
 * Secret conflict resolution
 */
export enum SecretConflictResolution {
  LAST_WRITER_WINS = "last-writer-wins",
  FIRST_WRITER_WINS = "first-writer-wins",
  MANUAL_RESOLUTION = "manual-resolution"
}

/**
 * Secret alerting configuration
 */
export interface SecretAlertingConfig {
  /** Alerting enabled */
  enabled: boolean;

  /** Alert rules */
  rules: SecretAlertRule[];

  /** Notification channels */
  channels: SecretAlertChannel[];
}

/**
 * Secret dashboard configuration
 */
export interface SecretDashboardConfig {
  /** Dashboard enabled */
  enabled: boolean;

  /** Dashboard name */
  name: string;

  /** Widgets */
  widgets: SecretDashboardWidget[];
}

/**
 * Secret log aggregation configuration
 */
export interface SecretLogAggregationConfig {
  /** Log aggregation enabled */
  enabled: boolean;

  /** Log retention days */
  retentionDays: number;

  /** Log format */
  format: SecretLogFormat;

  /** Export configuration */
  export?: SecretLogExportConfig;
}

/**
 * Secret store permissions
 */
export enum SecretStorePermission {
  READ = "read",
  WRITE = "write",
  DELETE = "delete",
  LIST = "list",
  ADMIN = "admin"
}

/**
 * Secret network rule type
 */
export enum SecretNetworkRuleType {
  IP_ADDRESS = "ip-address",
  IP_RANGE = "ip-range",
  SUBNET = "subnet",
  VPC = "vpc",
  SERVICE_ENDPOINT = "service-endpoint"
}

/**
 * Secret backup frequency
 */
export enum SecretBackupFrequency {
  HOURLY = "hourly",
  DAILY = "daily",
  WEEKLY = "weekly",
  MONTHLY = "monthly"
}

/**
 * Secret compliance standard
 */
export enum SecretComplianceStandard {
  SOC_2 = "soc-2",
  ISO_27001 = "iso-27001",
  PCI_DSS = "pci-dss",
  HIPAA = "hipaa",
  GDPR = "gdpr",
  FedRAMP = "fedramp",
  FIPS_140_2 = "fips-140-2"
}

/**
 * Secret retention policy
 */
export interface SecretRetentionPolicy {
  /** Policy name */
  name: string;

  /** Retention period in days */
  retentionDays: number;

  /** Auto-delete after retention */
  autoDelete: boolean;

  /** Archive before deletion */
  archiveBeforeDelete?: boolean;
}

/**
 * Secret classification configuration
 */
export interface SecretClassificationConfig {
  /** Classification enabled */
  enabled: boolean;

  /** Classification levels */
  levels: SecretClassificationLevel[];

  /** Default classification */
  defaultLevel: string;

  /** Auto-classification rules */
  autoClassificationRules?: SecretAutoClassificationRule[];
}

/**
 * Secret notification type
 */
export enum SecretNotificationType {
  EMAIL = "email",
  SMS = "sms",
  WEBHOOK = "webhook",
  SLACK = "slack",
  TEAMS = "teams"
}

/**
 * Secret notification event
 */
export enum SecretNotificationEvent {
  CREATED = "created",
  UPDATED = "updated",
  DELETED = "deleted",
  ACCESSED = "accessed",
  ROTATED = "rotated",
  EXPIRED = "expired",
  EXPIRING_SOON = "expiring-soon",
  ROTATION_FAILED = "rotation-failed"
}

/**
 * Secret validation rule type
 */
export enum SecretValidationRuleType {
  REGEX = "regex",
  LENGTH = "length",
  COMPLEXITY = "complexity",
  CUSTOM = "custom"
}

/**
 * Secret principal type
 */
export enum SecretPrincipalType {
  USER = "user",
  GROUP = "group",
  ROLE = "role",
  SERVICE = "service",
  APPLICATION = "application"
}

/**
 * Secret condition operator
 */
export enum SecretConditionOperator {
  EQUALS = "equals",
  NOT_EQUALS = "not-equals",
  CONTAINS = "contains",
  NOT_CONTAINS = "not-contains",
  STARTS_WITH = "starts-with",
  ENDS_WITH = "ends-with",
  REGEX = "regex"
}

/**
 * Policy effect
 */
export enum PolicyEffect {
  ALLOW = "allow",
  DENY = "deny"
}

/**
 * Secret alert rule
 */
export interface SecretAlertRule {
  /** Rule name */
  name: string;

  /** Rule condition */
  condition: string;

  /** Severity */
  severity: SecretAlertSeverity;

  /** Enabled */
  enabled: boolean;
}

/**
 * Secret alert channel
 */
export interface SecretAlertChannel {
  /** Channel name */
  name: string;

  /** Channel type */
  type: SecretNotificationType;

  /** Channel configuration */
  configuration: Record<string, any>;
}

/**
 * Secret dashboard widget
 */
export interface SecretDashboardWidget {
  /** Widget name */
  name: string;

  /** Widget type */
  type: SecretDashboardWidgetType;

  /** Widget configuration */
  configuration: Record<string, any>;
}

/**
 * Secret log format
 */
export enum SecretLogFormat {
  JSON = "json",
  TEXT = "text",
  CSV = "csv",
  SYSLOG = "syslog"
}

/**
 * Secret log export configuration
 */
export interface SecretLogExportConfig {
  /** Export enabled */
  enabled: boolean;

  /** Export destination */
  destination: string;

  /** Export format */
  format: SecretLogFormat;

  /** Export frequency */
  frequency: string;
}

/**
 * Secret classification level
 */
export interface SecretClassificationLevel {
  /** Level name */
  name: string;

  /** Level value */
  value: number;

  /** Level description */
  description?: string;

  /** Level color */
  color?: string;
}

/**
 * Secret auto classification rule
 */
export interface SecretAutoClassificationRule {
  /** Rule name */
  name: string;

  /** Rule pattern */
  pattern: string;

  /** Classification level */
  classificationLevel: string;

  /** Rule enabled */
  enabled: boolean;
}

/**
 * Secret alert severity
 */
export enum SecretAlertSeverity {
  LOW = "low",
  MEDIUM = "medium",
  HIGH = "high",
  CRITICAL = "critical"
}

/**
 * Secret dashboard widget type
 */
export enum SecretDashboardWidgetType {
  METRIC = "metric",
  CHART = "chart",
  TABLE = "table",
  ALERT = "alert"
}

/**
 * Policy document structure
 */
export interface PolicyDocument {
  /** Policy version */
  Version?: string;

  /** Policy statements */
  Statement?: PolicyStatement[];

  /** Azure role definition properties */
  properties?: AzureRoleProperties;

  /** GCP policy bindings */
  bindings?: GcpPolicyBinding[];
}

/**
 * Policy statement (AWS IAM)
 */
export interface PolicyStatement {
  /** Statement ID */
  Sid?: string;

  /** Effect (Allow/Deny) */
  Effect: "Allow" | "Deny";

  /** Actions */
  Action?: string | string[];

  /** Resources */
  Resource?: string | string[];

  /** Principals */
  Principal?: string | string[] | { [key: string]: string | string[] };

  /** Conditions */
  Condition?: { [key: string]: { [key: string]: string | string[] } };

  /** Not actions */
  NotAction?: string | string[];

  /** Not resources */
  NotResource?: string | string[];

  /** Not principals */
  NotPrincipal?: string | string[] | { [key: string]: string | string[] };
}

/**
 * Azure role properties
 */
export interface AzureRoleProperties {
  /** Role name */
  roleName?: string;

  /** Description */
  description?: string;

  /** Assignable scopes */
  assignableScopes?: string[];

  /** Permissions */
  permissions?: AzurePermission[];
}

/**
 * Azure permission
 */
export interface AzurePermission {
  /** Actions */
  actions?: string[];

  /** Not actions */
  notActions?: string[];

  /** Data actions */
  dataActions?: string[];

  /** Not data actions */
  notDataActions?: string[];
}

/**
 * GCP policy binding
 */
export interface GcpPolicyBinding {
  /** Role */
  role: string;

  /** Members */
  members: string[];

  /** Condition */
  condition?: GcpCondition;
}

/**
 * GCP condition
 */
export interface GcpCondition {
  /** Title */
  title?: string;

  /** Description */
  description?: string;

  /** Expression */
  expression: string;
}

/**
 * Access key configuration (AWS)
 */
export interface AccessKeyConfig {
  /** Key ID */
  keyId?: string;

  /** Status (Active/Inactive) */
  status?: "Active" | "Inactive";

  /** Creation date */
  createDate?: Date;

  /** Last used date */
  lastUsedDate?: Date;
}

/**
 * Service account key configuration
 */
export interface ServiceAccountKeyConfig {
  /** Key ID */
  keyId?: string;

  /** Key type */
  keyType?: ServiceAccountKeyType;

  /** Key algorithm */
  keyAlgorithm?: string;

  /** Private key data */
  privateKeyData?: string;

  /** Valid after */
  validAfter?: Date;

  /** Valid before */
  validBefore?: Date;
}

/**
 * Service account key types
 */
export enum ServiceAccountKeyType {
  USER_MANAGED = "USER_MANAGED",
  SYSTEM_MANAGED = "SYSTEM_MANAGED"
}

/**
 * Attachment target
 */
export interface AttachmentTarget {
  /** Target type */
  type: AttachmentTargetType;

  /** Target identifier */
  identifier: string;
}

/**
 * Attachment target types
 */
export enum AttachmentTargetType {
  USER = "user",
  GROUP = "group",
  ROLE = "role",
  SERVICE_ACCOUNT = "service-account",
  APPLICATION = "application"
}

/**
 * Resource access (Azure AD)
 */
export interface ResourceAccess {
  /** Resource app ID */
  resourceAppId: string;

  /** Resource access */
  resourceAccess: ResourceAccessItem[];
}

/**
 * Resource access item
 */
export interface ResourceAccessItem {
  /** ID */
  id: string;

  /** Type */
  type: "Role" | "Scope";
}

/**
 * App role (Azure AD)
 */
export interface AppRole {
  /** ID */
  id: string;

  /** Display name */
  displayName: string;

  /** Description */
  description?: string;

  /** Value */
  value: string;

  /** Allowed member types */
  allowedMemberTypes: string[];

  /** Is enabled */
  isEnabled: boolean;
}

/**
 * OAuth2 permission (Azure AD)
 */
export interface OAuth2Permission {
  /** ID */
  id: string;

  /** Admin consent display name */
  adminConsentDisplayName: string;

  /** Admin consent description */
  adminConsentDescription: string;

  /** User consent display name */
  userConsentDisplayName?: string;

  /** User consent description */
  userConsentDescription?: string;

  /** Value */
  value: string;

  /** Type */
  type: "Admin" | "User";

  /** Is enabled */
  isEnabled: boolean;
}

/**
 * Conditional access policy
 */
export interface ConditionalAccessPolicy {
  /** Policy name */
  name: string;

  /** Conditions */
  conditions: AccessConditions;

  /** Grant controls */
  grantControls?: GrantControls;

  /** Session controls */
  sessionControls?: SessionControls;

  /** State */
  state: "enabled" | "disabled" | "enabledForReportingButNotEnforced";
}

/**
 * Access conditions
 */
export interface AccessConditions {
  /** Users */
  users?: UserCondition;

  /** Applications */
  applications?: ApplicationCondition;

  /** Locations */
  locations?: LocationCondition;

  /** Platforms */
  platforms?: PlatformCondition;

  /** Device states */
  deviceStates?: DeviceStateCondition;
}

/**
 * User condition
 */
export interface UserCondition {
  /** Include users */
  includeUsers?: string[];

  /** Exclude users */
  excludeUsers?: string[];

  /** Include groups */
  includeGroups?: string[];

  /** Exclude groups */
  excludeGroups?: string[];

  /** Include roles */
  includeRoles?: string[];

  /** Exclude roles */
  excludeRoles?: string[];
}

/**
 * Application condition
 */
export interface ApplicationCondition {
  /** Include applications */
  includeApplications?: string[];

  /** Exclude applications */
  excludeApplications?: string[];
}

/**
 * Location condition
 */
export interface LocationCondition {
  /** Include locations */
  includeLocations?: string[];

  /** Exclude locations */
  excludeLocations?: string[];
}

/**
 * Platform condition
 */
export interface PlatformCondition {
  /** Include platforms */
  includePlatforms?: string[];

  /** Exclude platforms */
  excludePlatforms?: string[];
}

/**
 * Device state condition
 */
export interface DeviceStateCondition {
  /** Include device states */
  includeStates?: string[];

  /** Exclude device states */
  excludeStates?: string[];
}

/**
 * Grant controls
 */
export interface GrantControls {
  /** Operator */
  operator: "AND" | "OR";

  /** Built-in controls */
  builtInControls?: string[];

  /** Custom authentication factors */
  customAuthenticationFactors?: string[];

  /** Terms of use */
  termsOfUse?: string[];
}

/**
 * Session controls
 */
export interface SessionControls {
  /** Application enforced restrictions */
  applicationEnforcedRestrictions?: ApplicationEnforcedRestrictions;

  /** Cloud app security */
  cloudAppSecurity?: CloudAppSecurity;

  /** Sign-in frequency */
  signInFrequency?: SignInFrequency;

  /** Persistent browser session */
  persistentBrowserSession?: PersistentBrowserSession;
}

/**
 * Application enforced restrictions
 */
export interface ApplicationEnforcedRestrictions {
  /** Is enabled */
  isEnabled: boolean;
}

/**
 * Cloud app security
 */
export interface CloudAppSecurity {
  /** Is enabled */
  isEnabled: boolean;

  /** Cloud app security type */
  cloudAppSecurityType: "mcasConfigured" | "monitorOnly" | "blockDownloads";
}

/**
 * Sign-in frequency
 */
export interface SignInFrequency {
  /** Is enabled */
  isEnabled: boolean;

  /** Type */
  type: "days" | "hours";

  /** Value */
  value: number;
}

/**
 * Persistent browser session
 */
export interface PersistentBrowserSession {
  /** Is enabled */
  isEnabled: boolean;

  /** Mode */
  mode: "always" | "never";
}

/**
 * IP restriction
 */
export interface IpRestriction {
  /** IP address or CIDR */
  ipAddress: string;

  /** Action */
  action: "allow" | "deny";

  /** Description */
  description?: string;
}

/**
 * Time-based access
 */
export interface TimeBasedAccess {
  /** Days of week */
  daysOfWeek?: string[];

  /** Start time */
  startTime?: string;

  /** End time */
  endTime?: string;

  /** Time zone */
  timeZone?: string;
}

/**
 * Device compliance policy
 */
export interface DeviceCompliancePolicy {
  /** Policy name */
  name: string;

  /** Platform */
  platform: "windows" | "macOS" | "iOS" | "android";

  /** Compliance rules */
  complianceRules: ComplianceRule[];
}

/**
 * Compliance rule
 */
export interface ComplianceRule {
  /** Rule type */
  type: string;

  /** Value */
  value: string;

  /** Operator */
  operator: "equals" | "notEquals" | "greaterThan" | "lessThan";
}

/**
 * Log destination
 */
export interface LogDestination {
  /** Destination type */
  type: "cloudWatch" | "azureMonitor" | "cloudLogging" | "storage";

  /** Destination identifier */
  identifier: string;
}

/**
 * Identity provider
 */
export interface IdentityProvider {
  /** Provider name */
  name: string;

  /** Provider type */
  type: "saml" | "oidc" | "oauth2";

  /** Metadata URL */
  metadataUrl?: string;

  /** Issuer */
  issuer?: string;

  /** Enabled */
  enabled: boolean;
}

/**
 * SAML configuration
 */
export interface SamlConfig {
  /** Entity ID */
  entityId: string;

  /** SSO URL */
  ssoUrl: string;

  /** Certificate */
  certificate: string;

  /** Name ID format */
  nameIdFormat?: string;
}

/**
 * OIDC configuration
 */
export interface OidcConfig {
  /** Client ID */
  clientId: string;

  /** Client secret */
  clientSecret: string;

  /** Discovery URL */
  discoveryUrl: string;

  /** Scopes */
  scopes?: string[];
}

/**
 * Attribute mapping
 */
export interface AttributeMapping {
  /** Source attribute */
  sourceAttribute: string;

  /** Target attribute */
  targetAttribute: string;

  /** Transformation */
  transformation?: string;
}

/**
 * Security output
 */
export interface SecurityOutput {
  /** Security service ID */
  securityId: string;

  /** Security service ARN/URI */
  securityArn: string;

  /** Security service name */
  securityName: string;

  /** Security service type */
  securityType: SecurityType;

  /** Created users */
  users: UserOutput[];

  /** Created groups */
  groups: GroupOutput[];

  /** Created roles */
  roles: RoleOutput[];

  /** Created policies */
  policies: PolicyOutput[];

  /** Created service accounts */
  serviceAccounts: ServiceAccountOutput[];

  /** Created applications */
  applications: ApplicationOutput[];

  /** Key management output */
  keyManagement?: KeyManagementOutput;

  /** Secrets management output */
  secretsManagement?: SecretsManagementOutput;

  /** Security service URL */
  securityUrl?: string;

  /** Provider-specific attributes */
  attributes: Record<string, any>;
}

/**
 * User output
 */
export interface UserOutput {
  /** User ID */
  userId: string;

  /** Username */
  username: string;

  /** User ARN/URI */
  userArn: string;

  /** Access keys */
  accessKeys?: AccessKeyOutput[];

  /** Created date */
  createdDate: Date;
}

/**
 * Group output
 */
export interface GroupOutput {
  /** Group ID */
  groupId: string;

  /** Group name */
  groupName: string;

  /** Group ARN/URI */
  groupArn: string;

  /** Member count */
  memberCount: number;

  /** Created date */
  createdDate: Date;
}

/**
 * Role output
 */
export interface RoleOutput {
  /** Role ID */
  roleId: string;

  /** Role name */
  roleName: string;

  /** Role ARN/URI */
  roleArn: string;

  /** Trust policy */
  trustPolicy?: string;

  /** Created date */
  createdDate: Date;
}

/**
 * Policy output
 */
export interface PolicyOutput {
  /** Policy ID */
  policyId: string;

  /** Policy name */
  policyName: string;

  /** Policy ARN/URI */
  policyArn: string;

  /** Policy version */
  version: string;

  /** Created date */
  createdDate: Date;
}

/**
 * Service account output
 */
export interface ServiceAccountOutput {
  /** Service account ID */
  serviceAccountId: string;

  /** Service account name */
  serviceAccountName: string;

  /** Service account email */
  serviceAccountEmail: string;

  /** Keys */
  keys?: ServiceAccountKeyOutput[];

  /** Created date */
  createdDate: Date;
}

/**
 * Application output
 */
export interface ApplicationOutput {
  /** Application ID */
  applicationId: string;

  /** Application name */
  applicationName: string;

  /** Client ID */
  clientId: string;

  /** Object ID */
  objectId?: string;

  /** Created date */
  createdDate: Date;
}

/**
 * Access key output
 */
export interface AccessKeyOutput {
  /** Access key ID */
  accessKeyId: string;

  /** Status */
  status: string;

  /** Created date */
  createdDate: Date;
}

/**
 * Service account key output
 */
export interface ServiceAccountKeyOutput {
  /** Key ID */
  keyId: string;

  /** Key type */
  keyType: string;

  /** Created date */
  createdDate: Date;
}

/**
 * Key management output
 */
export interface KeyManagementOutput {
  /** Key management service ID */
  keyManagementId: string;

  /** Key management service ARN/URI */
  keyManagementArn: string;

  /** Created encryption keys */
  encryptionKeys: EncryptionKeyOutput[];

  /** Created secrets */
  secrets: SecretOutput[];

  /** Created certificates */
  certificates: CertificateOutput[];

  /** Created key vaults */
  keyVaults: KeyVaultOutput[];

  /** Key management service URL */
  keyManagementUrl?: string;
}

/**
 * Encryption key output
 */
export interface EncryptionKeyOutput {
  /** Key ID */
  keyId: string;

  /** Key name */
  keyName: string;

  /** Key ARN/URI */
  keyArn: string;

  /** Key type */
  keyType: KeyType;

  /** Key usage */
  keyUsage: KeyUsage[];

  /** Key state */
  keyState: KeyState;

  /** Key algorithm */
  algorithm?: KeyAlgorithm;

  /** Created date */
  createdDate: Date;

  /** Expiration date */
  expirationDate?: Date;
}

/**
 * Secret output
 */
export interface SecretOutput {
  /** Secret ID */
  secretId: string;

  /** Secret name */
  secretName: string;

  /** Secret ARN/URI */
  secretArn: string;

  /** Secret type */
  secretType: SecretType;

  /** Current version */
  currentVersion?: string;

  /** Created date */
  createdDate: Date;

  /** Last modified date */
  lastModifiedDate?: Date;

  /** Expiration date */
  expirationDate?: Date;
}

/**
 * Certificate output
 */
export interface CertificateOutput {
  /** Certificate ID */
  certificateId: string;

  /** Certificate name */
  certificateName: string;

  /** Certificate ARN/URI */
  certificateArn: string;

  /** Certificate type */
  certificateType: CertificateType;

  /** Subject */
  subject: string;

  /** Thumbprint */
  thumbprint?: string;

  /** Serial number */
  serialNumber?: string;

  /** Created date */
  createdDate: Date;

  /** Expiration date */
  expirationDate: Date;

  /** Status */
  status: CertificateStatus;
}

/**
 * Key vault output
 */
export interface KeyVaultOutput {
  /** Vault ID */
  vaultId: string;

  /** Vault name */
  vaultName: string;

  /** Vault URI */
  vaultUri: string;

  /** Vault type */
  vaultType: VaultType;

  /** Created date */
  createdDate: Date;

  /** Soft delete enabled */
  softDeleteEnabled: boolean;

  /** Purge protection enabled */
  purgeProtectionEnabled: boolean;
}

/**
 * Certificate status
 */
export enum CertificateStatus {
  ACTIVE = "active",
  EXPIRED = "expired",
  REVOKED = "revoked",
  PENDING = "pending",
  FAILED = "failed"
}

/**
 * Secrets management output
 */
export interface SecretsManagementOutput {
  /** Secrets management service ID */
  secretsManagementId: string;

  /** Secrets management service ARN/URI */
  secretsManagementArn: string;

  /** Created secret stores */
  secretStores: SecretStoreOutput[];

  /** Created secrets */
  secrets: SecretManagerOutput[];

  /** Secret templates */
  secretTemplates: SecretTemplateOutput[];

  /** Secrets management service URL */
  secretsManagementUrl?: string;

  /** Monitoring dashboard URL */
  dashboardUrl?: string;
}

/**
 * Secret store output
 */
export interface SecretStoreOutput {
  /** Store ID */
  storeId: string;

  /** Store name */
  storeName: string;

  /** Store URI */
  storeUri: string;

  /** Store type */
  storeType: SecretStoreType;

  /** Store region */
  region: string;

  /** Created date */
  createdDate: Date;

  /** Store status */
  status: SecretStoreStatus;

  /** Encryption enabled */
  encryptionEnabled: boolean;

  /** Backup enabled */
  backupEnabled: boolean;
}

/**
 * Secret manager output (enhanced)
 */
export interface SecretManagerOutput {
  /** Secret ID */
  secretId: string;

  /** Secret name */
  secretName: string;

  /** Secret ARN/URI */
  secretArn: string;

  /** Secret type */
  secretType: SecretType;

  /** Secret format */
  format?: SecretFormat;

  /** Current version */
  currentVersion?: string;

  /** Version count */
  versionCount: number;

  /** Created date */
  createdDate: Date;

  /** Last modified date */
  lastModifiedDate?: Date;

  /** Last accessed date */
  lastAccessedDate?: Date;

  /** Expiration date */
  expirationDate?: Date;

  /** Rotation enabled */
  rotationEnabled: boolean;

  /** Last rotation date */
  lastRotationDate?: Date;

  /** Next rotation date */
  nextRotationDate?: Date;

  /** Secret status */
  status: SecretStatus;

  /** Replication regions */
  replicationRegions?: string[];

  /** Compliance status */
  complianceStatus?: SecretComplianceStatus;
}

/**
 * Secret template output
 */
export interface SecretTemplateOutput {
  /** Template ID */
  templateId: string;

  /** Template name */
  templateName: string;

  /** Template type */
  templateType: SecretTemplateType;

  /** Template version */
  version: string;

  /** Created date */
  createdDate: Date;

  /** Usage count */
  usageCount: number;

  /** Template status */
  status: SecretTemplateStatus;
}

/**
 * Secret store status
 */
export enum SecretStoreStatus {
  ACTIVE = "active",
  INACTIVE = "inactive",
  CREATING = "creating",
  DELETING = "deleting",
  ERROR = "error"
}

/**
 * Secret status
 */
export enum SecretStatus {
  ACTIVE = "active",
  INACTIVE = "inactive",
  PENDING_ROTATION = "pending-rotation",
  ROTATING = "rotating",
  EXPIRED = "expired",
  DELETED = "deleted",
  ERROR = "error"
}

/**
 * Secret compliance status
 */
export interface SecretComplianceStatus {
  /** Overall compliance */
  compliant: boolean;

  /** Compliance score */
  score: number;

  /** Failed checks */
  failedChecks: string[];

  /** Last assessment date */
  lastAssessmentDate: Date;
}

/**
 * Secret template status
 */
export enum SecretTemplateStatus {
  ACTIVE = "active",
  INACTIVE = "inactive",
  DEPRECATED = "deprecated",
  DRAFT = "draft"
}

/**
 * Default security configuration
 */
export const DEFAULT_SECURITY_CONFIG: Partial<SecurityConfig> = {
  securityType: SecurityType.IAM_USER,
  users: [],
  groups: [],
  roles: [],
  policies: [],
  serviceAccounts: [],
  applications: [],
  mfaConfig: {
    enabled: false,
    gracePeriodDays: 30,
    trustedDevices: false,
    rememberMfaDays: 30
  },
  passwordPolicy: {
    minLength: 8,
    requireUppercase: true,
    requireLowercase: true,
    requireNumbers: true,
    requireSpecialChars: false,
    expirationDays: 90,
    historyCount: 5,
    lockoutThreshold: 5,
    lockoutDurationMinutes: 30
  },
  auditConfig: {
    enabled: true,
    retentionDays: 90,
    auditEvents: [
      AuditEvent.LOGIN,
      AuditEvent.FAILED_LOGIN,
      AuditEvent.ROLE_ASSIGNMENT,
      AuditEvent.POLICY_CHANGE
    ],
    realTimeMonitoring: false
  },
  keyManagement: {
    enabled: false,
    keys: [],
    secrets: [],
    certificates: [],
    keyVaults: [],
    keyRotation: {
      enabled: false,
      rotationIntervalDays: 365
    },
    accessPolicies: [],
    backupConfig: {
      enabled: false,
      frequency: BackupFrequency.WEEKLY,
      retentionDays: 30
    },
    complianceConfig: {
      standards: [],
      auditLogging: true,
      monitoring: true,
      reporting: false
    }
  },
  secretsManagement: {
    enabled: false,
    secretStores: [],
    secrets: [],
    secretTemplates: [],
    rotationConfig: {
      enabled: false,
      defaultIntervalDays: 90
    },
    accessPolicies: [],
    backupConfig: {
      enabled: false,
      frequency: SecretBackupFrequency.WEEKLY,
      retentionDays: 30
    },
    complianceConfig: {
      standards: [],
      auditLogging: true,
      monitoring: true,
      reporting: false
    }
  }
};
