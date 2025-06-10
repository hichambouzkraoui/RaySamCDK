# Machine Learning Services

The Multi-Cloud CDK library provides comprehensive Machine Learning capabilities across AWS SageMaker, Azure Machine Learning, and Google Cloud Vertex AI. This unified abstraction allows you to deploy and manage ML workloads, training jobs, model endpoints, and ML infrastructure consistently across all cloud providers.

## Overview

The ML services provide:

- **Unified API** across AWS, Azure, and GCP
- **Notebook Environments** (SageMaker Notebooks, Azure ML Compute, Vertex AI Workbench)
- **Training Jobs** with distributed training support
- **Model Endpoints** for real-time and batch inference
- **ML Pipelines** for end-to-end ML workflows
- **Feature Stores** for feature management and serving
- **Experiment Tracking** and model versioning
- **AutoML** capabilities and hyperparameter tuning

## Supported Services

| Provider | Notebook Service | Training Service | Endpoint Service | Pipeline Service | Feature Store |
|----------|------------------|------------------|------------------|------------------|---------------|
| AWS | SageMaker Notebooks | SageMaker Training | SageMaker Endpoints | SageMaker Pipelines | SageMaker Feature Store |
| Azure | Azure ML Compute | Azure ML Experiments | Azure ML Endpoints | Azure ML Pipelines | Azure ML Feature Store |
| GCP | Vertex AI Workbench | Vertex AI Training | Vertex AI Endpoints | Vertex AI Pipelines | Vertex AI Feature Store |

## Basic Usage

### AWS SageMaker Notebook

```typescript
import { MLService, CloudProvider, MLServiceType, MLFramework, MLInstanceType } from "@raysamcdklib/multi-cloud-cdk";

const sagemakerNotebook = new MLService(this, "sagemaker-notebook", {
  provider: CloudProvider.AWS,
  region: "us-east-1",
  name: "sagemaker-notebook",
  mlName: "ml-research-notebook",
  serviceType: MLServiceType.SAGEMAKER_NOTEBOOK,
  description: "SageMaker notebook for ML research",
  
  environment: {
    framework: MLFramework.TENSORFLOW,
    frameworkVersion: "2.12",
    pythonVersion: "3.10",
    environmentVariables: {
      "JUPYTER_ENABLE_LAB": "yes"
    }
  },
  
  compute: {
    instanceType: MLInstanceType.GPU_MEDIUM,
    volumeSize: 50
  },
  
  security: {
    dataEncryption: {
      enabled: true
    }
  }
});
```

### AWS SageMaker Training Job

```typescript
const sagemakerTraining = new MLService(this, "sagemaker-training", {
  provider: CloudProvider.AWS,
  region: "us-east-1",
  name: "sagemaker-training",
  mlName: "image-classification-training",
  serviceType: MLServiceType.SAGEMAKER_TRAINING,
  description: "Training job for image classification",
  
  environment: {
    framework: MLFramework.PYTORCH,
    frameworkVersion: "2.0",
    pythonVersion: "3.10"
  },
  
  training: {
    algorithm: "image-classification",
    hyperparameters: {
      "epochs": "50",
      "batch-size": "32",
      "learning-rate": "0.001"
    },
    inputDataConfig: [
      {
        channelName: "training",
        dataSource: {
          s3DataSource: {
            s3DataType: "S3Prefix",
            s3Uri: "s3://my-bucket/training-data/",
            s3DataDistributionType: "FullyReplicated"
          }
        },
        contentType: "application/x-image",
        inputMode: "File"
      }
    ],
    outputDataConfig: {
      channelName: "model",
      dataSource: {
        s3DataSource: {
          s3DataType: "S3Prefix",
          s3Uri: "s3://my-bucket/models/"
        }
      }
    },
    resourceConfig: {
      instanceType: MLInstanceType.GPU_LARGE,
      instanceCount: 2,
      volumeSize: 100
    },
    metricDefinitions: [
      {
        name: "validation:accuracy",
        regex: "Validation-accuracy: ([0-9\\.]+)"
      }
    ]
  }
});
```

### Azure Machine Learning Workspace

