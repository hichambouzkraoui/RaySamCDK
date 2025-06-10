import { Construct } from 'constructs';
import { BaseResource } from '../core/base-resource';
import { CloudProvider, BaseResourceConfig } from '../core/types';
import {
  DataWarehouseConfig,
  DataWarehouseOutput,
  DataWarehouseType,
  DataWarehouseNodeType,
  DataWarehouseParameter,
  QueryMonitoringRule,
  DataShare,
  MlModel,
  DEFAULT_DATAWAREHOUSE_CONFIG,
} from './datawarehouse-config';
import { AwsDataWarehouse } from './providers/aws-datawarehouse';
import { AzureDataWarehouse } from './providers/azure-datawarehouse';
import { GcpDataWarehouse } from './providers/gcp-datawarehouse';

/**
 * Multi-cloud data warehouse service
 *
 * Provides unified data warehouse capabilities across AWS Redshift,
 * Azure Synapse Analytics, and GCP BigQuery.
 */
export class DataWarehouse extends BaseResource {
  protected readonly config: DataWarehouseConfig;
  private readonly providerDataWarehouse: AwsDataWarehouse | AzureDataWarehouse | GcpDataWarehouse;

  constructor(scope: Construct, id: string, config: DataWarehouseConfig) {
    // Create base resource config from data warehouse config
    const baseConfig: BaseResourceConfig = {
      provider: config.provider,
      region: config.region,
      name: config.name,
      tags: config.tags,
    };

    super(scope, id, baseConfig);

    // Merge with default configuration
    this.config = {
      ...DEFAULT_DATAWAREHOUSE_CONFIG,
      ...config,
    };

    // Validate configuration
    this.validateDataWarehouseConfig(this.config);

    // Create provider-specific data warehouse service
    switch (this.config.provider) {
      case CloudProvider.AWS:
        this.providerDataWarehouse = new AwsDataWarehouse(scope, `${id}-aws`, this.config);
        break;
      case CloudProvider.AZURE:
        this.providerDataWarehouse = new AzureDataWarehouse(scope, `${id}-azure`, this.config);
        break;
      case CloudProvider.GCP:
        this.providerDataWarehouse = new GcpDataWarehouse(scope, `${id}-gcp`, this.config);
        break;
      default:
        throw new Error(`Unsupported cloud provider: ${this.config.provider}`);
    }
  }

  /**
   * Create data warehouse resources
   */
  protected createResource(): void {
    // Resources are created by provider-specific implementations
    console.log(`Data warehouse service ${this.config.clusterName} created successfully`);
  }

  /**
   * Get data warehouse resource ID
   */
  public getResourceId(): string {
    const output = this.getDataWarehouseOutput();
    return output.clusterId;
  }

  /**
   * Get data warehouse resource ARN
   */
  public getResourceArn(): string {
    const output = this.getDataWarehouseOutput();
    return output.arn;
  }

  /**
   * Validate base resource configuration
   */
  protected validateConfig(): void {
    // Base validation is handled by validateDataWarehouseConfig
  }

