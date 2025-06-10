/**
 * Multi-Cloud CDK Library - Database
 * 
 * This file contains the main Database class that abstracts
 * relational databases across AWS RDS, Azure SQL Database, and GCP Cloud SQL.
 */

import { Construct } from "constructs";
import { BaseResource } from "../core/base-resource";
import { CloudProvider } from "../core/types";
import { 
  DatabaseConfig, 
  DatabaseOutput,
  DatabaseInstanceClass,
  DEFAULT_DATABASE_CONFIG 
} from "./database-config";
import { DEFAULT_REGIONS } from "../core/instance-mappings";

// Provider-specific implementations
import { AwsDatabase } from "./providers/aws-database";
import { AzureDatabase } from "./providers/azure-database";
import { GcpDatabase } from "./providers/gcp-database";

/**
 * Multi-cloud database abstraction
 * 
 * This class provides a unified interface for creating relational databases
 * across AWS RDS, Azure SQL Database, and GCP Cloud SQL.
 */
export class Database extends BaseResource {
  private providerDatabase!: AwsDatabase | AzureDatabase | GcpDatabase;
  private databaseOutput?: DatabaseOutput;

  constructor(scope: Construct, id: string, config: DatabaseConfig) {
    // Merge with defaults
    const mergedConfig = {
      ...DEFAULT_DATABASE_CONFIG,
      ...config,
      // Ensure region is set
      region: config.region || DEFAULT_REGIONS[config.provider]
    } as DatabaseConfig;

    super(scope, id, mergedConfig);
  }

  /**
   * Validates database-specific configuration
   */
  protected validateConfig(): void {
    super.validateConfig();
    
    // Get the config from the base class
    const config = this.config as DatabaseConfig;
    
    // Validate instance name
    if (!config.instanceName) {
      throw new Error("Database instance name is required");
    }
    
    // Validate instance name format (basic validation)
    const instanceNameRegex = /^[a-zA-Z][a-zA-Z0-9-]*[a-zA-Z0-9]$/;
    if (config.instanceName.length < 1 || config.instanceName.length > 63) {
      throw new Error("Database instance name must be between 1 and 63 characters");
    }
    
    if (!instanceNameRegex.test(config.instanceName)) {
      throw new Error("Database instance name must start with a letter and contain only letters, numbers, and hyphens");
    }
    
    // Validate master username
    if (!config.masterUsername) {
      throw new Error("Master username is required");
    }
    
    // Validate allocated storage
    if (config.allocatedStorageGb < 20) {
      throw new Error("Allocated storage must be at least 20 GB");
    }
    
    if (config.maxAllocatedStorageGb && config.maxAllocatedStorageGb <= config.allocatedStorageGb) {
      throw new Error("Maximum allocated storage must be greater than allocated storage");
    }
    
    // Validate backup retention period
    if (config.backup?.retentionPeriod !== undefined) {
      if (config.backup.retentionPeriod < 0 || config.backup.retentionPeriod > 35) {
        throw new Error("Backup retention period must be between 0 and 35 days");
      }
    }
    
    // Validate monitoring interval
    if (config.monitoring?.monitoringInterval !== undefined) {
      const validIntervals = [0, 1, 5, 10, 15, 30, 60];
      if (!validIntervals.includes(config.monitoring.monitoringInterval)) {
        throw new Error("Monitoring interval must be one of: 0, 1, 5, 10, 15, 30, 60 seconds");
      }
    }
    
    // Validate Performance Insights retention period
    if (config.performanceInsights?.retentionPeriod !== undefined) {
      const validRetentions = [7, 731];
      if (!validRetentions.includes(config.performanceInsights.retentionPeriod)) {
        throw new Error("Performance Insights retention period must be 7 or 731 days");
      }
    }
    
    // Validate parameter group parameters
    if (config.parameterGroup?.parameters) {
      config.parameterGroup.parameters.forEach((param, index) => {
        if (!param.name) {
          throw new Error(`Parameter ${index} must have a name`);
        }
        if (!param.value) {
          throw new Error(`Parameter ${param.name} must have a value`);
        }
      });
    }
    
    // Validate read replicas
    if (config.readReplicas) {
      config.readReplicas.forEach((replica, index) => {
        if (!replica.identifier) {
          throw new Error(`Read replica ${index} must have an identifier`);
        }
      });
    }
    
    // Validate subnet requirements for non-public databases
    if (!config.publiclyAccessible && (!config.subnetIds || config.subnetIds.length < 2)) {
      console.warn("Non-public databases should have at least 2 subnet IDs for high availability");
    }
  }

  /**
   * Creates the provider-specific database
   */
  protected createResource(): void {
    // Get the config from the base class
    const config = this.config as DatabaseConfig;

    // Create provider-specific database
    switch (this.provider) {
      case CloudProvider.AWS:
        this.providerDatabase = new AwsDatabase(this, "aws-rds", config);
        break;
        
      case CloudProvider.AZURE:
        this.providerDatabase = new AzureDatabase(this, "azure-sql", config);
        break;
        
      case CloudProvider.GCP:
        this.providerDatabase = new GcpDatabase(this, "gcp-sql", config);
        break;
        
      default:
        throw new Error(`Unsupported provider: ${this.provider}`);
    }
  }

