import { BaseResourceConfig } from "../core/types";

/**
 * Machine Learning service types
 */
export enum MLServiceType {
  // AWS SageMaker
  SAGEMAKER_NOTEBOOK = "sagemaker-notebook",
  SAGEMAKER_TRAINING = "sagemaker-training",
  SAGEMAKER_ENDPOINT = "sagemaker-endpoint",
  SAGEMAKER_PIPELINE = "sagemaker-pipeline",
  SAGEMAKER_STUDIO = "sagemaker-studio",
  
  // Azure Machine Learning
  AZURE_ML_WORKSPACE = "azure-ml-workspace",
  AZURE_ML_COMPUTE = "azure-ml-compute",
  AZURE_ML_EXPERIMENT = "azure-ml-experiment",
  AZURE_ML_PIPELINE = "azure-ml-pipeline",
  AZURE_ML_ENDPOINT = "azure-ml-endpoint",
  
  // Google Cloud Vertex AI
  VERTEX_AI_WORKBENCH = "vertex-ai-workbench",
  VERTEX_AI_TRAINING = "vertex-ai-training",
  VERTEX_AI_ENDPOINT = "vertex-ai-endpoint",
  VERTEX_AI_PIPELINE = "vertex-ai-pipeline",
  VERTEX_AI_FEATURE_STORE = "vertex-ai-feature-store"
}

/**
 * ML framework types
 */
export enum MLFramework {
  TENSORFLOW = "tensorflow",
  PYTORCH = "pytorch",
  SCIKIT_LEARN = "scikit-learn",
  XGBOOST = "xgboost",
  HUGGING_FACE = "hugging-face",
  KERAS = "keras",
  MXNET = "mxnet",
  ONNX = "onnx",
  LIGHTGBM = "lightgbm",
  CATBOOST = "catboost"
}

/**
 * ML instance types
 */
export enum MLInstanceType {
  // CPU instances
  CPU_SMALL = "cpu-small",
  CPU_MEDIUM = "cpu-medium",
  CPU_LARGE = "cpu-large",
  CPU_XLARGE = "cpu-xlarge",
  
  // GPU instances
  GPU_SMALL = "gpu-small",
  GPU_MEDIUM = "gpu-medium",
  GPU_LARGE = "gpu-large",
  GPU_XLARGE = "gpu-xlarge",
  
  // Specialized instances
  INFERENCE_OPTIMIZED = "inference-optimized",
  TRAINING_OPTIMIZED = "training-optimized",
  MEMORY_OPTIMIZED = "memory-optimized"
}

/**
 * ML environment configuration
 */
export interface MLEnvironmentConfig {
  framework: MLFramework;
  frameworkVersion?: string;
  pythonVersion?: string;
  cudaVersion?: string;
  customImage?: string;
  environmentVariables?: Record<string, string>;
  requirements?: string[];
  dockerFile?: string;
}

/**
 * ML compute configuration
 */
export interface MLComputeConfig {
  instanceType: MLInstanceType;
  instanceCount?: number;
  minInstances?: number;
  maxInstances?: number;
  autoScaling?: {
    enabled: boolean;
    targetUtilization?: number;
    scaleUpCooldown?: number;
    scaleDownCooldown?: number;
  };
  spotInstances?: boolean;
  volumeSize?: number;
  volumeType?: string;
}

/**
 * ML training configuration
 */
export interface MLTrainingConfig {
  algorithm?: string;
  hyperparameters?: Record<string, any>;
  inputDataConfig: MLDataConfig[];
  outputDataConfig: MLDataConfig;
  resourceConfig: MLComputeConfig;
  stoppingCondition?: {
    maxRuntimeInSeconds?: number;
    maxTrainingJobs?: number;
  };
  checkpointConfig?: {
    s3Uri: string;
    localPath?: string;
  };
  debuggerConfig?: {
    enabled: boolean;
    rules?: MLDebuggerRule[];
  };
  profilerConfig?: {
    enabled: boolean;
    profilingIntervalInMilliseconds?: number;
  };
  metricDefinitions?: MLMetricDefinition[];
  enableNetworkIsolation?: boolean;
  enableInterContainerTrafficEncryption?: boolean;
  enableManagedSpotTraining?: boolean;
  retryStrategy?: {
    maximumRetryAttempts: number;
  };
}

