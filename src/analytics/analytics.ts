import { Construct } from 'constructs';
import { BaseResource } from '../core/base-resource';
import { CloudProvider, BaseResourceConfig } from '../core/types';
import {
  AnalyticsConfig,
  AnalyticsOutput,
  AnalyticsServiceType,
  DEFAULT_ANALYTICS_CONFIG,
} from './analytics-config';
import { AwsAnalytics } from './providers/aws-analytics';
import { AzureAnalytics } from './providers/azure-analytics';
import { GcpAnalytics } from './providers/gcp-analytics';

/**
 * Multi-cloud analytics service
 *
 * Provides unified analytics capabilities across AWS, Azure, and GCP:
 * - Data warehousing (Redshift, Synapse Analytics, BigQuery)
 * - Data processing (EMR, HDInsight, Dataproc)
 * - Streaming analytics (Kinesis, Stream Analytics, Dataflow)
 * - Business intelligence (QuickSight, Power BI, Looker)
 * - Data lakes and ETL services
 */
export class Analytics extends BaseResource {
  protected readonly config: AnalyticsConfig;
  private readonly providerAnalytics: AwsAnalytics | AzureAnalytics | GcpAnalytics;

  constructor(scope: Construct, id: string, config: AnalyticsConfig) {
    // Create base resource config from analytics config
    const baseConfig: BaseResourceConfig = {
      provider: config.provider,
      region: config.region,
      name: config.name,
      tags: config.tags,
    };

    super(scope, id, baseConfig);

    // Merge with default configuration
    this.config = {
      ...DEFAULT_ANALYTICS_CONFIG,
      ...config,
    };

    // Validate configuration
    this.validateAnalyticsConfig(this.config);

    // Create provider-specific analytics service
    switch (this.config.provider) {
      case CloudProvider.AWS:
        this.providerAnalytics = new AwsAnalytics(scope, `${id}-aws`, this.config);
        break;
      case CloudProvider.AZURE:
        this.providerAnalytics = new AzureAnalytics(scope, `${id}-azure`, this.config);
        break;
      case CloudProvider.GCP:
        this.providerAnalytics = new GcpAnalytics(scope, `${id}-gcp`, this.config);
        break;
      default:
        throw new Error(`Unsupported cloud provider: ${this.config.provider}`);
    }
  }

  /**
   * Create analytics resources
   */
  protected createResource(): void {
    // Resources are created by provider-specific implementations
    console.log(`Analytics service ${this.config.serviceName} created successfully`);
  }

  /**
   * Get analytics resource ID
   */
  public getResourceId(): string {
    const output = this.getAnalyticsOutput();
    return output.serviceId;
  }

  /**
   * Get analytics resource ARN
   */
  public getResourceArn(): string {
    const output = this.getAnalyticsOutput();
    return output.arn;
  }

  /**
   * Validate base resource configuration
   */
  protected validateConfig(): void {
    // Base validation is handled by validateAnalyticsConfig
  }

  /**
   * Validate analytics configuration
   */
  private validateAnalyticsConfig(config: AnalyticsConfig): void {
    // Validate required fields
    if (!config.serviceName || config.serviceName.trim().length === 0) {
      throw new Error('Service name is required');
    }

    if (!config.region || config.region.trim().length === 0) {
      throw new Error('Region is required');
    }

    if (!config.analyticsType) {
      throw new Error('Analytics type is required');
    }

    // Validate service name format
    const namePattern = /^[a-zA-Z][a-zA-Z0-9-_]*$/;
    if (!namePattern.test(config.serviceName)) {
      throw new Error(
        'Service name must start with a letter and contain only letters, numbers, hyphens, and underscores'
      );
    }

    // Validate service name length
    if (config.serviceName.length < 3 || config.serviceName.length > 63) {
      throw new Error('Service name must be between 3 and 63 characters');
    }

    // Provider-specific validations
    if (config.provider === CloudProvider.AWS) {
      this.validateAwsConfig(config);
    } else if (config.provider === CloudProvider.AZURE) {
      this.validateAzureConfig(config);
    } else if (config.provider === CloudProvider.GCP) {
      this.validateGcpConfig(config);
    }

    // Validate data warehouse configuration
    if (config.dataWarehouse) {
      this.validateDataWarehouseConfig(config.dataWarehouse);
    }

    // Validate streaming configuration
    if (config.streaming) {
      this.validateStreamingConfig(config.streaming);
    }

    // Validate performance configuration
    if (config.performance) {
      this.validatePerformanceConfig(config.performance);
    }

    // Validate security configuration
    if (config.security) {
      this.validateSecurityConfig(config.security);
    }
  }

