#!/usr/bin/env node
import { App, TerraformStack } from "cdktf";
import { Construct } from "constructs";
import { 
  MLService, 
  CloudProvider,
  MLServiceType,
  MLFramework,
  MLInstanceType
} from "../src";

class MLStack extends TerraformStack {
  constructor(scope: Construct, id: string) {
    super(scope, id);

    // AWS SageMaker Notebook Example
    const awsSageMakerNotebook = new MLService(this, "aws-sagemaker-notebook", {
      provider: CloudProvider.AWS,
      region: "us-east-1",
      name: "aws-sagemaker-notebook",
      mlName: "ml-research-notebook",
      serviceType: MLServiceType.SAGEMAKER_NOTEBOOK,
      description: "SageMaker notebook for ML research and experimentation",
      
      environment: {
        framework: MLFramework.TENSORFLOW,
        frameworkVersion: "2.12",
        pythonVersion: "3.10",
        environmentVariables: {
          "JUPYTER_ENABLE_LAB": "yes",
          "RESEARCH_PROJECT": "computer-vision"
        },
        requirements: [
          "tensorflow==2.12.0",
          "pandas==2.0.3",
          "numpy==1.24.3",
          "matplotlib==3.7.1",
          "scikit-learn==1.3.0"
        ]
      },
      
      compute: {
        instanceType: MLInstanceType.GPU_MEDIUM,
        volumeSize: 50,
        volumeType: "gp3"
      },
      
      security: {
        enableNetworkIsolation: false,
        dataEncryption: {
          enabled: true
        },
        vpcConfig: {
          securityGroupIds: ["sg-12345678"],
          subnets: ["subnet-12345678", "subnet-87654321"]
        }
      },
      
      tags: {
        Environment: "research",
        Team: "ml-research",
        Project: "computer-vision"
      }
    });

    // AWS SageMaker Training Job Example
    const awsSageMakerTraining = new MLService(this, "aws-sagemaker-training", {
      provider: CloudProvider.AWS,
      region: "us-east-1",
      name: "aws-sagemaker-training",
      mlName: "image-classification-training",
      serviceType: MLServiceType.SAGEMAKER_TRAINING,
      description: "SageMaker training job for image classification model",
      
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
          "learning-rate": "0.001",
          "optimizer": "adam"
        },
        inputDataConfig: [
          {
            channelName: "training",
            dataSource: {
              s3DataSource: {
                s3DataType: "S3Prefix",
                s3Uri: "s3://my-ml-bucket/datasets/training/",
                s3DataDistributionType: "FullyReplicated"
              }
            },
            contentType: "application/x-image",
            inputMode: "File"
          },
          {
            channelName: "validation",
            dataSource: {
              s3DataSource: {
                s3DataType: "S3Prefix",
                s3Uri: "s3://my-ml-bucket/datasets/validation/",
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
              s3Uri: "s3://my-ml-bucket/models/image-classification/"
            }
          }
        },
        resourceConfig: {
          instanceType: MLInstanceType.GPU_LARGE,
          instanceCount: 2,
          volumeSize: 100
        },
        stoppingCondition: {
          maxRuntimeInSeconds: 86400 // 24 hours
        },
        metricDefinitions: [
          {
            name: "validation:accuracy",
            regex: "Validation-accuracy: ([0-9\\.]+)"
          },
          {
            name: "train:loss",
            regex: "Train-loss: ([0-9\\.]+)"
          }
        ]
      },
      
      tags: {
        Environment: "production",
        Team: "ml-engineering",
        Model: "image-classification"
      }
    });