/**
 * ML data configuration
 */
export interface MLDataConfig {
  channelName: string;
  dataSource: {
    s3DataSource?: {
      s3DataType: "S3Prefix" | "ManifestFile" | "AugmentedManifestFile";
      s3Uri: string;
      s3DataDistributionType?: "FullyReplicated" | "ShardedByS3Key";
    };
    fileSystemDataSource?: {
      fileSystemId: string;
      fileSystemAccessMode: "rw" | "ro";
      fileSystemType: "EFS" | "FSxLustre";
      directoryPath: string;
    };
  };
  contentType?: string;
  compressionType?: "None" | "Gzip";
  recordWrapperType?: "None" | "RecordIO";
  inputMode?: "File" | "Pipe";
  shuffleConfig?: {
    seed: number;
  };
}

/**
 * ML model configuration
 */
export interface MLModelConfig {
  modelName: string;
  modelArtifacts: {
    s3ModelArtifacts: string;
  };
  primaryContainer?: {
    image: string;
    modelDataUrl?: string;
    environment?: Record<string, string>;
    containerHostname?: string;
    modelPackageName?: string;
  };
  containers?: Array<{
    image: string;
    modelDataUrl?: string;
    environment?: Record<string, string>;
    containerHostname?: string;
  }>;
  inferenceExecutionConfig?: {
    mode: "Serial" | "Direct";
  };
  enableNetworkIsolation?: boolean;
  vpcConfig?: {
    securityGroupIds: string[];
    subnets: string[];
  };
}

/**
 * ML endpoint configuration
 */
export interface MLEndpointConfig {
  endpointName: string;
  endpointConfigName: string;
  productionVariants: MLProductionVariant[];
  dataCaptureConfig?: {
    enabled: boolean;
    destinationS3Uri: string;
    captureOptions: Array<{
      captureMode: "Input" | "Output";
    }>;
    initialSamplingPercentage: number;
    kmsKeyId?: string;
  };
  asyncInferenceConfig?: {
    outputConfig: {
      s3OutputPath: string;
      kmsKeyId?: string;
      notificationConfig?: {
        successTopic?: string;
        errorTopic?: string;
      };
    };
    clientConfig?: {
      maxConcurrentInvocationsPerInstance?: number;
    };
  };
  explainerConfig?: {
    clarifyExplainerConfig: {
      enableExplanations: string;
      inferenceConfig: {
        featureHeaders?: string[];
        contentTemplate?: string;
        maxRecordCount?: number;
        maxPayloadInMB?: number;
        probabilityIndex?: number;
        labelIndex?: number;
        probabilityAttribute?: string;
        labelAttribute?: string;
        labelHeaders?: string[];
      };
      shapConfig: {
        shapBaselineConfig: {
          mimeType?: string;
          shapBaseline?: string;
          shapBaselineUri?: string;
        };
        numberOfSamples?: number;
        useLogit?: boolean;
        seed?: number;
        textConfig?: {
          language: string;
          granularity: "token" | "sentence" | "paragraph";
        };
      };
    };
  };
}

/**
 * ML production variant
 */
export interface MLProductionVariant {
  variantName: string;
  modelName: string;
  initialInstanceCount: number;
  instanceType: MLInstanceType;
  initialVariantWeight?: number;
  acceleratorType?: string;
  coreDumpConfig?: {
    destinationS3Uri: string;
    kmsKeyId?: string;
  };
  serverlessConfig?: {
    memorySizeInMB: number;
    maxConcurrency: number;
  };
}

/**
 * ML pipeline configuration
 */