  /**
   * Validate AWS-specific configuration
   */
  private validateAwsConfig(config: AnalyticsConfig): void {
    // Validate AWS service types
    const awsServiceTypes = [
      AnalyticsServiceType.REDSHIFT,
      AnalyticsServiceType.EMR,
      AnalyticsServiceType.KINESIS,
      AnalyticsServiceType.QUICKSIGHT,
      AnalyticsServiceType.ATHENA,
      AnalyticsServiceType.GLUE,
      AnalyticsServiceType.LAKE_FORMATION,
    ];

    if (config.analyticsType && !awsServiceTypes.includes(config.analyticsType)) {
      throw new Error(`Analytics type ${config.analyticsType} is not supported for AWS provider`);
    }

    // Validate Redshift-specific configuration
    if (config.analyticsType === AnalyticsServiceType.REDSHIFT && config.dataWarehouse) {
      if (!config.dataWarehouse.nodeType) {
        throw new Error('Node type is required for Redshift');
      }

      if (!config.dataWarehouse.numberOfNodes || config.dataWarehouse.numberOfNodes < 1) {
        throw new Error('Number of nodes must be at least 1 for Redshift');
      }

      if (
        config.dataWarehouse.cluster?.clusterType === 'multi-node' &&
        config.dataWarehouse.numberOfNodes < 2
      ) {
        throw new Error('Multi-node Redshift cluster must have at least 2 nodes');
      }
    }

    // Validate EMR-specific configuration
    if (config.analyticsType === AnalyticsServiceType.EMR && config.dataProcessing) {
      if (!config.dataProcessing.cluster?.clusterName) {
        throw new Error('Cluster name is required for EMR');
      }

      if (!config.dataProcessing.cluster?.serviceRole) {
        throw new Error('Service role is required for EMR');
      }

      if (!config.dataProcessing.cluster?.jobFlowRole) {
        throw new Error('Job flow role is required for EMR');
      }
    }

    // Validate Kinesis-specific configuration
    if (config.analyticsType === AnalyticsServiceType.KINESIS && config.streaming) {
      if (!config.streaming.streams || config.streaming.streams.length === 0) {
        throw new Error('At least one stream is required for Kinesis');
      }

      config.streaming.streams.forEach((stream, index) => {
        if (!stream.streamName) {
          throw new Error(`Stream name is required for stream at index ${index}`);
        }

        if (stream.shardCount && (stream.shardCount < 1 || stream.shardCount > 1000)) {
          throw new Error(`Shard count must be between 1 and 1000 for stream ${stream.streamName}`);
        }
      });
    }
  }

  /**
   * Validate Azure-specific configuration
   */
  private validateAzureConfig(config: AnalyticsConfig): void {
    // Validate Azure service types
    const azureServiceTypes = [
      AnalyticsServiceType.SYNAPSE_ANALYTICS,
      AnalyticsServiceType.HDINSIGHT,
      AnalyticsServiceType.STREAM_ANALYTICS,
      AnalyticsServiceType.POWER_BI,
      AnalyticsServiceType.DATA_FACTORY,
      AnalyticsServiceType.DATA_LAKE_ANALYTICS,
      AnalyticsServiceType.DATA_LAKE_STORE,
    ];

    if (config.analyticsType && !azureServiceTypes.includes(config.analyticsType)) {
      throw new Error(`Analytics type ${config.analyticsType} is not supported for Azure provider`);
    }

    // Validate Synapse Analytics-specific configuration
    if (config.analyticsType === AnalyticsServiceType.SYNAPSE_ANALYTICS && config.dataWarehouse) {
      if (!config.dataWarehouse.database?.databaseName) {
        throw new Error('Database name is required for Synapse Analytics');
      }

      if (!config.dataWarehouse.database?.masterUsername) {
        throw new Error('Master username is required for Synapse Analytics');
      }

      if (config.dataWarehouse.database?.serviceObjective) {
        const validObjectives = [
          'DW100c',
          'DW200c',
          'DW300c',
          'DW400c',
          'DW500c',
          'DW1000c',
          'DW1500c',
          'DW2000c',
          'DW2500c',
          'DW3000c',
        ];
        if (!validObjectives.includes(config.dataWarehouse.database.serviceObjective)) {
          throw new Error(
            `Invalid service objective for Synapse Analytics: ${config.dataWarehouse.database.serviceObjective}`
          );
        }
      }
    }

    // Validate HDInsight-specific configuration
    if (config.analyticsType === AnalyticsServiceType.HDINSIGHT && config.dataProcessing) {
      if (!config.dataProcessing.cluster?.clusterName) {
        throw new Error('Cluster name is required for HDInsight');
      }

      if (
        config.dataProcessing.cluster?.clusterName.length < 3 ||
        config.dataProcessing.cluster?.clusterName.length > 59
      ) {
        throw new Error('HDInsight cluster name must be between 3 and 59 characters');
      }
    }
  }

