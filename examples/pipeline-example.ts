#!/usr/bin/env node
import { App, TerraformStack } from "cdktf";
import { Construct } from "constructs";
import { 
  Pipeline, 
  CloudProvider,
  PipelineServiceType,
  PipelineSourceType,
  PipelineBuildEnvironmentType,
  PipelineBuildOS,
  PipelineBuildRuntime,
  PipelineComputeType,
  PipelineEnvironmentVariableType,
  PipelineCacheType,
  PipelineArtifactType,
  PipelineTestReportFormat,
  PipelineDeployType,
  PipelineDeployStrategy,
  PipelineHealthCheckType,
  PipelineEnvironmentType,
  PipelineWebhookEvent,
  PipelineNotificationChannelType,
  PipelineNotificationEvent,
  PipelineSecretsProvider,
  PipelineAuthType,
  PipelineApprovalType,
  PipelineApproverType
} from "../src";

class PipelineStack extends TerraformStack {
  constructor(scope: Construct, id: string) {
    super(scope, id);

    // AWS CodePipeline Example
    const awsCodePipeline = new Pipeline(this, "aws-codepipeline", {
      provider: CloudProvider.AWS,
      region: "us-east-1",
      name: "aws-codepipeline",
      pipelineName: "production-web-app-pipeline",
      pipelineType: PipelineServiceType.CODEPIPELINE,
      description: "Complete CI/CD pipeline for web application deployment",
      
      // Source configuration
      source: {
        type: PipelineSourceType.GITHUB,
        repositoryUrl: "https://github.com/organization/web-app",
        branch: "main",
        auth: {
          type: PipelineAuthType.TOKEN,
          tokenRef: "github-token"
        },
        webhook: {
          enabled: true,
          events: [PipelineWebhookEvent.PUSH, PipelineWebhookEvent.PULL_REQUEST],
          secret: "webhook-secret",
          filters: [
            {
              type: "branch" as any,
              pattern: "main",
              include: true
            },
            {
              type: "file-path" as any,
              pattern: "src/**",
              include: true
            }
          ]
        }
      },
      
      // Build configuration
      build: {
        environment: {
          type: PipelineBuildEnvironmentType.LINUX_CONTAINER,
          os: PipelineBuildOS.UBUNTU,
          runtime: PipelineBuildRuntime.NODEJS,
          runtimeVersion: "18"
        },
        computeType: PipelineComputeType.BUILD_GENERAL1_MEDIUM,
        timeoutMinutes: 30,
        privilegedMode: true,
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
                "echo Running pre-build tasks...",
                "npm run lint",
                "npm run type-check"
              ]
            },
            build: {
              commands: [
                "echo Building application...",
                "npm run build",
                "npm run test:coverage"
              ]
            },
            postBuild: {
              commands: [
                "echo Build completed successfully",
                "echo Preparing artifacts..."
              ]
            }
          },
          artifacts: {
            files: [
              "dist/**/*",
              "package.json",
              "appspec.yml"
            ],
            baseDirectory: "."
          },
          reports: {
            testReports: {
              "jest-reports": {
                name: "jest-test-report",
                format: PipelineTestReportFormat.JUNITXML,
                files: ["test-results.xml"],
                baseDirectory: "test-reports"
              }
            },
            codeCoverageReports: {
              "coverage-reports": {
                name: "coverage-report",
                format: "CLOVERXML" as any,
                files: ["coverage.xml"],
                baseDirectory: "coverage"
              }
            }
          }
        },
        cache: {
          type: PipelineCacheType.S3,
          location: "my-build-cache-bucket/cache",
          paths: [
            "node_modules/**/*",
            ".npm/**/*"
          ]
        },
        artifacts: {
          type: PipelineArtifactType.S3,
          location: "my-pipeline-artifacts-bucket",
          name: "BuildArtifacts",
          packaging: "ZIP" as any
        }
      },
      
      // Test configuration
      test: {
        enabled: true,
        stages: [
          {
            name: "unit-tests",
            type: "unit" as any,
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
            type: "e2e" as any,
            commands: [
              "npm run test:e2e"
            ],
            environment: {
              NODE_ENV: "test",
              HEADLESS: "true"
            },
            timeoutMinutes: 20,
            dependsOn: ["unit-tests"]
          }
        ],
        coverage: {
          enabled: true,
          threshold: 80,
          format: "CLOVERXML" as any,
          paths: ["src/**/*.ts", "src/**/*.tsx"],
          exclusions: ["src/**/*.test.ts", "src/**/*.spec.ts"]
        },
        parallelization: {
          enabled: true,
          maxJobs: 4,
          strategy: "by-file" as any
        }
      },
      
      // Deploy configuration
      deploy: {
        type: PipelineDeployType.EC2,
        strategy: PipelineDeployStrategy.BLUE_GREEN,
        timeoutMinutes: 60,
        targets: [
          {
            name: "staging-environment",
            type: PipelineDeployType.EC2,
            configuration: {
              applicationName: "web-app",
              deploymentGroupName: "staging-deployment-group",
              autoRollbackConfiguration: {
                enabled: true,
                events: ["DEPLOYMENT_FAILURE", "DEPLOYMENT_STOP_ON_ALARM"]
              }
            },
            region: "us-east-1",
            environment: "staging"
          },
          {
            name: "production-environment",
            type: PipelineDeployType.EC2,
            configuration: {
              applicationName: "web-app",
              deploymentGroupName: "production-deployment-group",
              autoRollbackConfiguration: {
                enabled: true,
                events: ["DEPLOYMENT_FAILURE", "DEPLOYMENT_STOP_ON_ALARM"]
              }
            },
            region: "us-east-1",
            environment: "production"
          }
        ],
        rollback: {
          enabled: true,
          triggers: ["deployment-failure" as any, "health-check-failure" as any],
          timeoutMinutes: 30,
          strategy: PipelineDeployStrategy.BLUE_GREEN
        },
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
          },
          {
            name: "database-connectivity",
            type: PipelineHealthCheckType.COMMAND,
            command: "npm run health:database",
            timeoutSeconds: 15,
            intervalSeconds: 30,
            retries: 2
          }
        ],
        preDeployHooks: [
          {
            name: "backup-database",
            type: "script" as any,
            script: "scripts/backup-database.sh",
            timeoutMinutes: 10,
            continueOnFailure: false
          }
        ],
        postDeployHooks: [
          {
            name: "warm-up-cache",
            type: "command" as any,
            command: "curl -X POST https://api.example.com/cache/warm-up",
            timeoutMinutes: 5,
            continueOnFailure: true
          }
        ]
      },
      
      // Environment configuration
      environments: [
        {
          name: "staging",
          type: PipelineEnvironmentType.STAGING,
          variables: {
            ENVIRONMENT: {
              value: "staging",
              type: "string" as any,
              description: "Environment name"
            },
            DEBUG: {
              value: "true",
              type: "boolean" as any,
              description: "Enable debug mode"
            }
          },
          secrets: {
            "staging-api-key": "arn:aws:secretsmanager:us-east-1:123456789012:secret:staging-api-key"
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
              type: "string" as any,
              description: "Environment name"
            },
            DEBUG: {
              value: "false",
              type: "boolean" as any,
              description: "Disable debug mode in production"
            }
          },
          secrets: {
            "production-api-key": "arn:aws:secretsmanager:us-east-1:123456789012:secret:production-api-key"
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
            timeoutMinutes: 1440 // 24 hours
          },
          protectionRules: [
            {
              type: "required-reviews" as any,
              configuration: {
                requiredReviewers: 2,
                dismissStaleReviews: true
              },
              enabled: true
            }
          ]
        }
      ],
      
      // Trigger configuration
      triggers: {
        webhook: {
          enabled: true,
          events: [PipelineWebhookEvent.PUSH, PipelineWebhookEvent.PULL_REQUEST],
          filters: [
            {
              type: "branch" as any,
              pattern: "main",
              include: true
            }
          ]
        },
        schedule: {
          enabled: true,
          cronExpression: "0 2 * * 1-5", // 2 AM on weekdays
          timezone: "UTC",
          branches: ["main"]
        },
        manual: {
          enabled: true,
          requiredApprovals: 1,
          allowedUsers: ["admin@company.com"],
          allowedGroups: ["deployment-team"]
        }
      },
      
      // Artifact configuration
      artifacts: {
        store: {
          type: "s3" as any,
          location: "my-pipeline-artifacts-bucket",
          region: "us-east-1",
          encryptionKey: "arn:aws:kms:us-east-1:123456789012:key/12345678-1234-1234-1234-123456789012"
        },
        encryption: {
          enabled: true,
          type: "KMS" as any,
          key: "arn:aws:kms:us-east-1:123456789012:key/12345678-1234-1234-1234-123456789012"
        },
        retention: {
          days: 30,
          maxArtifacts: 100,
          deleteOnPipelineDeletion: true
        },
        versioning: {
          enabled: true,
          format: "semantic" as any,
          prefix: "v",
          suffix: ""
        }
      },
      
      // Security configuration
      security: {
        iam: {
          serviceRole: "arn:aws:iam::123456789012:role/CodePipelineServiceRole",
          executionRole: "arn:aws:iam::123456789012:role/CodeBuildExecutionRole",
          crossAccountRoles: [
            "arn:aws:iam::987654321098:role/CrossAccountDeploymentRole"
          ]
        },
        secrets: {
          provider: PipelineSecretsProvider.AWS_SECRETS_MANAGER,
          secrets: {
            "github-token": "arn:aws:secretsmanager:us-east-1:123456789012:secret:github-token",
            "docker-registry-password": "arn:aws:secretsmanager:us-east-1:123456789012:secret:docker-password"
          }
        },
        network: {
          vpc: {
            vpcId: "vpc-12345678",
            subnetIds: ["subnet-12345678", "subnet-87654321"],
            securityGroupIds: ["sg-12345678"]
          },
          privateEndpoints: true
        },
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
          ]
        },
        vulnerabilityScanning: {
          enabled: true,
          containerScanning: {
            enabled: true,
            scanner: "Amazon ECR",
            severityThreshold: "HIGH" as any
          },
          dependencyScanning: {
            enabled: true,
            packageManagers: ["npm", "yarn"],
            severityThreshold: "MEDIUM" as any
          }
        }
      },
      
      // Notification configuration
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
              webhookUrl: "https://hooks.slack.com/services/T00000000/B00000000/XXXXXXXXXXXXXXXXXXXXXXXX",
              channel: "#deployments"
            }
          }
        ],
        events: [
          PipelineNotificationEvent.PIPELINE_STARTED,
          PipelineNotificationEvent.PIPELINE_SUCCEEDED,
          PipelineNotificationEvent.PIPELINE_FAILED,
          PipelineNotificationEvent.APPROVAL_NEEDED
        ],
        filters: [
          {
            type: "branch" as any,
            value: "main",
            include: true
          },
          {
            type: "environment" as any,
            value: "production",
            include: true
          }
        ]
      },
      
      // Performance configuration
      performance: {
        parallelExecution: {
          enabled: true,
          maxParallelJobs: 5,
          jobDependencies: {
            "unit-tests": [],
            "integration-tests": ["unit-tests"],
            "e2e-tests": ["integration-tests"],
            "security-scan": ["unit-tests"],
            "deploy-staging": ["e2e-tests", "security-scan"],
            "deploy-production": ["deploy-staging"]
          }
        },
        caching: {
          type: PipelineCacheType.S3,
          location: "my-build-cache-bucket",
          paths: ["node_modules", ".npm", "dist"]
        },
        resourceOptimization: {
          autoScaling: true,
          resourceLimits: {
            cpu: "2 vCPU",
            memory: "4 GB",
            storage: "100 GB"
          },
          spotInstances: false
        }
      },
      
      // Cost optimization
      costOptimization: {
        autoShutdown: true,
        spotInstances: false,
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
          ]
        }
      },
      
      // Monitoring configuration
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
              severity: "ERROR" as any
            },
            {
              name: "build-duration",
              condition: "build_duration > 1800",
              threshold: 1800,
              duration: "1m",
              severity: "WARNING" as any
            }
          ]
        },
        dashboard: {
          enabled: true,
          widgets: [
            {
              type: "PIPELINE_STATUS" as any,
              title: "Pipeline Status",
              configuration: {
                timeRange: "24h"
              }
            },
            {
              type: "METRICS" as any,
              title: "Build Metrics",
              configuration: {
                metrics: ["build_duration", "success_rate", "failure_rate"]
              }
            }
          ]
        }
      },
      
      tags: {
        Environment: "production",
        Application: "web-app",
        Team: "platform-engineering",
        CostCenter: "engineering",
        Owner: "platform-team@company.com"
      }
    });

    // Azure DevOps Pipeline Example
    const azureDevOpsPipeline = new Pipeline(this, "azure-devops", {
      provider: CloudProvider.AZURE,
      region: "East US",
      name: "azure-devops",
      pipelineName: "microservices-deployment-pipeline",
      pipelineType: PipelineServiceType.AZURE_PIPELINES,
      description: "Azure DevOps pipeline for microservices deployment",
      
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
        timeoutMinutes: 45,
        environmentVariables: {
          ASPNETCORE_ENVIRONMENT: {
            value: "Production",
            type: PipelineEnvironmentVariableType.PLAINTEXT
          }
        }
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
              resourceGroup: "microservices-rg",
              subscriptionId: "12345678-1234-1234-1234-123456789012"
            }
          }
        ]
      },
      
      tags: {
        environment: "production",
        application: "microservices",
        team: "backend-team"
      }
    });

    // GCP Cloud Build Pipeline Example
    const gcpCloudBuildPipeline = new Pipeline(this, "gcp-cloud-build", {
      provider: CloudProvider.GCP,
      region: "us-central1",
      name: "gcp-cloud-build",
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
        environmentVariables: {
          PROJECT_ID: {
            value: "my-gcp-project",
            type: PipelineEnvironmentVariableType.PLAINTEXT
          }
        },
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
              zone: "us-central1-a",
              namespace: "default"
            }
          }
        ]
      },
      
      metadata: {
        projectId: "my-gcp-project"
      },
      
      tags: {
        environment: "production",
        application: "containerized-app",
        team: "devops-team"
      }
    });

    // Output pipeline information
    console.log("\n=== CI/CD Pipeline Services ===");
    
    const awsOutput = awsCodePipeline.getPipelineOutput();
    console.log(`\nAWS CodePipeline: ${awsOutput.pipelineId}`);
    console.log(`Pipeline Name: ${awsOutput.pipelineName}`);
    console.log(`Pipeline Type: ${awsOutput.pipelineType}`);
    console.log(`Region: ${awsOutput.region}`);
    console.log(`Pipeline URL: ${awsOutput.pipelineUrl}`);
    console.log(`Build Project ARN: ${awsOutput.buildProjectArn}`);
    console.log(`Deploy Application: ${awsOutput.deployApplicationName}`);

    const azureOutput = azureDevOpsPipeline.getPipelineOutput();
    console.log(`\nAzure DevOps Pipeline: ${azureOutput.pipelineId}`);
    console.log(`Pipeline Name: ${azureOutput.pipelineName}`);
    console.log(`Pipeline Type: ${azureOutput.pipelineType}`);
    console.log(`Pipeline URL: ${azureOutput.pipelineUrl}`);

    const gcpOutput = gcpCloudBuildPipeline.getPipelineOutput();
    console.log(`\nGCP Cloud Build: ${gcpOutput.pipelineId}`);
    console.log(`Pipeline Name: ${gcpOutput.pipelineName}`);
    console.log(`Pipeline Type: ${gcpOutput.pipelineType}`);
    console.log(`Pipeline URL: ${gcpOutput.pipelineUrl}`);

    // Demonstrate pipeline operations
    this.demonstratePipelineOperations(awsCodePipeline, azureDevOpsPipeline, gcpCloudBuildPipeline);
  }

  private demonstratePipelineOperations(
    _awsPipeline: Pipeline,
    _azurePipeline: Pipeline,
    _gcpPipeline: Pipeline
  ) {
    console.log("\n=== Pipeline Operations Demo ===");
    console.log("Run pipeline operations separately to avoid async in constructor");
  }
}

const app = new App();
new PipelineStack(app, "pipeline-example");
app.synth();