```typescript
const azureMLWorkspace = new MLService(this, "azure-ml-workspace", {
  provider: CloudProvider.AZURE,
  region: "East US",
  name: "azure-ml-workspace",
  mlName: "nlp-research-workspace",
  serviceType: MLServiceType.AZURE_ML_WORKSPACE,
  description: "Azure ML workspace for NLP research",
  
  environment: {
    framework: MLFramework.HUGGING_FACE,
    frameworkVersion: "4.28",
    pythonVersion: "3.8"
  },
  
  compute: {
    instanceType: MLInstanceType.GPU_MEDIUM,
    minInstances: 0,
    maxInstances: 5,
    autoScaling: {
      enabled: true,
      targetUtilization: 70
    }
  },
  
  metadata: {
    resourceGroupName: "ml-research-rg"
  }
});
```

### Google Cloud Vertex AI Workbench

```typescript
const vertexWorkbench = new MLService(this, "vertex-workbench", {
  provider: CloudProvider.GCP,
  region: "us-central1",
  name: "vertex-workbench",
  mlName: "recommendation-workbench",
  serviceType: MLServiceType.VERTEX_AI_WORKBENCH,
  description: "Vertex AI Workbench for recommendation system",
  
  environment: {
    framework: MLFramework.TENSORFLOW,
    frameworkVersion: "2.12",
    pythonVersion: "3.10"
  },
  
  compute: {
    instanceType: MLInstanceType.GPU_SMALL,
    volumeSize: 100,
    volumeType: "pd-ssd"
  },
  
  metadata: {
    projectId: "my-ml-project"
  }
});
```

## Advanced Configuration

### Model Endpoints

```typescript
const modelEndpoint = new MLService(this, "model-endpoint", {
  provider: CloudProvider.AWS,
  serviceType: MLServiceType.SAGEMAKER_ENDPOINT,
  
  endpoint: {
    endpointName: "image-classifier-endpoint",
    endpointConfigName: "image-classifier-config",
    productionVariants: [
      {
        variantName: "primary",
        modelName: "image-classifier-model",
        initialInstanceCount: 2,
        instanceType: MLInstanceType.INFERENCE_OPTIMIZED,
        initialVariantWeight: 1.0
      }
    ],
    dataCaptureConfig: {
      enabled: true,
      destinationS3Uri: "s3://my-bucket/data-capture/",
      initialSamplingPercentage: 100,
      captureOptions: [
        { captureMode: "Input" },
        { captureMode: "Output" }
      ]
    },
    explainerConfig: {
      clarifyExplainerConfig: {
        enableExplanations: "true",
        inferenceConfig: {
          featureHeaders: ["feature1", "feature2", "feature3"],
          maxRecordCount: 100
        },
        shapConfig: {
          shapBaselineConfig: {
            mimeType: "application/json",
            shapBaseline: "[0, 0, 0]"
          },
          numberOfSamples: 100,
          useLogit: false
        }
      }
    }
  }
});
```

### Feature Store

```typescript
const featureStore = new MLService(this, "feature-store", {
  provider: CloudProvider.GCP,
  serviceType: MLServiceType.VERTEX_AI_FEATURE_STORE,
  
  featureStore: {
    featureGroupName: "user-features",
    recordIdentifierFeatureName: "user_id",
    eventTimeFeatureName: "timestamp",
    featureDefinitions: [
      {
        featureName: "user_id",
        featureType: "String"
      },
      {
        featureName: "timestamp",
        featureType: "String"
      },
      {
        featureName: "age",
        featureType: "Integral"
      },
      {
        featureName: "avg_rating",
        featureType: "Fractional"
      }
    ],
    onlineStoreConfig: {
      enableOnlineStore: true,
      securityConfig: {
        kmsKeyId: "projects/my-project/locations/us-central1/keyRings/ml/cryptoKeys/features"
      }
    },
    offlineStoreConfig: {
      s3StorageConfig: {
        s3Uri: "gs://my-bucket/feature-store/",
        kmsKeyId: "projects/my-project/locations/us-central1/keyRings/ml/cryptoKeys/features"
      }
    }
  }
});
```

### ML Pipelines

