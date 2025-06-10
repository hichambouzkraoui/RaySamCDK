# CI/CD Pipeline Services

The Multi-Cloud CDK library provides comprehensive CI/CD pipeline capabilities across AWS, Azure, and GCP. This unified abstraction allows you to deploy and manage build automation, deployment pipelines, testing frameworks, and DevOps workflows consistently across all cloud providers.

## Overview

The CI/CD pipeline services provide:

- **Unified API** across AWS, Azure, and GCP
- **Build Automation** (CodeBuild, Azure Pipelines, Cloud Build)
- **Deployment Automation** (CodeDeploy, Azure DevOps, Cloud Deploy)
- **Pipeline Orchestration** (CodePipeline, Azure Pipelines, Cloud Build)
- **Testing Integration** with comprehensive test reporting
- **Security Scanning** and vulnerability assessment
- **Monitoring and Alerting** for pipeline health
- **Cost Optimization** and resource management

## Supported Services

| Provider | Build Service | Deploy Service | Pipeline Orchestration | Source Control |
|----------|---------------|----------------|----------------------|----------------|
| AWS | CodeBuild | CodeDeploy | CodePipeline | CodeCommit, GitHub, GitLab |
| Azure | Azure Pipelines | Azure DevOps | Azure Pipelines | Azure Repos, GitHub, GitLab |
| GCP | Cloud Build | Cloud Deploy | Cloud Build | Cloud Source Repositories, GitHub, GitLab |

## Basic Usage

### AWS CodePipeline

```typescript
import { Pipeline, CloudProvider, PipelineServiceType } from "@raysamcdklib/multi-cloud-cdk";

const awsCodePipeline = new Pipeline(this, "aws-pipeline", {
  provider: CloudProvider.AWS,
  region: "us-east-1",
  name: "aws-pipeline",
  pipelineName: "production-web-app-pipeline",
  pipelineType: PipelineServiceType.CODEPIPELINE,
  description: "Complete CI/CD pipeline for web application",
  
  source: {
    type: PipelineSourceType.GITHUB,
    repositoryUrl: "https://github.com/organization/web-app",
    branch: "main",
    webhook: {
      enabled: true,
      events: [PipelineWebhookEvent.PUSH, PipelineWebhookEvent.PULL_REQUEST]
    }
  },
  
  build: {
    environment: {
      type: PipelineBuildEnvironmentType.LINUX_CONTAINER,
      os: PipelineBuildOS.UBUNTU,
      runtime: PipelineBuildRuntime.NODEJS,
      runtimeVersion: "18"
    },
    computeType: PipelineComputeType.BUILD_GENERAL1_MEDIUM,
    timeoutMinutes: 30
  },
  
  deploy: {
    type: PipelineDeployType.EC2,
    strategy: PipelineDeployStrategy.BLUE_GREEN,
    targets: [
      {
        name: "production-environment",
        type: PipelineDeployType.EC2,
        configuration: {
          applicationName: "web-app",
          deploymentGroupName: "production-deployment-group"
        }
      }
    ]
  }
});
```

### Azure DevOps Pipelines

```typescript
const azureDevOpsPipeline = new Pipeline(this, "azure-pipeline", {
  provider: CloudProvider.AZURE,
  region: "East US",
  name: "azure-pipeline",
  pipelineName: "microservices-deployment-pipeline",
  pipelineType: PipelineServiceType.AZURE_PIPELINES,
  description: "Azure DevOps pipeline for microservices",
  
  source: {
    type: PipelineSourceType.AZURE_REPOS,
    repositoryUrl: "https://dev.azure.com/organization/project/_git/microservices",
    branch: "develop",
    webhook: {
      enabled: true,
      events: [PipelineWebhookEvent.PUSH, PipelineWebhookEvent.PULL_REQUEST]
    }
  },
  
  build: {
    environment: {
      type: PipelineBuildEnvironmentType.LINUX_CONTAINER,
      os: PipelineBuildOS.UBUNTU,
      runtime: PipelineBuildRuntime.DOTNET,
      runtimeVersion: "8.0"
    },
    timeoutMinutes: 45
  },
  
  deploy: {
    type: PipelineDeployType.AZURE_WEB_APP,
    strategy: PipelineDeployStrategy.ROLLING,
    targets: [
      {
        name: "azure-web-app",
        type: PipelineDeployType.AZURE_WEB_APP,
        configuration: {
          appName: "microservices-api",
          resourceGroup: "microservices-rg"
        }
      }
    ]
  }
});
```