  /**
   * Validate GCP-specific configuration
   */
  private validateGcpConfig(config: AnalyticsConfig): void {
    // Validate GCP service types
    const gcpServiceTypes = [
      AnalyticsServiceType.BIGQUERY,
      AnalyticsServiceType.DATAPROC,
      AnalyticsServiceType.DATAFLOW,
      AnalyticsServiceType.LOOKER,
      AnalyticsServiceType.DATAPREP,
    ];

    if (config.analyticsType && !gcpServiceTypes.includes(config.analyticsType)) {
      throw new Error(`Analytics type ${config.analyticsType} is not supported for GCP provider`);
    }

    // Validate BigQuery-specific configuration
    if (config.analyticsType === AnalyticsServiceType.BIGQUERY && config.dataWarehouse) {
      if (!config.dataWarehouse.database?.databaseName) {
        throw new Error('Dataset name is required for BigQuery');
      }

      // BigQuery dataset naming rules
      const datasetNamePattern = /^[a-zA-Z0-9_]+$/;
      if (!datasetNamePattern.test(config.dataWarehouse.database.databaseName)) {
        throw new Error(
          'BigQuery dataset name must contain only letters, numbers, and underscores'
        );
      }

      if (config.dataWarehouse.database.databaseName.length > 1024) {
        throw new Error('BigQuery dataset name must be 1024 characters or less');
      }
    }

    // Validate Dataproc-specific configuration
    if (config.analyticsType === AnalyticsServiceType.DATAPROC && config.dataProcessing) {
      if (!config.dataProcessing.cluster?.clusterName) {
        throw new Error('Cluster name is required for Dataproc');
      }

      // Dataproc cluster naming rules
      const clusterNamePattern = /^[a-z]([a-z0-9-]*[a-z0-9])?$/;
      if (!clusterNamePattern.test(config.dataProcessing.cluster.clusterName)) {
        throw new Error(
          'Dataproc cluster name must start with lowercase letter and contain only lowercase letters, numbers, and hyphens'
        );
      }

      if (
        config.dataProcessing.cluster.clusterName.length < 1 ||
        config.dataProcessing.cluster.clusterName.length > 54
      ) {
        throw new Error('Dataproc cluster name must be between 1 and 54 characters');
      }
    }
  }

  /**
   * Validate data warehouse configuration
   */
  private validateDataWarehouseConfig(config: any): void {
    if (config.numberOfNodes !== undefined && config.numberOfNodes < 1) {
      throw new Error('Number of nodes must be at least 1');
    }

    if (config.cluster?.automatedSnapshotRetentionPeriod !== undefined) {
      if (
        config.cluster.automatedSnapshotRetentionPeriod < 0 ||
        config.cluster.automatedSnapshotRetentionPeriod > 35
      ) {
        throw new Error('Automated snapshot retention period must be between 0 and 35 days');
      }
    }

    if (config.cluster?.port !== undefined) {
      if (config.cluster.port < 1150 || config.cluster.port > 65535) {
        throw new Error('Port must be between 1150 and 65535');
      }
    }
  }

  /**
   * Validate streaming configuration
   */
  private validateStreamingConfig(config: any): void {
    if (config.streams) {
      config.streams.forEach((stream: any, index: number) => {
        if (!stream.streamName || stream.streamName.trim().length === 0) {
          throw new Error(`Stream name is required for stream at index ${index}`);
        }

        if (stream.retentionPeriod !== undefined) {
          if (stream.retentionPeriod < 24 || stream.retentionPeriod > 8760) {
            throw new Error(
              `Retention period must be between 24 hours and 8760 hours (1 year) for stream ${stream.streamName}`
            );
          }
        }
      });
    }
  }

