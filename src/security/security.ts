/**
 * Multi-Cloud CDK Library - Security
 *
 * This file contains the main Security class that abstracts
 * identity and access management across AWS IAM, Azure Active Directory (Entra ID), and GCP Cloud IAM.
 */

import { Construct } from 'constructs';
import { BaseResource } from '../core/base-resource';
import { CloudProvider } from '../core/types';
import {
  SecurityConfig,
  SecurityOutput,
  UserConfig,
  GroupConfig,
  RoleConfig,
  PolicyConfig,
  ServiceAccountConfig,
  ApplicationConfig,
  UserOutput,
  GroupOutput,
  RoleOutput,
  PolicyOutput,
  ServiceAccountOutput,
  ApplicationOutput,
  SecurityType,
  EncryptionKeyConfig,
  SecretConfig,
  CertificateConfig,
  KeyVaultConfig,
  EncryptionKeyOutput,
  SecretOutput,
  CertificateOutput,
  KeyVaultOutput,
  KeyManagementOutput,
  DEFAULT_SECURITY_CONFIG,
} from './security-config';
import { DEFAULT_REGIONS } from '../core/instance-mappings';

// Provider-specific implementations
import { AwsSecurity } from './providers/aws-security';
import { AzureSecurity } from './providers/azure-security';
import { GcpSecurity } from './providers/gcp-security';

/**
 * Multi-cloud security service abstraction
 *
 * This class provides a unified interface for identity and access management across:
 * - AWS IAM (Identity and Access Management)
 * - Azure Active Directory (Entra ID)
 * - GCP Cloud IAM
 */
export class Security extends BaseResource {
  private providerSecurity!: AwsSecurity | AzureSecurity | GcpSecurity;

  constructor(scope: Construct, id: string, config: SecurityConfig) {
    // Merge with default configuration
    const mergedConfig = { ...DEFAULT_SECURITY_CONFIG, ...config };

    super(scope, id, mergedConfig);
  }

  /**
   * Validates the security configuration
   */
  protected validateConfig(): void {
    super.validateConfig();

    // Get the config from the base class
    const config = this.config as SecurityConfig;

    // Validate security name
    if (!config.name || config.name.trim().length === 0) {
      throw new Error('Security service name is required');
    }

    // Validate security name format
    if (!/^[a-zA-Z0-9_-]+$/.test(config.name)) {
      throw new Error(
        'Security service name can only contain alphanumeric characters, hyphens, and underscores'
      );
    }

    // Validate security name length
    if (config.name.length > 128) {
      throw new Error('Security service name cannot exceed 128 characters');
    }

    // Validate region support
    const supportedRegions = DEFAULT_REGIONS[this.provider];
    if (!supportedRegions.includes(config.region)) {
      throw new Error(`Region ${config.region} is not supported for provider ${this.provider}`);
    }

    // Validate users
    if (config.users) {
      config.users.forEach((user, index) => {
        if (!user.username || user.username.trim().length === 0) {
          throw new Error(`User ${index} username is required`);
        }
        if (user.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(user.email)) {
          throw new Error(`User ${index} email format is invalid`);
        }
      });
    }

    // Validate groups
    if (config.groups) {
      config.groups.forEach((group, index) => {
        if (!group.name || group.name.trim().length === 0) {
          throw new Error(`Group ${index} name is required`);
        }
      });
    }

    // Validate roles
    if (config.roles) {
      config.roles.forEach((role, index) => {
        if (!role.name || role.name.trim().length === 0) {
          throw new Error(`Role ${index} name is required`);
        }
      });
    }

    // Validate policies
    if (config.policies) {
      config.policies.forEach((policy, index) => {
        if (!policy.name || policy.name.trim().length === 0) {
          throw new Error(`Policy ${index} name is required`);
        }
        if (!policy.document) {
          throw new Error(`Policy ${index} document is required`);
        }
      });
    }

    // Validate service accounts
    if (config.serviceAccounts) {
      config.serviceAccounts.forEach((serviceAccount, index) => {
        if (!serviceAccount.name || serviceAccount.name.trim().length === 0) {
          throw new Error(`Service account ${index} name is required`);
        }
      });
    }

    // Validate applications (Azure AD specific)
    if (config.applications && this.provider !== CloudProvider.AZURE) {
      console.warn('Applications are only supported for Azure Active Directory');
    }

    // Provider-specific validations
    this.validateProviderSpecificConfig(config);
  }