export interface MLPipelineConfig {
  pipelineName: string;
  pipelineDescription?: string;
  pipelineDefinition?: string;
  pipelineDefinitionS3Location?: {
    bucket: string;
    objectKey: string;
    version?: string;
  };
  roleArn: string;
  parallelismConfiguration?: {
    maxParallelExecutionSteps: number;
  };
  tags?: Record<string, string>;
}

/**
 * ML experiment configuration
 */
export interface MLExperimentConfig {
  experimentName: string;
  description?: string;
  displayName?: string;
  tags?: Record<string, string>;
}

/**
 * ML trial configuration
 */
export interface MLTrialConfig {
  trialName: string;
  experimentName: string;
  displayName?: string;
  metricDefinitions?: MLMetricDefinition[];
  tags?: Record<string, string>;
}

/**
 * ML metric definition
 */
export interface MLMetricDefinition {
  name: string;
  regex: string;
}

/**
 * ML debugger rule
 */
export interface MLDebuggerRule {
  ruleConfigurationName: string;
  localPath?: string;
  s3OutputPath?: string;
  ruleEvaluatorImage: string;
  instanceType?: MLInstanceType;
  volumeSizeInGB?: number;
  ruleParameters?: Record<string, string>;
}

/**
 * ML feature store configuration
 */
export interface MLFeatureStoreConfig {
  featureGroupName: string;
  recordIdentifierFeatureName: string;
  eventTimeFeatureName: string;
  featureDefinitions: MLFeatureDefinition[];
  onlineStoreConfig?: {
    enableOnlineStore?: boolean;
    securityConfig?: {
      kmsKeyId?: string;
    };
  };
  offlineStoreConfig?: {
    s3StorageConfig: {
      s3Uri: string;
      kmsKeyId?: string;
      resolvedOutputS3Uri?: string;
    };
    disableGlueTableCreation?: boolean;
    dataCatalogConfig?: {
      tableName: string;
      catalog: string;
      database: string;
    };
  };
  description?: string;
  tags?: Record<string, string>;
}

/**
 * ML feature definition
 */
export interface MLFeatureDefinition {
  featureName: string;
  featureType: "Integral" | "Fractional" | "String";
}

/**
 * ML monitoring configuration
 */
export interface MLMonitoringConfig {
  enabled: boolean;
  monitoringScheduleName?: string;
  monitoringJobDefinition?: {
    monitoringInputs: Array<{
      endpointInput: {
        endpointName: string;
        localPath: string;
        s3InputMode?: "Pipe" | "File";
        s3DataDistributionType?: "FullyReplicated" | "ShardedByS3Key";
        featuresAttribute?: string;
        inferenceAttribute?: string;
        probabilityAttribute?: string;
        probabilityThresholdAttribute?: number;
        startTimeOffset?: string;
        endTimeOffset?: string;
      };
    }>;
    monitoringOutputConfig: {
      monitoringOutputs: Array<{
        s3Output: {
          s3Uri: string;
          localPath: string;
          s3UploadMode?: "Continuous" | "EndOfJob";
        };
      }>;
      kmsKeyId?: string;
    };
    monitoringResources: {
      clusterConfig: {
        instanceCount: number;
        instanceType: MLInstanceType;
        volumeSizeInGB: number;
        volumeKmsKeyId?: string;
      };
    };
    monitoringAppSpecification: {
      imageUri: string;
      containerEntrypoint?: string[];
      containerArguments?: string[];
      recordPreprocessorSourceUri?: string;
      postAnalyticsProcessorSourceUri?: string;
    };
    stoppingCondition?: {
      maxRuntimeInSeconds: number;
    };
    environment?: Record<string, string>;
    networkConfig?: {
      enableInterContainerTrafficEncryption?: boolean;
      enableNetworkIsolation?: boolean;
      vpcConfig?: {
        securityGroupIds: string[];
        subnets: string[];
      };
    };
    roleArn: string;
  };
  monitoringScheduleConfig?: {
    scheduleExpression: string;
  };
  tags?: Record<string, string>;
}

/**
 * ML security configuration
 */