    // Azure Machine Learning Workspace Example
    const azureMLWorkspace = new MLService(this, "azure-ml-workspace", {
      provider: CloudProvider.AZURE,
      region: "East US",
      name: "azure-ml-workspace",
      mlName: "nlp-research-workspace",
      serviceType: MLServiceType.AZURE_ML_WORKSPACE,
      description: "Azure ML workspace for NLP research and development",
      
      environment: {
        framework: MLFramework.HUGGING_FACE,
        frameworkVersion: "4.28",
        pythonVersion: "3.8",
        environmentVariables: {
          "TRANSFORMERS_CACHE": "/tmp/transformers",
          "HF_DATASETS_CACHE": "/tmp/datasets"
        }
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
      
      security: {
        dataEncryption: {
          enabled: true
        },
        accessControl: {
          enabled: true,
          allowedUsers: ["ml-team@company.com"]
        }
      },
      
      metadata: {
        resourceGroupName: "ml-research-rg"
      },
      
      tags: {
        environment: "research",
        team: "nlp-research",
        project: "language-models"
      }
    });

    // GCP Vertex AI Workbench Example
    const gcpVertexAIWorkbench = new MLService(this, "gcp-vertex-workbench", {
      provider: CloudProvider.GCP,
      region: "us-central1",
      name: "gcp-vertex-workbench",
      mlName: "recommendation-system-workbench",
      serviceType: MLServiceType.VERTEX_AI_WORKBENCH,
      description: "Vertex AI Workbench for recommendation system development",
      
      environment: {
        framework: MLFramework.TENSORFLOW,
        frameworkVersion: "2.12",
        pythonVersion: "3.10",
        environmentVariables: {
          "TF_CPP_MIN_LOG_LEVEL": "2",
          "CUDA_VISIBLE_DEVICES": "0"
        }
      },
      
      compute: {
        instanceType: MLInstanceType.GPU_SMALL,
        volumeSize: 100,
        volumeType: "pd-ssd"
      },
      
      security: {
        dataEncryption: {
          enabled: true
        },
        vpcConfig: {
          securityGroupIds: ["default-allow-internal"],
          subnets: ["default"]
        }
      },
      
      metadata: {
        projectId: "my-ml-project"
      },
      
      tags: {
        environment: "development",
        team: "recommendation-team",
        project: "recommendation-system"
      }
    });

    // GCP Vertex AI Feature Store Example
    const gcpVertexFeatureStore = new MLService(this, "gcp-vertex-feature-store", {
      provider: CloudProvider.GCP,
      region: "us-central1",
      name: "gcp-vertex-feature-store",
      mlName: "user-features",
      serviceType: MLServiceType.VERTEX_AI_FEATURE_STORE,
      description: "Vertex AI Feature Store for user recommendation features",
      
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
          },
          {
            featureName: "total_purchases",
            featureType: "Integral"
          },
          {
            featureName: "preferred_category",
            featureType: "String"
          }
        ],
        onlineStoreConfig: {
          enableOnlineStore: true,
          securityConfig: {
            kmsKeyId: "projects/my-ml-project/locations/us-central1/keyRings/ml-keyring/cryptoKeys/feature-store-key"
          }
        },
        offlineStoreConfig: {
          s3StorageConfig: {
            s3Uri: "gs://my-ml-bucket/feature-store/user-features/",
            kmsKeyId: "projects/my-ml-project/locations/us-central1/keyRings/ml-keyring/cryptoKeys/feature-store-key"
          }
        },
        description: "Feature store for user recommendation features"
      },
      
      metadata: {
        projectId: "my-ml-project"
      },
      
      tags: {
        environment: "production",
        team: "ml-platform",
        use_case: "recommendations"
      }
    });

    // Output ML service information
    console.log("\n=== Machine Learning Services ===");
    
    const awsNotebookOutput = awsSageMakerNotebook.getMLOutput();
    console.log(`\nAWS SageMaker Notebook: ${awsNotebookOutput.mlId}`);
    console.log(`ML Name: ${awsNotebookOutput.mlName}`);
    console.log(`Service Type: ${awsNotebookOutput.serviceType}`);
    console.log(`Region: ${awsNotebookOutput.region}`);
    console.log(`Notebook URL: ${awsNotebookOutput.notebookUrl}`);
    console.log(`ARN: ${awsNotebookOutput.arn}`);

    const awsTrainingOutput = awsSageMakerTraining.getMLOutput();
    console.log(`\nAWS SageMaker Training: ${awsTrainingOutput.mlId}`);
    console.log(`ML Name: ${awsTrainingOutput.mlName}`);
    console.log(`Service Type: ${awsTrainingOutput.serviceType}`);
    console.log(`ARN: ${awsTrainingOutput.arn}`);

    const azureOutput = azureMLWorkspace.getMLOutput();
    console.log(`\nAzure ML Workspace: ${azureOutput.mlId}`);
    console.log(`ML Name: ${azureOutput.mlName}`);
    console.log(`Service Type: ${azureOutput.serviceType}`);
    console.log(`Resource ID: ${azureOutput.resourceId}`);

    const gcpWorkbenchOutput = gcpVertexAIWorkbench.getMLOutput();
    console.log(`\nGCP Vertex AI Workbench: ${gcpWorkbenchOutput.mlId}`);
    console.log(`ML Name: ${gcpWorkbenchOutput.mlName}`);
    console.log(`Service Type: ${gcpWorkbenchOutput.serviceType}`);
    console.log(`Notebook URL: ${gcpWorkbenchOutput.notebookUrl}`);

    const gcpFeatureStoreOutput = gcpVertexFeatureStore.getMLOutput();
    console.log(`\nGCP Vertex AI Feature Store: ${gcpFeatureStoreOutput.mlId}`);
    console.log(`ML Name: ${gcpFeatureStoreOutput.mlName}`);
    console.log(`Service Type: ${gcpFeatureStoreOutput.serviceType}`);

    // Demonstrate ML operations
    this.demonstrateMLOperations(awsSageMakerTraining, azureMLWorkspace, gcpVertexAIWorkbench);
  }

  private demonstrateMLOperations(
    _awsTraining: MLService, 
    _azureWorkspace: MLService, 
    _gcpWorkbench: MLService
  ) {
    console.log("\n=== ML Operations Demo ===");
    console.log("Run ML operations separately to avoid async in constructor");
  }
}

const app = new App();
new MLStack(app, "ml-example");
app.synth();