  /**
   * Validates provider-specific configuration
   */
  private validateProviderSpecificConfig(config: SecurityConfig): void {
    switch (this.provider) {
      case CloudProvider.AWS:
        this.validateAwsConfig(config);
        break;
      case CloudProvider.AZURE:
        this.validateAzureConfig(config);
        break;
      case CloudProvider.GCP:
        this.validateGcpConfig(config);
        break;
    }
  }

  /**
   * Validates AWS-specific configuration
   */
  private validateAwsConfig(config: SecurityConfig): void {
    // AWS IAM specific validations
    if (config.users) {
      config.users.forEach((user, index) => {
        if (user.username.length > 64) {
          throw new Error(`AWS IAM user ${index} name cannot exceed 64 characters`);
        }
        if (!/^[a-zA-Z0-9+=,.@_-]+$/.test(user.username)) {
          throw new Error(`AWS IAM user ${index} name contains invalid characters`);
        }
      });
    }

    if (config.roles) {
      config.roles.forEach((role, index) => {
        if (role.name.length > 64) {
          throw new Error(`AWS IAM role ${index} name cannot exceed 64 characters`);
        }
        if (
          role.maxSessionDuration &&
          (role.maxSessionDuration < 3600 || role.maxSessionDuration > 43200)
        ) {
          throw new Error(
            `AWS IAM role ${index} max session duration must be between 1 hour and 12 hours`
          );
        }
      });
    }
  }

  /**
   * Validates Azure-specific configuration
   */
  private validateAzureConfig(config: SecurityConfig): void {
    // Azure AD specific validations
    if (config.users) {
      config.users.forEach((user, index) => {
        if (user.username.length > 113) {
          throw new Error(`Azure AD user ${index} name cannot exceed 113 characters`);
        }
      });
    }

    if (config.applications) {
      config.applications.forEach((app, index) => {
        if (!app.name || app.name.trim().length === 0) {
          throw new Error(`Azure AD application ${index} name is required`);
        }
        if (app.redirectUris?.some(uri => !uri.startsWith('https://'))) {
          console.warn(`Azure AD application ${index} should use HTTPS redirect URIs`);
        }
      });
    }
  }

  /**
   * Validates GCP-specific configuration
   */
  private validateGcpConfig(config: SecurityConfig): void {
    // GCP Cloud IAM specific validations
    if (config.serviceAccounts) {
      config.serviceAccounts.forEach((serviceAccount, index) => {
        if (serviceAccount.name.length > 30) {
          throw new Error(`GCP service account ${index} name cannot exceed 30 characters`);
        }
        if (!/^[a-z](?:[-a-z0-9]{4,28}[a-z0-9])$/.test(serviceAccount.name)) {
          throw new Error(
            `GCP service account ${index} name must be 6-30 characters, start with lowercase letter, and contain only lowercase letters, numbers, and hyphens`
          );
        }
      });
    }
  }

  /**
   * Creates the provider-specific security service
   */
  protected createResource(): void {
    // Get the config from the base class
    const config = this.config as SecurityConfig;

    // Create provider-specific security service
    switch (this.provider) {
      case CloudProvider.AWS:
        this.providerSecurity = new AwsSecurity(this, 'aws-iam', config);
        break;

      case CloudProvider.AZURE:
        this.providerSecurity = new AzureSecurity(this, 'azure-ad', config);
        break;

      case CloudProvider.GCP:
        this.providerSecurity = new GcpSecurity(this, 'gcp-iam', config);
        break;

      default:
        throw new Error(`Unsupported provider: ${this.provider}`);
    }

    // Call createResource on the provider implementation
    this.providerSecurity.createResource();
  }

  /**
   * Get the provider-specific resource ID
   */
  public getResourceId(): string {
    return this.providerSecurity.getResourceId();
  }

  /**
   * Get the provider-specific resource ARN/URI
   */
  public getResourceArn(): string {
    return this.providerSecurity.getResourceArn();
  }

  /**
   * Get the security output
   */
  public getSecurityOutput(): SecurityOutput {
    return this.providerSecurity.getSecurityOutput();
  }