  /**
   * Validate performance configuration
   */
  private validatePerformanceConfig(config: any): void {
    if (config.concurrency?.maxConcurrentQueries !== undefined) {
      if (
        config.concurrency.maxConcurrentQueries < 1 ||
        config.concurrency.maxConcurrentQueries > 1000
      ) {
        throw new Error('Max concurrent queries must be between 1 and 1000');
      }
    }

    if (config.queryOptimization?.partitioning?.partitionSize !== undefined) {
      if (config.queryOptimization.partitioning.partitionSize < 1) {
        throw new Error('Partition size must be at least 1');
      }
    }
  }

  /**
   * Validate security configuration
   */
  private validateSecurityConfig(config: any): void {
    if (config.accessControl?.userGroups) {
      config.accessControl.userGroups.forEach((group: any, index: number) => {
        if (!group.groupName || group.groupName.trim().length === 0) {
          throw new Error(`Group name is required for user group at index ${index}`);
        }
      });
    }

    if (config.accessControl?.permissions) {
      config.accessControl.permissions.forEach((permission: any, index: number) => {
        if (!permission.permissionName || permission.permissionName.trim().length === 0) {
          throw new Error(`Permission name is required for permission at index ${index}`);
        }

        if (!permission.resource || permission.resource.trim().length === 0) {
          throw new Error(`Resource is required for permission at index ${index}`);
        }

        if (!permission.actions || permission.actions.length === 0) {
          throw new Error(`At least one action is required for permission at index ${index}`);
        }
      });
    }
  }

  /**
   * Get analytics output information
   */
  public getAnalyticsOutput(): AnalyticsOutput {
    return this.providerAnalytics.getAnalyticsOutput();
  }

  /**
   * Execute query
   */
  public async executeQuery(query: string, parameters?: Record<string, any>): Promise<any> {
    return this.providerAnalytics.executeQuery(query, parameters);
  }

  /**
   * Create dataset/database
   */
  public async createDataset(datasetName: string, schema?: any): Promise<string> {
    return this.providerAnalytics.createDataset(datasetName, schema);
  }

  /**
   * Delete dataset/database
   */
  public async deleteDataset(datasetName: string): Promise<void> {
    return this.providerAnalytics.deleteDataset(datasetName);
  }

  /**
   * List datasets/databases
   */
  public async listDatasets(): Promise<any[]> {
    return this.providerAnalytics.listDatasets();
  }

  /**
   * Create table
   */
  public async createTable(datasetName: string, tableName: string, schema: any): Promise<string> {
    return this.providerAnalytics.createTable(datasetName, tableName, schema);
  }

  /**
   * Delete table
   */
  public async deleteTable(datasetName: string, tableName: string): Promise<void> {
    return this.providerAnalytics.deleteTable(datasetName, tableName);
  }

  /**
   * List tables
   */
  public async listTables(datasetName: string): Promise<any[]> {
    return this.providerAnalytics.listTables(datasetName);
  }

  /**
   * Load data
   */
  public async loadData(
    datasetName: string,
    tableName: string,
    data: any,
    options?: any
  ): Promise<string> {
    return this.providerAnalytics.loadData(datasetName, tableName, data, options);
  }

  /**
   * Export data
   */
  public async exportData(
    datasetName: string,
    tableName: string,
    destination: string,
    options?: any
  ): Promise<string> {
    return this.providerAnalytics.exportData(datasetName, tableName, destination, options);
  }

  /**
   * Get analytics metrics
   */
  public async getAnalyticsMetrics(): Promise<any> {
    return this.providerAnalytics.getAnalyticsMetrics();
  }

  /**
   * Scale analytics service
   */
  public async scaleService(targetCapacity: number): Promise<void> {
    return this.providerAnalytics.scaleService(targetCapacity);
  }

  /**
   * Pause analytics service
   */
  public async pauseService(): Promise<void> {
    return this.providerAnalytics.pauseService();
  }

  /**
   * Resume analytics service
   */
  public async resumeService(): Promise<void> {
    return this.providerAnalytics.resumeService();
  }

  /**
   * Test analytics connectivity
   */
  public async testConnectivity(): Promise<boolean> {
    return this.providerAnalytics.testConnectivity();
  }
}