  /**
   * Get the provider-specific resource ID
   */
  public getResourceId(): string {
    return this.providerDatabase.getResourceId();
  }

  /**
   * Get the provider-specific resource ARN/URI
   */
  public getResourceArn(): string {
    return this.providerDatabase.getResourceArn();
  }

  /**
   * Get database output information
   */
  public getDatabaseOutput(): DatabaseOutput {
    if (!this.databaseOutput) {
      this.databaseOutput = this.providerDatabase.getDatabaseOutput();
    }
    return this.databaseOutput;
  }

  /**
   * Get the database instance ID
   */
  public getInstanceId(): string {
    return this.getDatabaseOutput().instanceId;
  }

  /**
   * Get the database instance name
   */
  public getInstanceName(): string {
    return this.getDatabaseOutput().instanceName;
  }

  /**
   * Get the database endpoint
   */
  public getEndpoint(): string {
    return this.getDatabaseOutput().endpoint;
  }

  /**
   * Get the database port
   */
  public getPort(): number {
    return this.getDatabaseOutput().port;
  }

  /**
   * Get the database name
   */
  public getDatabaseName(): string | undefined {
    return this.getDatabaseOutput().databaseName;
  }

  /**
   * Get the master username
   */
  public getMasterUsername(): string {
    return this.getDatabaseOutput().masterUsername;
  }

  /**
   * Get the database engine
   */
  public getEngine(): string {
    return this.getDatabaseOutput().engine;
  }

  /**
   * Get the engine version
   */
  public getEngineVersion(): string {
    return this.getDatabaseOutput().engineVersion;
  }

  /**
   * Get the instance class
   */
  public getInstanceClass(): string {
    return this.getDatabaseOutput().instanceClass;
  }

  /**
   * Get the database status
   */
  public getStatus(): string {
    return this.getDatabaseOutput().status;
  }

  /**
   * Check if the database is encrypted
   */
  public isEncrypted(): boolean {
    return this.getDatabaseOutput().encrypted;
  }

  /**
   * Check if the database is multi-AZ
   */
  public isMultiAz(): boolean {
    return this.getDatabaseOutput().multiAz;
  }

  /**
   * Check if the database is publicly accessible
   */
  public isPubliclyAccessible(): boolean {
    return this.getDatabaseOutput().publiclyAccessible;
  }

  /**
   * Get read replica identifiers
   */
  public getReadReplicaIdentifiers(): string[] {
    return this.getDatabaseOutput().readReplicaIdentifiers;
  }

  /**
   * Create a read replica (conceptual - would need implementation)
   */
  public createReadReplica(replicaConfig: any): string {
    if ('createReadReplica' in this.providerDatabase) {
      return (this.providerDatabase as any).createReadReplica(replicaConfig);
    } else {
      throw new Error(`Create read replica operation not supported for provider ${this.provider}`);
    }
  }

  /**
   * Create a snapshot (conceptual - would need implementation)
   */
  public createSnapshot(snapshotId: string): string {
    if ('createSnapshot' in this.providerDatabase) {
      return (this.providerDatabase as any).createSnapshot(snapshotId);
    } else {
      throw new Error(`Create snapshot operation not supported for provider ${this.provider}`);
    }
  }

  /**
   * Restore from snapshot (conceptual - would need implementation)
   */
  public restoreFromSnapshot(snapshotId: string, newInstanceId: string): string {
    if ('restoreFromSnapshot' in this.providerDatabase) {
      return (this.providerDatabase as any).restoreFromSnapshot(snapshotId, newInstanceId);
    } else {
      throw new Error(`Restore from snapshot operation not supported for provider ${this.provider}`);
    }
  }

  /**
   * Get database metrics (conceptual - would need implementation)
   */
  public getMetrics(metricNames: string[], startTime: Date, endTime: Date): Promise<any> {
    if ('getMetrics' in this.providerDatabase) {
      return (this.providerDatabase as any).getMetrics(metricNames, startTime, endTime);
    } else {
      throw new Error(`Get metrics operation not supported for provider ${this.provider}`);
    }
  }

  /**
   * Scale the database instance (conceptual - would need implementation)
   */
  public scaleInstance(newInstanceClass: DatabaseInstanceClass): void {
    if ('scaleInstance' in this.providerDatabase) {
      (this.providerDatabase as any).scaleInstance(newInstanceClass);
    } else {
      throw new Error(`Scale instance operation not supported for provider ${this.provider}`);
    }
  }
}

// Re-export types for convenience
export { CloudProvider } from "../core/types";
export { 
  DatabaseConfig, 
  DatabaseOutput, 
  DatabaseEngine,
  DatabaseInstanceClass,
  DatabaseStorageType
} from "./database-config";