  /**
   * Get the security service ID
   */
  public getSecurityId(): string {
    return this.getSecurityOutput().securityId;
  }

  /**
   * Get the security service name
   */
  public getSecurityName(): string {
    return this.getSecurityOutput().securityName;
  }

  /**
   * Get the security service type
   */
  public getSecurityType(): SecurityType {
    return this.getSecurityOutput().securityType;
  }

  /**
   * Get created users
   */
  public getUsers(): UserOutput[] {
    return this.getSecurityOutput().users;
  }

  /**
   * Get created groups
   */
  public getGroups(): GroupOutput[] {
    return this.getSecurityOutput().groups;
  }

  /**
   * Get created roles
   */
  public getRoles(): RoleOutput[] {
    return this.getSecurityOutput().roles;
  }

  /**
   * Get created policies
   */
  public getPolicies(): PolicyOutput[] {
    return this.getSecurityOutput().policies;
  }

  /**
   * Get created service accounts
   */
  public getServiceAccounts(): ServiceAccountOutput[] {
    return this.getSecurityOutput().serviceAccounts;
  }

  /**
   * Get created applications
   */
  public getApplications(): ApplicationOutput[] {
    return this.getSecurityOutput().applications;
  }

  /**
   * Create a new user
   */
  public createUser(userConfig: UserConfig): UserOutput {
    if ('createUser' in this.providerSecurity) {
      return (this.providerSecurity as any).createUser(userConfig);
    } else {
      throw new Error(`Create user operation not supported for provider ${this.provider}`);
    }
  }

  /**
   * Delete a user
   */
  public deleteUser(username: string): void {
    if ('deleteUser' in this.providerSecurity) {
      (this.providerSecurity as any).deleteUser(username);
    } else {
      throw new Error(`Delete user operation not supported for provider ${this.provider}`);
    }
  }

  /**
   * Create a new group
   */
  public createGroup(groupConfig: GroupConfig): GroupOutput {
    if ('createGroup' in this.providerSecurity) {
      return (this.providerSecurity as any).createGroup(groupConfig);
    } else {
      throw new Error(`Create group operation not supported for provider ${this.provider}`);
    }
  }

  /**
   * Delete a group
   */
  public deleteGroup(groupName: string): void {
    if ('deleteGroup' in this.providerSecurity) {
      (this.providerSecurity as any).deleteGroup(groupName);
    } else {
      throw new Error(`Delete group operation not supported for provider ${this.provider}`);
    }
  }

  /**
   * Create a new role
   */
  public createRole(roleConfig: RoleConfig): RoleOutput {
    if ('createRole' in this.providerSecurity) {
      return (this.providerSecurity as any).createRole(roleConfig);
    } else {
      throw new Error(`Create role operation not supported for provider ${this.provider}`);
    }
  }

  /**
   * Delete a role
   */
  public deleteRole(roleName: string): void {
    if ('deleteRole' in this.providerSecurity) {
      (this.providerSecurity as any).deleteRole(roleName);
    } else {
      throw new Error(`Delete role operation not supported for provider ${this.provider}`);
    }
  }

  /**
   * Create a new policy
   */
  public createPolicy(policyConfig: PolicyConfig): PolicyOutput {
    if ('createPolicy' in this.providerSecurity) {
      return (this.providerSecurity as any).createPolicy(policyConfig);
    } else {
      throw new Error(`Create policy operation not supported for provider ${this.provider}`);
    }
  }

  /**
   * Delete a policy
   */
  public deletePolicy(policyName: string): void {
    if ('deletePolicy' in this.providerSecurity) {
      (this.providerSecurity as any).deletePolicy(policyName);
    } else {
      throw new Error(`Delete policy operation not supported for provider ${this.provider}`);
    }
  }

  /**
   * Attach policy to user
   */
  public attachPolicyToUser(username: string, policyName: string): void {
    if ('attachPolicyToUser' in this.providerSecurity) {
      (this.providerSecurity as any).attachPolicyToUser(username, policyName);
    } else {
      throw new Error(
        `Attach policy to user operation not supported for provider ${this.provider}`
      );
    }
  }

  /**
   * Detach policy from user
   */
  public detachPolicyFromUser(username: string, policyName: string): void {
    if ('detachPolicyFromUser' in this.providerSecurity) {
      (this.providerSecurity as any).detachPolicyFromUser(username, policyName);
    } else {
      throw new Error(
        `Detach policy from user operation not supported for provider ${this.provider}`
      );
    }
  }