  /**
   * Validate data warehouse configuration
   */
  private validateDataWarehouseConfig(config: DataWarehouseConfig): void {
    // Validate required fields
    if (!config.clusterName || config.clusterName.trim().length === 0) {
      throw new Error('Data warehouse cluster name is required');
    }

    if (!config.region || config.region.trim().length === 0) {
      throw new Error('Region is required');
    }

    // Validate cluster name format
    const namePattern = /^[a-zA-Z][a-zA-Z0-9-]*$/;
    if (!namePattern.test(config.clusterName)) {
      throw new Error(
        'Data warehouse cluster name must start with a letter and contain only letters, numbers, and hyphens'
      );
    }

    // Validate cluster name length
    if (config.clusterName.length > 63) {
      throw new Error('Data warehouse cluster name cannot exceed 63 characters');
    }

    // Validate warehouse type-specific configurations
    if (
      config.warehouseType === DataWarehouseType.REDSHIFT ||
      config.warehouseType === DataWarehouseType.REDSHIFT_SERVERLESS
    ) {
      // Redshift-specific validations
      if (config.port && (config.port < 1150 || config.port > 65535)) {
        throw new Error('Redshift port must be between 1150 and 65535');
      }

      if (config.numberOfNodes && config.numberOfNodes < 1) {
        throw new Error('Number of nodes must be at least 1 for Redshift');
      }

      if (config.numberOfNodes && config.numberOfNodes > 128) {
        throw new Error('Maximum 128 nodes allowed for Redshift cluster');
      }

      // Validate master credentials for Redshift
      if (!config.masterUsername || config.masterUsername.trim().length === 0) {
        throw new Error('Master username is required for Redshift');
      }

      if (config.masterUsername.length > 128) {
        throw new Error('Master username cannot exceed 128 characters');
      }

      if (config.masterPassword && config.masterPassword.length < 8) {
        throw new Error('Master password must be at least 8 characters for Redshift');
      }

      if (config.masterPassword && config.masterPassword.length > 64) {
        throw new Error('Master password cannot exceed 64 characters for Redshift');
      }

      // Validate automated snapshot retention
      if (
        config.automatedSnapshotRetentionPeriod &&
        (config.automatedSnapshotRetentionPeriod < 0 ||
          config.automatedSnapshotRetentionPeriod > 35)
      ) {
        throw new Error('Automated snapshot retention period must be between 0 and 35 days');
      }
    } else if (config.warehouseType?.startsWith('synapse')) {
      // Azure Synapse-specific validations
      if (config.port && config.port !== 1433) {
        console.warn('Azure Synapse Analytics typically uses port 1433');
      }

      // Validate DWU settings for SQL pools
      if (config.warehouseType === DataWarehouseType.SYNAPSE_SQL_POOL) {
        const validDwuNodes = [
          DataWarehouseNodeType.DW100C,
          DataWarehouseNodeType.DW200C,
          DataWarehouseNodeType.DW300C,
          DataWarehouseNodeType.DW400C,
          DataWarehouseNodeType.DW500C,
          DataWarehouseNodeType.DW1000C,
          DataWarehouseNodeType.DW1500C,
          DataWarehouseNodeType.DW2000C,
          DataWarehouseNodeType.DW2500C,
          DataWarehouseNodeType.DW3000C,
          DataWarehouseNodeType.DW5000C,
          DataWarehouseNodeType.DW6000C,
          DataWarehouseNodeType.DW7500C,
          DataWarehouseNodeType.DW10000C,
          DataWarehouseNodeType.DW15000C,
          DataWarehouseNodeType.DW30000C,
        ];

        if (config.nodeType && !validDwuNodes.includes(config.nodeType)) {
          console.warn(`Node type ${config.nodeType} may not be valid for Azure Synapse SQL Pool`);
        }
      }
    } else if (
      config.warehouseType === DataWarehouseType.BIGQUERY ||
      config.warehouseType === DataWarehouseType.BIGQUERY_OMNI
    ) {
      // BigQuery-specific validations
      if (config.numberOfNodes && config.numberOfNodes > 1) {
        console.warn('BigQuery is serverless and does not use traditional node-based scaling');
      }

      if (config.masterUsername || config.masterPassword) {
        console.warn('BigQuery uses IAM for authentication, master credentials are not needed');
      }

      if (config.port) {
        console.warn('BigQuery is accessed via HTTPS API, port configuration is not applicable');
      }

      // Validate dataset name for BigQuery
      if (config.databaseName) {
        const datasetPattern = /^[a-zA-Z0-9_]+$/;
        if (!datasetPattern.test(config.databaseName)) {
          throw new Error(
            'BigQuery dataset name can only contain letters, numbers, and underscores'
          );
        }
      }
    }

    // Validate node configuration
    if (config.numberOfNodes && config.numberOfNodes < 1) {
      throw new Error('Number of nodes must be at least 1');
    }

    // Validate backup configuration
    if (config.backup) {
      if (config.backup.retentionPeriod < 0 || config.backup.retentionPeriod > 35) {
        throw new Error('Backup retention period must be between 0 and 35 days');
      }
    }

    // Validate snapshot configuration
    if (config.snapshot) {
      if (
        config.snapshot.retentionPeriod &&
        (config.snapshot.retentionPeriod < 0 || config.snapshot.retentionPeriod > 35)
      ) {
        throw new Error('Snapshot retention period must be between 0 and 35 days');
      }
    }

    // Validate parameter group
    if (config.parameterGroup?.parameters) {
      config.parameterGroup.parameters.forEach((param, index) => {
        if (!param.name || param.name.trim().length === 0) {
          throw new Error(`Parameter at index ${index} must have a name`);
        }
        if (param.value === undefined || param.value === null) {
          throw new Error(`Parameter '${param.name}' must have a value`);
        }
      });
    }

    // Validate subnet configuration
    if (config.subnetIds && config.subnetIds.length < 2) {
      console.warn(
        'At least 2 subnets in different availability zones are recommended for high availability'
      );
    }

    // Validate workload management
    if (config.workloadManagement?.wlmConfiguration?.queueConfigurations) {
      let totalMemoryPercent = 0;
      config.workloadManagement.wlmConfiguration.queueConfigurations.forEach((queue, index) => {
        if (!queue.queueName || queue.queueName.trim().length === 0) {
          throw new Error(`Queue at index ${index} must have a name`);
        }
        if (queue.memoryPercent < 0 || queue.memoryPercent > 100) {
          throw new Error(`Queue '${queue.queueName}' memory percent must be between 0 and 100`);
        }
        if (queue.maxConcurrentQueries < 1) {
          throw new Error(`Queue '${queue.queueName}' must allow at least 1 concurrent query`);
        }
        totalMemoryPercent += queue.memoryPercent;
      });

      if (totalMemoryPercent > 100) {
        throw new Error('Total memory percent across all queues cannot exceed 100%');
      }
    }

    // Validate scaling configuration
    if (config.scaling?.autoScalingEnabled) {
      if (
        config.scaling.minCapacity &&
        config.scaling.maxCapacity &&
        config.scaling.minCapacity > config.scaling.maxCapacity
      ) {
        throw new Error('Min capacity cannot be greater than max capacity');
      }

      if (
        config.scaling.targetUtilization &&
        (config.scaling.targetUtilization < 0 || config.scaling.targetUtilization > 100)
      ) {
        throw new Error('Target utilization must be between 0 and 100');
      }
    }

    // Validate data sharing
    if (config.dataSharing?.producerShares) {
      config.dataSharing.producerShares.forEach((share, index) => {
        if (!share.shareName || share.shareName.trim().length === 0) {
          throw new Error(`Producer share at index ${index} must have a name`);
        }
      });
    }

    if (config.dataSharing?.consumerShares) {
      config.dataSharing.consumerShares.forEach((share, index) => {
        if (!share.shareName || share.shareName.trim().length === 0) {
          throw new Error(`Consumer share at index ${index} must have a name`);
        }
      });
    }

    // Validate machine learning models
    if (config.machineLearning?.models) {
      config.machineLearning.models.forEach((model, index) => {
        if (!model.modelName || model.modelName.trim().length === 0) {
          throw new Error(`ML model at index ${index} must have a name`);
        }
      });
    }

    // Provider-specific validations
    if (config.provider === CloudProvider.AWS) {
      // AWS-specific validations
      if (config.enhancedVpcRouting && !config.subnetIds) {
        throw new Error('Enhanced VPC routing requires subnet configuration');
      }
    } else if (config.provider === CloudProvider.AZURE) {
      // Azure-specific validations
      if (config.warehouseType && !config.warehouseType.startsWith('synapse')) {
        throw new Error('Azure provider only supports Synapse Analytics warehouse types');
      }
    } else if (config.provider === CloudProvider.GCP) {
      // GCP-specific validations
      if (config.warehouseType && !config.warehouseType.startsWith('bigquery')) {
        throw new Error('GCP provider only supports BigQuery warehouse types');
      }

      if (config.enhancedVpcRouting) {
        console.warn('Enhanced VPC routing is not applicable to BigQuery');
      }
    }
  }