### GCP Cloud Build

```typescript
const gcpCloudBuildPipeline = new Pipeline(this, "gcp-pipeline", {
  provider: CloudProvider.GCP,
  region: "us-central1",
  name: "gcp-pipeline",
  pipelineName: "containerized-app-pipeline",
  pipelineType: PipelineServiceType.CLOUD_BUILD,
  description: "GCP Cloud Build pipeline for containerized applications",
  
  source: {
    type: PipelineSourceType.CLOUD_SOURCE_REPOSITORIES,
    repositoryUrl: "https://source.developers.google.com/p/my-project/r/containerized-app",
    branch: "main",
    webhook: {
      enabled: true,
      events: [PipelineWebhookEvent.PUSH]
    }
  },
  
  build: {
    environment: {
      type: PipelineBuildEnvironmentType.LINUX_CONTAINER,
      os: PipelineBuildOS.UBUNTU,
      runtime: PipelineBuildRuntime.DOCKER
    },
    timeoutMinutes: 60,
    buildSpecFile: "cloudbuild.yaml"
  },
  
  deploy: {
    type: PipelineDeployType.GKE,
    strategy: PipelineDeployStrategy.CANARY,
    targets: [
      {
        name: "gke-cluster",
        type: PipelineDeployType.GKE,
        configuration: {
          clusterName: "production-cluster",
          zone: "us-central1-a"
        }
      }
    ]
  }
});
```

## Advanced Configuration

### Build Specification

```typescript
const advancedBuildPipeline = new Pipeline(this, "advanced-build", {
  provider: CloudProvider.AWS,
  build: {
    environment: {
      type: PipelineBuildEnvironmentType.LINUX_CONTAINER,
      os: PipelineBuildOS.UBUNTU,
      runtime: PipelineBuildRuntime.NODEJS,
      runtimeVersion: "18"
    },
    environmentVariables: {
      NODE_ENV: {
        value: "production",
        type: PipelineEnvironmentVariableType.PLAINTEXT
      },
      API_URL: {
        value: "/aws/parameter/api-url",
        type: PipelineEnvironmentVariableType.PARAMETER_STORE
      },
      DATABASE_PASSWORD: {
        value: "arn:aws:secretsmanager:us-east-1:123456789012:secret:db-password",
        type: PipelineEnvironmentVariableType.SECRETS_MANAGER
      }
    },
    buildSpec: {
      version: "0.2",
      phases: {
        install: {
          runtimeVersions: {
            nodejs: "18"
          },
          commands: [
            "echo Installing dependencies...",
            "npm ci"
          ]
        },
        preBuild: {
          commands: [
            "npm run lint",
            "npm run type-check"
          ]
        },
        build: {
          commands: [
            "npm run build",
            "npm run test:coverage"
          ]
        },
        postBuild: {
          commands: [
            "echo Build completed successfully"
          ]
        }
      },
      artifacts: {
        files: ["dist/**/*", "package.json"],
        baseDirectory: "."
      },
      reports: {
        testReports: {
          "jest-reports": {
            name: "jest-test-report",
            format: PipelineTestReportFormat.JUNITXML,
            files: ["test-results.xml"]
          }
        }
      }
    },
    cache: {
      type: PipelineCacheType.S3,
      location: "my-build-cache-bucket/cache",
      paths: ["node_modules/**/*", ".npm/**/*"]
    }
  }
});
```

### Testing Configuration