  /**
   * Add user to group
   */
  public addUserToGroup(username: string, groupName: string): void {
    if ('addUserToGroup' in this.providerSecurity) {
      (this.providerSecurity as any).addUserToGroup(username, groupName);
    } else {
      throw new Error(`Add user to group operation not supported for provider ${this.provider}`);
    }
  }

  /**
   * Remove user from group
   */
  public removeUserFromGroup(username: string, groupName: string): void {
    if ('removeUserFromGroup' in this.providerSecurity) {
      (this.providerSecurity as any).removeUserFromGroup(username, groupName);
    } else {
      throw new Error(
        `Remove user from group operation not supported for provider ${this.provider}`
      );
    }
  }

  /**
   * Assign role to user
   */
  public assignRoleToUser(username: string, roleName: string): void {
    if ('assignRoleToUser' in this.providerSecurity) {
      (this.providerSecurity as any).assignRoleToUser(username, roleName);
    } else {
      throw new Error(`Assign role to user operation not supported for provider ${this.provider}`);
    }
  }

  /**
   * Unassign role from user
   */
  public unassignRoleFromUser(username: string, roleName: string): void {
    if ('unassignRoleFromUser' in this.providerSecurity) {
      (this.providerSecurity as any).unassignRoleFromUser(username, roleName);
    } else {
      throw new Error(
        `Unassign role from user operation not supported for provider ${this.provider}`
      );
    }
  }

  /**
   * Create service account
   */
  public createServiceAccount(serviceAccountConfig: ServiceAccountConfig): ServiceAccountOutput {
    if ('createServiceAccount' in this.providerSecurity) {
      return (this.providerSecurity as any).createServiceAccount(serviceAccountConfig);
    } else {
      throw new Error(
        `Create service account operation not supported for provider ${this.provider}`
      );
    }
  }

  /**
   * Delete service account
   */
  public deleteServiceAccount(serviceAccountName: string): void {
    if ('deleteServiceAccount' in this.providerSecurity) {
      (this.providerSecurity as any).deleteServiceAccount(serviceAccountName);
    } else {
      throw new Error(
        `Delete service account operation not supported for provider ${this.provider}`
      );
    }
  }

  /**
   * Create application (Azure AD specific)
   */
  public createApplication(applicationConfig: ApplicationConfig): ApplicationOutput {
    if ('createApplication' in this.providerSecurity) {
      return (this.providerSecurity as any).createApplication(applicationConfig);
    } else {
      throw new Error(`Create application operation not supported for provider ${this.provider}`);
    }
  }

  /**
   * Delete application (Azure AD specific)
   */
  public deleteApplication(applicationName: string): void {
    if ('deleteApplication' in this.providerSecurity) {
      (this.providerSecurity as any).deleteApplication(applicationName);
    } else {
      throw new Error(`Delete application operation not supported for provider ${this.provider}`);
    }
  }

  /**
   * Get security metrics
   */
  public getSecurityMetrics(): Promise<any> {
    if ('getSecurityMetrics' in this.providerSecurity) {
      return (this.providerSecurity as any).getSecurityMetrics();
    } else {
      throw new Error(`Get security metrics operation not supported for provider ${this.provider}`);
    }
  }

  /**
   * Get key management output
   */
  public getKeyManagementOutput(): KeyManagementOutput | undefined {
    const output = this.getSecurityOutput();
    return output.keyManagement;
  }

  /**
   * Create encryption key
   */
  public createEncryptionKey(keyConfig: EncryptionKeyConfig): EncryptionKeyOutput {
    if ('createEncryptionKey' in this.providerSecurity) {
      return (this.providerSecurity as any).createEncryptionKey(keyConfig);
    } else {
      throw new Error(
        `Create encryption key operation not supported for provider ${this.provider}`
      );
    }
  }

  /**
   * Delete encryption key
   */
  public deleteEncryptionKey(keyName: string): void {
    if ('deleteEncryptionKey' in this.providerSecurity) {
      (this.providerSecurity as any).deleteEncryptionKey(keyName);
    } else {
      throw new Error(
        `Delete encryption key operation not supported for provider ${this.provider}`
      );
    }
  }