```typescript
const mlPipeline = new MLService(this, "ml-pipeline", {
  provider: CloudProvider.AWS,
  serviceType: MLServiceType.SAGEMAKER_PIPELINE,
  
  pipeline: {
    pipelineName: "end-to-end-ml-pipeline",
    pipelineDescription: "Complete ML pipeline from data to deployment",
    roleArn: "arn:aws:iam::123456789012:role/SageMakerPipelineRole",
    pipelineDefinition: JSON.stringify({
      Version: "2020-12-01",
      Metadata: {},
      Parameters: [
        {
          Name: "InputDataLocation",
          Type: "String",
          DefaultValue: "s3://my-bucket/input-data/"
        }
      ],
      Steps: [
        {
          Name: "DataPreprocessing",
          Type: "Processing",
          Arguments: {
            ProcessingResources: {
              ClusterConfig: {
                InstanceType: "ml.m5.large",
                InstanceCount: 1,
                VolumeSizeInGB: 30
              }
            },
            AppSpecification: {
              ImageUri: "my-preprocessing-image:latest",
              ContainerEntrypoint: ["python", "preprocess.py"]
            }
          }
        },
        {
          Name: "ModelTraining",
          Type: "Training",
          Arguments: {
            AlgorithmSpecification: {
              TrainingImage: "my-training-image:latest",
              TrainingInputMode: "File"
            },
            RoleArn: "arn:aws:iam::123456789012:role/SageMakerExecutionRole",
            ResourceConfig: {
              InstanceType: "ml.p3.2xlarge",
              InstanceCount: 1,
              VolumeSizeInGB: 100
            }
          },
          DependsOn: ["DataPreprocessing"]
        }
      ]
    }),
    parallelismConfiguration: {
      maxParallelExecutionSteps: 10
    }
  }
});
```

## ML Operations

### Training Operations

```typescript
// Start training job
const trainingJobArn = await mlService.startTrainingJob("my-training-job", {
  hyperparameters: {
    "learning-rate": "0.001",
    "batch-size": "32"
  }
});

// Monitor training progress
const status = await mlService.getTrainingJobStatus("my-training-job");
console.log(`Training status: ${status.trainingJobStatus}`);

// Stop training if needed
await mlService.stopTrainingJob("my-training-job");
```

### Model Deployment

```typescript
// Deploy model to endpoint
const endpointArn = await mlService.deployModel("my-model", {
  instanceType: MLInstanceType.INFERENCE_OPTIMIZED,
  initialInstanceCount: 2
});

// Invoke endpoint for inference
const prediction = await mlService.invokeEndpoint("my-endpoint", {
  instances: [
    [1.0, 2.0, 3.0, 4.0]
  ]
});

// Get endpoint status
const endpointStatus = await mlService.getEndpointStatus("my-endpoint");
console.log(`Endpoint status: ${endpointStatus.endpointStatus}`);
```

### Experiment Management

```typescript
// Create experiment
const experimentArn = await mlService.createExperiment("image-classification-experiment", {
  description: "Experiment for image classification model optimization"
});

// Start pipeline execution
const executionArn = await mlService.startPipelineExecution("ml-pipeline", {
  InputDataLocation: "s3://my-bucket/new-data/",
  ModelApprovalStatus: "PendingManualApproval"
});

// Monitor pipeline execution
const pipelineStatus = await mlService.getPipelineExecutionStatus(executionArn);
console.log(`Pipeline status: ${pipelineStatus.pipelineExecutionStatus}`);
```

### Metrics and Monitoring

```typescript
// Get ML metrics
const metrics = await mlService.getMLMetrics();
console.log(`Training jobs: ${metrics.metrics.trainingJobs}`);
console.log(`Active endpoints: ${metrics.metrics.activeEndpoints}`);
console.log(`Total inferences: ${metrics.metrics.totalInferences}`);
console.log(`Average latency: ${metrics.metrics.averageLatency}ms`);
console.log(`Cost per hour: $${metrics.metrics.costPerHour}`);

// Test connectivity
const isHealthy = await mlService.testConnectivity();
console.log(`ML service health: ${isHealthy ? 'OK' : 'Failed'}`);
```

## Security and Compliance

### Data Encryption