```typescript
const testingPipeline = new Pipeline(this, "testing-pipeline", {
  provider: CloudProvider.AWS,
  test: {
    enabled: true,
    stages: [
      {
        name: "unit-tests",
        type: PipelineTestStageType.UNIT,
        commands: [
          "npm run test:unit",
          "npm run test:integration"
        ],
        environment: {
          NODE_ENV: "test"
        },
        timeoutMinutes: 15
      },
      {
        name: "e2e-tests",
        type: PipelineTestStageType.E2E,
        commands: ["npm run test:e2e"],
        timeoutMinutes: 20,
        dependsOn: ["unit-tests"]
      }
    ],
    coverage: {
      enabled: true,
      threshold: 80,
      format: PipelineCodeCoverageReportFormat.CLOVERXML,
      paths: ["src/**/*.ts"],
      exclusions: ["src/**/*.test.ts"]
    },
    parallelization: {
      enabled: true,
      maxJobs: 4,
      strategy: PipelineTestSplittingStrategy.BY_FILE
    }
  }
});
```

### Deployment Strategies

```typescript
// Blue/Green Deployment
const blueGreenPipeline = new Pipeline(this, "blue-green", {
  provider: CloudProvider.AWS,
  deploy: {
    type: PipelineDeployType.EC2,
    strategy: PipelineDeployStrategy.BLUE_GREEN,
    targets: [
      {
        name: "production",
        type: PipelineDeployType.EC2,
        configuration: {
          applicationName: "web-app",
          deploymentGroupName: "production-deployment-group",
          blueGreenDeploymentConfiguration: {
            terminateBlueInstancesOnDeploymentSuccess: {
              action: "TERMINATE",
              terminationWaitTimeInMinutes: 5
            },
            deploymentReadyOption: {
              actionOnTimeout: "CONTINUE_DEPLOYMENT"
            },
            greenFleetProvisioningOption: {
              action: "COPY_AUTO_SCALING_GROUP"
            }
          }
        }
      }
    ],
    healthChecks: [
      {
        name: "application-health",
        type: PipelineHealthCheckType.HTTP,
        url: "https://api.example.com/health",
        timeoutSeconds: 30,
        intervalSeconds: 60,
        retries: 3,
        successCriteria: {
          statusCodes: [200],
          responseTimeMs: 5000
        }
      }
    ]
  }
});

// Canary Deployment
const canaryPipeline = new Pipeline(this, "canary", {
  provider: CloudProvider.GCP,
  deploy: {
    type: PipelineDeployType.GKE,
    strategy: PipelineDeployStrategy.CANARY,
    targets: [
      {
        name: "gke-cluster",
        type: PipelineDeployType.GKE,
        configuration: {
          clusterName: "production-cluster",
          canaryDeployment: {
            percentTraffic: 10,
            duration: "10m",
            successCriteria: {
              errorRate: 0.01,
              latencyP99: 500
            }
          }
        }
      }
    ]
  }
});
```

### Environment Management

```typescript
const environmentPipeline = new Pipeline(this, "environment-pipeline", {
  provider: CloudProvider.AWS,
  environments: [
    {
      name: "staging",
      type: PipelineEnvironmentType.STAGING,
      variables: {
        ENVIRONMENT: {
          value: "staging",
          type: PipelineVariableType.STRING,
          description: "Environment name"
        },
        DEBUG: {
          value: "true",
          type: PipelineVariableType.BOOLEAN
        }
      },
      approvals: {
        required: false,
        type: PipelineApprovalType.AUTOMATIC
      }
    },
    {
      name: "production",
      type: PipelineEnvironmentType.PRODUCTION,
      variables: {
        ENVIRONMENT: {
          value: "production",
          type: PipelineVariableType.STRING
        }
      },
      approvals: {
        required: true,
        type: PipelineApprovalType.MANUAL,
        requiredApprovers: 2,
        approvers: [
          {
            type: PipelineApproverType.USER,
            identifier: "deployment-manager@company.com",
            name: "Deployment Manager"
          },
          {
            type: PipelineApproverType.GROUP,
            identifier: "senior-engineers",
            name: "Senior Engineers"
          }
        ],
        timeoutMinutes: 1440
      },
      protectionRules: [
        {
          type: PipelineProtectionRuleType.REQUIRED_REVIEWS,
          configuration: {
            requiredReviewers: 2,
            dismissStaleReviews: true
          }
        }
      ]
    }
  ]
});
```

## Security and Compliance

### Security Scanning