  /**
   * Create secret
   */
  public createSecret(secretConfig: SecretConfig): SecretOutput {
    if ('createSecret' in this.providerSecurity) {
      return (this.providerSecurity as any).createSecret(secretConfig);
    } else {
      throw new Error(`Create secret operation not supported for provider ${this.provider}`);
    }
  }

  /**
   * Delete secret
   */
  public deleteSecret(secretName: string): void {
    if ('deleteSecret' in this.providerSecurity) {
      (this.providerSecurity as any).deleteSecret(secretName);
    } else {
      throw new Error(`Delete secret operation not supported for provider ${this.provider}`);
    }
  }

  /**
   * Get secret value
   */
  public getSecretValue(secretName: string): Promise<string> {
    if ('getSecretValue' in this.providerSecurity) {
      return (this.providerSecurity as any).getSecretValue(secretName);
    } else {
      throw new Error(`Get secret value operation not supported for provider ${this.provider}`);
    }
  }

  /**
   * Update secret value
   */
  public updateSecretValue(secretName: string, value: string): void {
    if ('updateSecretValue' in this.providerSecurity) {
      (this.providerSecurity as any).updateSecretValue(secretName, value);
    } else {
      throw new Error(`Update secret value operation not supported for provider ${this.provider}`);
    }
  }

  /**
   * Create certificate
   */
  public createCertificate(certificateConfig: CertificateConfig): CertificateOutput {
    if ('createCertificate' in this.providerSecurity) {
      return (this.providerSecurity as any).createCertificate(certificateConfig);
    } else {
      throw new Error(`Create certificate operation not supported for provider ${this.provider}`);
    }
  }

  /**
   * Delete certificate
   */
  public deleteCertificate(certificateName: string): void {
    if ('deleteCertificate' in this.providerSecurity) {
      (this.providerSecurity as any).deleteCertificate(certificateName);
    } else {
      throw new Error(`Delete certificate operation not supported for provider ${this.provider}`);
    }
  }

  /**
   * Create key vault
   */
  public createKeyVault(vaultConfig: KeyVaultConfig): KeyVaultOutput {
    if ('createKeyVault' in this.providerSecurity) {
      return (this.providerSecurity as any).createKeyVault(vaultConfig);
    } else {
      throw new Error(`Create key vault operation not supported for provider ${this.provider}`);
    }
  }

  /**
   * Delete key vault
   */
  public deleteKeyVault(vaultName: string): void {
    if ('deleteKeyVault' in this.providerSecurity) {
      (this.providerSecurity as any).deleteKeyVault(vaultName);
    } else {
      throw new Error(`Delete key vault operation not supported for provider ${this.provider}`);
    }
  }

  /**
   * Encrypt data
   */
  public encryptData(keyName: string, plaintext: string): Promise<string> {
    if ('encryptData' in this.providerSecurity) {
      return (this.providerSecurity as any).encryptData(keyName, plaintext);
    } else {
      throw new Error(`Encrypt data operation not supported for provider ${this.provider}`);
    }
  }

  /**
   * Decrypt data
   */
  public decryptData(keyName: string, ciphertext: string): Promise<string> {
    if ('decryptData' in this.providerSecurity) {
      return (this.providerSecurity as any).decryptData(keyName, ciphertext);
    } else {
      throw new Error(`Decrypt data operation not supported for provider ${this.provider}`);
    }
  }

  /**
   * Generate data key
   */
  public generateDataKey(
    keyName: string,
    keySpec?: string
  ): Promise<{ plaintext: string; ciphertext: string }> {
    if ('generateDataKey' in this.providerSecurity) {
      return (this.providerSecurity as any).generateDataKey(keyName, keySpec);
    } else {
      throw new Error(`Generate data key operation not supported for provider ${this.provider}`);
    }
  }

  /**
   * Rotate key
   */
  public rotateKey(keyName: string): void {
    if ('rotateKey' in this.providerSecurity) {
      (this.providerSecurity as any).rotateKey(keyName);
    } else {
      throw new Error(`Rotate key operation not supported for provider ${this.provider}`);
    }
  }

  /**
   * Get secrets management output
   */
  public getSecretsManagementOutput(): any {
    const output = this.getSecurityOutput();
    return output.secretsManagement;
  }