  /**
   * Get data warehouse output information
   */
  public getDataWarehouseOutput(): DataWarehouseOutput {
    return this.providerDataWarehouse.getDataWarehouseOutput();
  }

  /**
   * Create parameter group
   */
  public createParameterGroup(
    name: string,
    family: string,
    parameters: DataWarehouseParameter[]
  ): void {
    this.providerDataWarehouse.createParameterGroup(name, family, parameters);
  }

  /**
   * Delete parameter group
   */
  public deleteParameterGroup(name: string): void {
    this.providerDataWarehouse.deleteParameterGroup(name);
  }

  /**
   * Create subnet group
   */
  public createSubnetGroup(name: string, description: string, subnetIds: string[]): void {
    this.providerDataWarehouse.createSubnetGroup(name, description, subnetIds);
  }

  /**
   * Delete subnet group
   */
  public deleteSubnetGroup(name: string): void {
    this.providerDataWarehouse.deleteSubnetGroup(name);
  }

  /**
   * Create snapshot
   */
  public async createSnapshot(snapshotIdentifier: string): Promise<void> {
    return this.providerDataWarehouse.createSnapshot(snapshotIdentifier);
  }

  /**
   * Delete snapshot
   */
  public async deleteSnapshot(snapshotIdentifier: string): Promise<void> {
    return this.providerDataWarehouse.deleteSnapshot(snapshotIdentifier);
  }