```typescript
const securityPipeline = new Pipeline(this, "security-pipeline", {
  provider: CloudProvider.AWS,
  security: {
    codeScanning: {
      enabled: true,
      sastTools: [
        {
          name: "SonarQube",
          configuration: {
            projectKey: "web-app",
            qualityGate: "Sonar way"
          }
        }
      ],
      dastTools: [
        {
          name: "OWASP ZAP",
          targetUrl: "https://staging.example.com",
          configuration: {
            scanType: "baseline"
          }
        }
      ],
      licenseScanning: {
        enabled: true,
        allowedLicenses: ["MIT", "Apache-2.0", "BSD-3-Clause"],
        forbiddenLicenses: ["GPL-3.0", "AGPL-3.0"]
      }
    },
    vulnerabilityScanning: {
      enabled: true,
      containerScanning: {
        enabled: true,
        scanner: "Amazon ECR",
        severityThreshold: PipelineVulnerabilitySeverity.HIGH
      },
      dependencyScanning: {
        enabled: true,
        packageManagers: ["npm", "yarn"],
        severityThreshold: PipelineVulnerabilitySeverity.MEDIUM
      }
    },
    compliance: {
      frameworks: [PipelineComplianceFramework.SOC2, PipelineComplianceFramework.PCI_DSS],
      checks: [
        {
          name: "encryption-at-rest",
          type: PipelineComplianceCheckType.POLICY,
          configuration: {
            requiredEncryption: true
          }
        }
      ]
    }
  }
});
```

### Secrets Management

```typescript
const secretsPipeline = new Pipeline(this, "secrets-pipeline", {
  provider: CloudProvider.AWS,
  security: {
    secrets: {
      provider: PipelineSecretsProvider.AWS_SECRETS_MANAGER,
      secrets: {
        "github-token": "arn:aws:secretsmanager:us-east-1:123456789012:secret:github-token",
        "docker-registry-password": "arn:aws:secretsmanager:us-east-1:123456789012:secret:docker-password"
      },
      rotation: {
        enabled: true,
        intervalDays: 90,
        rotationFunction: "arn:aws:lambda:us-east-1:123456789012:function:rotate-secrets"
      }
    },
    network: {
      vpc: {
        vpcId: "vpc-12345678",
        subnetIds: ["subnet-12345678", "subnet-87654321"],
        securityGroupIds: ["sg-12345678"]
      },
      privateEndpoints: true
    }
  }
});
```

## Pipeline Operations

### Execution Management

```typescript
// Start pipeline execution
const executionId = await pipeline.startExecution({
  sourceVersion: "main",
  environment: "production"
});

// Get execution status
const status = await pipeline.getExecutionStatus(executionId);
console.log(`Pipeline status: ${status.status}`);

// Stop execution
await pipeline.stopExecution(executionId);

// Get execution history
const history = await pipeline.getExecutionHistory(10);
console.log(`Found ${history.length} recent executions`);
```

### Build and Deployment Operations

```typescript
// Get build logs
const buildLogs = await pipeline.getBuildLogs(buildId);
console.log(buildLogs);

// Get deployment status
const deploymentStatus = await pipeline.getDeploymentStatus(deploymentId);
console.log(`Deployment status: ${deploymentStatus.status}`);

// Retry failed stage
const retryExecutionId = await pipeline.retryFailedStage(executionId, "Build");

// Approve manual approval
await pipeline.approveManualApproval(approvalToken, "Approved", "Deployment approved by team lead");
```

### Metrics and Monitoring

```typescript
// Get pipeline metrics
const metrics = await pipeline.getPipelineMetrics();
console.log(`Success rate: ${metrics.metrics.successRate}%`);
console.log(`Average build time: ${metrics.metrics.averageBuildTime}ms`);
console.log(`Cost per build: $${metrics.metrics.costPerBuild}`);

// Test connectivity
const isHealthy = await pipeline.testConnectivity();
console.log(`Pipeline health: ${isHealthy ? 'OK' : 'Failed'}`);
```

## Monitoring and Alerting

### Pipeline Monitoring