```typescript
const secureMLService = new MLService(this, "secure-ml", {
  provider: CloudProvider.AWS,
  serviceType: MLServiceType.SAGEMAKER_TRAINING,
  
  security: {
    enableNetworkIsolation: true,
    enableInterContainerTrafficEncryption: true,
    dataEncryption: {
      enabled: true,
      kmsKeyId: "arn:aws:kms:us-east-1:123456789012:key/12345678-1234-1234-1234-123456789012"
    },
    modelEncryption: {
      enabled: true,
      kmsKeyId: "arn:aws:kms:us-east-1:123456789012:key/87654321-4321-4321-4321-210987654321"
    },
    vpcConfig: {
      securityGroupIds: ["sg-12345678"],
      subnets: ["subnet-12345678", "subnet-87654321"]
    },
    accessControl: {
      enabled: true,
      allowedUsers: ["ml-team@company.com"],
      allowedRoles: ["arn:aws:iam::123456789012:role/MLTeamRole"]
    }
  }
});
```

### Model Monitoring

```typescript
const monitoredMLService = new MLService(this, "monitored-ml", {
  provider: CloudProvider.AWS,
  serviceType: MLServiceType.SAGEMAKER_ENDPOINT,
  
  monitoring: {
    enabled: true,
    monitoringScheduleName: "model-quality-monitor",
    monitoringJobDefinition: {
      monitoringInputs: [
        {
          endpointInput: {
            endpointName: "my-endpoint",
            localPath: "/opt/ml/processing/input",
            s3InputMode: "File"
          }
        }
      ],
      monitoringOutputConfig: {
        monitoringOutputs: [
          {
            s3Output: {
              s3Uri: "s3://my-bucket/monitoring-output/",
              localPath: "/opt/ml/processing/output"
            }
          }
        ]
      },
      monitoringResources: {
        clusterConfig: {
          instanceCount: 1,
          instanceType: MLInstanceType.CPU_MEDIUM,
          volumeSizeInGB: 20
        }
      },
      monitoringAppSpecification: {
        imageUri: "my-monitoring-image:latest"
      },
      roleArn: "arn:aws:iam::123456789012:role/SageMakerMonitoringRole"
    }
  }
});
```

## Cost Optimization

### Resource Management

```typescript
const costOptimizedML = new MLService(this, "cost-optimized-ml", {
  provider: CloudProvider.AWS,
  serviceType: MLServiceType.SAGEMAKER_TRAINING,
  
  costOptimization: {
    spotInstances: true,
    autoScaling: {
      enabled: true,
      targetUtilization: 70,
      minInstances: 1,
      maxInstances: 10
    },
    scheduledScaling: {
      enabled: true,
      schedules: [
        {
          name: "business-hours",
          cronExpression: "0 9 * * 1-5",
          instanceCount: 5,
          timezone: "America/New_York"
        },
        {
          name: "off-hours",
          cronExpression: "0 18 * * 1-5",
          instanceCount: 1,
          timezone: "America/New_York"
        }
      ]
    },
    resourceLimits: {
      maxTrainingTime: 86400, // 24 hours
      maxConcurrentJobs: 5
    },
    budgetAlerts: [
      {
        name: "monthly-ml-budget",
        budgetAmount: 1000,
        threshold: 80,
        actions: ["email", "sns"]
      }
    ]
  }
});
```

## Best Practices

1. **Choose the right service type**:
   - **Notebooks**: For experimentation and development
   - **Training Jobs**: For scalable model training
   - **Endpoints**: For real-time inference
   - **Pipelines**: For automated ML workflows
   - **Feature Stores**: For feature management and reuse

2. **Optimize for performance**:
   - Use appropriate instance types for your workload
   - Enable distributed training for large datasets
   - Implement model caching and optimization
   - Use spot instances for cost savings

3. **Implement security best practices**:
   - Enable encryption for data and models
   - Use VPC for network isolation
   - Implement proper access controls
   - Monitor for data drift and model performance

4. **Monitor and maintain**:
   - Set up comprehensive monitoring and alerting
   - Track model performance metrics
   - Implement automated retraining pipelines
   - Regular cost optimization reviews

5. **Framework selection**:
   - **TensorFlow**: For deep learning and production deployments
   - **PyTorch**: For research and dynamic neural networks
   - **Scikit-learn**: For traditional ML algorithms
   - **Hugging Face**: For NLP and transformer models

## Examples

See the [ML example](../examples/ml-example.ts) for a complete implementation demonstrating all features across AWS SageMaker, Azure Machine Learning, and Google Cloud Vertex AI services.