  /**
   * Create secret store
   */
  public createSecretStore(storeConfig: any): any {
    if ('createSecretStore' in this.providerSecurity) {
      return (this.providerSecurity as any).createSecretStore(storeConfig);
    } else {
      throw new Error(`Create secret store operation not supported for provider ${this.provider}`);
    }
  }

  /**
   * Delete secret store
   */
  public deleteSecretStore(storeName: string): void {
    if ('deleteSecretStore' in this.providerSecurity) {
      (this.providerSecurity as any).deleteSecretStore(storeName);
    } else {
      throw new Error(`Delete secret store operation not supported for provider ${this.provider}`);
    }
  }

  /**
   * Create secret from template
   */
  public createSecretFromTemplate(
    templateName: string,
    secretName: string,
    values: Record<string, any>
  ): any {
    if ('createSecretFromTemplate' in this.providerSecurity) {
      return (this.providerSecurity as any).createSecretFromTemplate(
        templateName,
        secretName,
        values
      );
    } else {
      throw new Error(
        `Create secret from template operation not supported for provider ${this.provider}`
      );
    }
  }

  /**
   * Create secret template
   */
  public createSecretTemplate(templateConfig: any): any {
    if ('createSecretTemplate' in this.providerSecurity) {
      return (this.providerSecurity as any).createSecretTemplate(templateConfig);
    } else {
      throw new Error(
        `Create secret template operation not supported for provider ${this.provider}`
      );
    }
  }

  /**
   * Delete secret template
   */
  public deleteSecretTemplate(templateName: string): void {
    if ('deleteSecretTemplate' in this.providerSecurity) {
      (this.providerSecurity as any).deleteSecretTemplate(templateName);
    } else {
      throw new Error(
        `Delete secret template operation not supported for provider ${this.provider}`
      );
    }
  }

  /**
   * Rotate secret
   */
  public rotateSecret(secretName: string): void {
    if ('rotateSecret' in this.providerSecurity) {
      (this.providerSecurity as any).rotateSecret(secretName);
    } else {
      throw new Error(`Rotate secret operation not supported for provider ${this.provider}`);
    }
  }

  /**
   * Get secret versions
   */
  public getSecretVersions(secretName: string): Promise<any[]> {
    if ('getSecretVersions' in this.providerSecurity) {
      return (this.providerSecurity as any).getSecretVersions(secretName);
    } else {
      throw new Error(`Get secret versions operation not supported for provider ${this.provider}`);
    }
  }

  /**
   * Get secret version value
   */
  public getSecretVersionValue(secretName: string, versionId: string): Promise<string> {
    if ('getSecretVersionValue' in this.providerSecurity) {
      return (this.providerSecurity as any).getSecretVersionValue(secretName, versionId);
    } else {
      throw new Error(
        `Get secret version value operation not supported for provider ${this.provider}`
      );
    }
  }

  /**
   * Replicate secret
   */
  public replicateSecret(secretName: string, targetRegions: string[]): void {
    if ('replicateSecret' in this.providerSecurity) {
      (this.providerSecurity as any).replicateSecret(secretName, targetRegions);
    } else {
      throw new Error(`Replicate secret operation not supported for provider ${this.provider}`);
    }
  }

  /**
   * Get secret compliance status
   */
  public getSecretComplianceStatus(secretName: string): Promise<any> {
    if ('getSecretComplianceStatus' in this.providerSecurity) {
      return (this.providerSecurity as any).getSecretComplianceStatus(secretName);
    } else {
      throw new Error(
        `Get secret compliance status operation not supported for provider ${this.provider}`
      );
    }
  }

  /**
   * Backup secret
   */
  public backupSecret(secretName: string): Promise<string> {
    if ('backupSecret' in this.providerSecurity) {
      return (this.providerSecurity as any).backupSecret(secretName);
    } else {
      throw new Error(`Backup secret operation not supported for provider ${this.provider}`);
    }
  }

  /**
   * Restore secret
   */
  public restoreSecret(backupData: string): Promise<any> {
    if ('restoreSecret' in this.providerSecurity) {
      return (this.providerSecurity as any).restoreSecret(backupData);
    } else {
      throw new Error(`Restore secret operation not supported for provider ${this.provider}`);
    }
  }
}