```typescript
const monitoredPipeline = new Pipeline(this, "monitored-pipeline", {
  provider: CloudProvider.AWS,
  monitoring: {
    enabled: true,
    metricsEnabled: true,
    loggingEnabled: true,
    tracingEnabled: true,
    alerting: {
      enabled: true,
      rules: [
        {
          name: "pipeline-failure-rate",
          condition: "failure_rate > 20",
          threshold: 20,
          duration: "5m",
          severity: PipelineAlertSeverity.ERROR
        },
        {
          name: "build-duration",
          condition: "build_duration > 1800",
          threshold: 1800,
          duration: "1m",
          severity: PipelineAlertSeverity.WARNING
        }
      ]
    },
    dashboard: {
      enabled: true,
      widgets: [
        {
          type: PipelineDashboardWidgetType.PIPELINE_STATUS,
          title: "Pipeline Status",
          configuration: {
            timeRange: "24h"
          }
        },
        {
          type: PipelineDashboardWidgetType.METRICS,
          title: "Build Metrics",
          configuration: {
            metrics: ["build_duration", "success_rate", "failure_rate"]
          }
        }
      ]
    }
  }
});
```

### Notifications

```typescript
const notificationPipeline = new Pipeline(this, "notification-pipeline", {
  provider: CloudProvider.AWS,
  notifications: {
    channels: [
      {
        type: PipelineNotificationChannelType.EMAIL,
        name: "deployment-team-email",
        configuration: {
          addresses: ["deployment-team@company.com"]
        }
      },
      {
        type: PipelineNotificationChannelType.SLACK,
        name: "deployment-slack",
        configuration: {
          webhookUrl: "https://hooks.slack.com/services/...",
          channel: "#deployments"
        }
      }
    ],
    events: [
      PipelineNotificationEvent.PIPELINE_STARTED,
      PipelineNotificationEvent.PIPELINE_SUCCEEDED,
      PipelineNotificationEvent.PIPELINE_FAILED,
      PipelineNotificationEvent.APPROVAL_NEEDED
    ]
  }
});
```

## Cost Optimization

### Resource Management

```typescript
const costOptimizedPipeline = new Pipeline(this, "cost-optimized", {
  provider: CloudProvider.AWS,
  costOptimization: {
    autoShutdown: true,
    spotInstances: true,
    resourceScheduling: {
      enabled: true,
      scheduleExpression: "cron(0 18 * * 1-5)", // Shutdown at 6 PM on weekdays
      timeZone: "America/New_York"
    },
    costMonitoring: {
      enabled: true,
      budgetAlerts: [
        {
          name: "monthly-pipeline-budget",
          budgetAmount: 500,
          threshold: 80,
          actions: ["email", "slack"]
        }
      ],
      costReports: {
        enabled: true,
        frequency: PipelineCostReportFrequency.WEEKLY,
        recipients: ["finance@company.com"]
      }
    }
  },
  performance: {
    resourceOptimization: {
      autoScaling: true,
      resourceLimits: {
        cpu: "2 vCPU",
        memory: "4 GB",
        storage: "100 GB"
      },
      spotInstances: true
    }
  }
});
```

## Best Practices

1. **Choose the right pipeline type**:
   - **CodePipeline**: For complex multi-stage workflows with multiple environments
   - **CodeBuild**: For simple build and test automation
   - **Azure Pipelines**: For Microsoft ecosystem integration
   - **Cloud Build**: For container-focused workflows

2. **Implement security best practices**:
   - Use secrets management for sensitive data
   - Enable vulnerability scanning and code analysis
   - Implement proper access controls and approvals
   - Use private networks and endpoints

3. **Optimize for performance**:
   - Enable caching for dependencies and build artifacts
   - Use parallel execution for independent stages
   - Optimize build environments and resource allocation
   - Implement efficient testing strategies

4. **Monitor and maintain**:
   - Set up comprehensive monitoring and alerting
   - Track key metrics like success rate and build time
   - Implement proper logging and tracing
   - Regular review and optimization

5. **Cost management**:
   - Use spot instances for non-critical builds
   - Implement resource scheduling and auto-shutdown
   - Monitor costs and set budget alerts
   - Optimize build environments and caching

## Examples

See the [pipeline example](../examples/pipeline-example.ts) for a complete implementation demonstrating all features across AWS, Azure, and GCP CI/CD services.