  /**
   * Resize cluster
   */
  public async resizeCluster(
    nodeType: DataWarehouseNodeType,
    numberOfNodes?: number
  ): Promise<void> {
    return this.providerDataWarehouse.resizeCluster(nodeType, numberOfNodes);
  }

  /**
   * Modify cluster
   */
  public async modifyCluster(modifications: Partial<DataWarehouseConfig>): Promise<void> {
    return this.providerDataWarehouse.modifyCluster(modifications);
  }

  /**
   * Pause cluster
   */
  public async pauseCluster(): Promise<void> {
    return this.providerDataWarehouse.pauseCluster();
  }

  /**
   * Resume cluster
   */
  public async resumeCluster(): Promise<void> {
    return this.providerDataWarehouse.resumeCluster();
  }

  /**
   * Reboot cluster
   */
  public async rebootCluster(): Promise<void> {
    return this.providerDataWarehouse.rebootCluster();
  }

  /**
   * Create query monitoring rule
   */
  public createQueryMonitoringRule(rule: QueryMonitoringRule): void {
    this.providerDataWarehouse.createQueryMonitoringRule(rule);
  }

  /**
   * Delete query monitoring rule
   */
  public deleteQueryMonitoringRule(ruleName: string): void {
    this.providerDataWarehouse.deleteQueryMonitoringRule(ruleName);
  }

  /**
   * Create data share
   */
  public async createDataShare(dataShare: DataShare): Promise<void> {
    return this.providerDataWarehouse.createDataShare(dataShare);
  }

  /**
   * Delete data share
   */
  public async deleteDataShare(shareName: string): Promise<void> {
    return this.providerDataWarehouse.deleteDataShare(shareName);
  }

  /**
   * Create ML model
   */
  public async createMlModel(model: MlModel): Promise<void> {
    return this.providerDataWarehouse.createMlModel(model);
  }

  /**
   * Delete ML model
   */
  public async deleteMlModel(modelName: string): Promise<void> {
    return this.providerDataWarehouse.deleteMlModel(modelName);
  }

  /**
   * Execute query
   */
  public async executeQuery(query: string): Promise<any> {
    return this.providerDataWarehouse.executeQuery(query);
  }

  /**
   * Get cluster metrics
   */
  public async getClusterMetrics(): Promise<any> {
    return this.providerDataWarehouse.getClusterMetrics();
  }

  /**
   * Get query performance
   */
  public async getQueryPerformance(queryId?: string): Promise<any> {
    return this.providerDataWarehouse.getQueryPerformance(queryId);
  }

  /**
   * Test connectivity
   */
  public async testConnectivity(): Promise<boolean> {
    return this.providerDataWarehouse.testConnectivity();
  }
}