export interface MLSecurityConfig {
  roleArn?: string;
  kmsKeyId?: string;
  vpcConfig?: {
    securityGroupIds: string[];
    subnets: string[];
  };
  enableNetworkIsolation?: boolean;
  enableInterContainerTrafficEncryption?: boolean;
  dataEncryption?: {
    enabled: boolean;
    kmsKeyId?: string;
  };
  modelEncryption?: {
    enabled: boolean;
    kmsKeyId?: string;
  };
  accessControl?: {
    enabled: boolean;
    allowedUsers?: string[];
    allowedGroups?: string[];
    allowedRoles?: string[];
  };
}

/**
 * ML cost optimization configuration
 */
export interface MLCostOptimizationConfig {
  spotInstances?: boolean;
  autoScaling?: {
    enabled: boolean;
    targetUtilization?: number;
    minInstances?: number;
    maxInstances?: number;
  };
  scheduledScaling?: {
    enabled: boolean;
    schedules: Array<{
      name: string;
      cronExpression: string;
      instanceCount: number;
      timezone?: string;
    }>;
  };
  resourceLimits?: {
    maxTrainingTime?: number;
    maxInferenceTime?: number;
    maxConcurrentJobs?: number;
  };
  budgetAlerts?: Array<{
    name: string;
    budgetAmount: number;
    threshold: number;
    actions: string[];
  }>;
}

/**
 * Main ML configuration interface
 */
export interface MLConfig extends BaseResourceConfig {
  mlName: string;
  serviceType: MLServiceType;
  description?: string;
  
  // Core configurations
  environment?: MLEnvironmentConfig;
  compute?: MLComputeConfig;
  training?: MLTrainingConfig;
  model?: MLModelConfig;
  endpoint?: MLEndpointConfig;
  pipeline?: MLPipelineConfig;
  experiment?: MLExperimentConfig;
  trial?: MLTrialConfig;
  featureStore?: MLFeatureStoreConfig;
  
  // Advanced configurations
  monitoring?: MLMonitoringConfig;
  security?: MLSecurityConfig;
  costOptimization?: MLCostOptimizationConfig;
  
  // Provider-specific metadata
  metadata?: Record<string, any>;
}

/**
 * ML output interface
 */
export interface MLOutput {
  mlId: string;
  mlName: string;
  serviceType: string;
  region: string;
  mlUrl?: string;
  arn?: string;
  resourceId?: string;
  creationTime: string;
  status: string;
  
  // Service-specific outputs
  notebookUrl?: string;
  endpointUrl?: string;
  modelArn?: string;
  trainingJobArn?: string;
  pipelineArn?: string;
  experimentArn?: string;
  featureGroupArn?: string;
  
  // Endpoints and URLs
  serviceEndpoints?: {
    console?: string;
    api?: string;
    notebook?: string;
    studio?: string;
  };
  
  // Metrics and monitoring
  metrics?: {
    trainingJobs?: number;
    activeEndpoints?: number;
    totalInferences?: number;
    averageLatency?: number;
    errorRate?: number;
    costPerHour?: number;
    utilizationRate?: number;
  };
}

/**
 * Default ML configuration
 */
export const DEFAULT_ML_CONFIG: Partial<MLConfig> = {
  serviceType: MLServiceType.SAGEMAKER_NOTEBOOK,
  environment: {
    framework: MLFramework.TENSORFLOW,
    frameworkVersion: "2.12",
    pythonVersion: "3.10"
  },
  compute: {
    instanceType: MLInstanceType.CPU_MEDIUM,
    instanceCount: 1,
    volumeSize: 20,
    volumeType: "gp3"
  },
  security: {
    enableNetworkIsolation: false,
    enableInterContainerTrafficEncryption: true,
    dataEncryption: {
      enabled: true
    },
    modelEncryption: {
      enabled: true
    }
  },
  costOptimization: {
    spotInstances: false,
    autoScaling: {
      enabled: false,
      targetUtilization: 70,
      minInstances: 1,
      maxInstances: 10
    }
  },
  tags: {}
};
