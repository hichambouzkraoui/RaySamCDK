/**
 * Multi-Cloud CDK Library - Workflow Deployment Example
 * 
 * This file demonstrates how to use the multi-cloud CDK library
 * to deploy workflow orchestrations across AWS Step Functions, Azure Logic Apps, and GCP Workflows.
 */

import { Construct } from "constructs";
import { App, TerraformStack } from "cdktf";
import { 
  // Core types
  CloudProvider,
  
  // Workflow services
  Workflow,
  WorkflowType,
  WorkflowDefinitionFormat,
  WorkflowStateType,
  WorkflowComparisonOperator,
  WorkflowWaitType,
  
  // Workflow configurations
  WorkflowConfig
} from "../src";

class WorkflowStack extends TerraformStack {
  constructor(scope: Construct, id: string) {
    super(scope, id);

    // Deploy workflow infrastructure across all three cloud providers
    this.deployAwsStepFunctions();
    this.deployAzureLogicApps();
    this.deployGcpWorkflows();
  }

  /**
   * Deploy workflow infrastructure to AWS Step Functions
   */
  private deployAwsStepFunctions(): void {
    console.log("=== Deploying to AWS Step Functions ===");

    // 1. Create Step Functions state machine for data processing
    const awsDataProcessingWorkflow = new Workflow(this, "aws-data-processing", {
      provider: CloudProvider.AWS,
      region: "us-east-1",
      name: "aws-data-processing-workflow",
      workflowName: "DataProcessingWorkflow",
      description: "Process data through multiple steps with error handling",
      workflowType: WorkflowType.STANDARD,
      definition: {
        format: WorkflowDefinitionFormat.ASL,
        content: {
          Comment: "Data processing workflow with parallel execution",
          StartAt: "ValidateInput",
          States: {
            ValidateInput: {
              Type: WorkflowStateType.TASK,
              Resource: "arn:aws:lambda:us-east-1:123456789012:function:ValidateData",
              Next: "ProcessData",
              Retry: [
                {
                  ErrorEquals: ["Lambda.ServiceException", "Lambda.AWSLambdaException"],
                  IntervalSeconds: 2,
                  MaxAttempts: 3,
                  BackoffRate: 2.0
                }
              ],
              Catch: [
                {
                  ErrorEquals: ["States.ALL"],
                  Next: "HandleError",
                  ResultPath: "$.error"
                }
              ]
            },
            ProcessData: {
              Type: WorkflowStateType.PARALLEL,
              Branches: [
                {
                  StartAt: "ProcessBatch1",
                  States: {
                    ProcessBatch1: {
                      Type: WorkflowStateType.TASK,
                      Resource: "arn:aws:lambda:us-east-1:123456789012:function:ProcessBatch",
                      Parameters: {
                        "batch": "1",
                        "input.$": "$.data"
                      },
                      End: true
                    }
                  }
                },
                {
                  StartAt: "ProcessBatch2",
                  States: {
                    ProcessBatch2: {
                      Type: WorkflowStateType.TASK,
                      Resource: "arn:aws:lambda:us-east-1:123456789012:function:ProcessBatch",
                      Parameters: {
                        "batch": "2",
                        "input.$": "$.data"
                      },
                      End: true
                    }
                  }
                }
              ],
              Next: "AggregateResults"
            },
            AggregateResults: {
              Type: WorkflowStateType.TASK,
              Resource: "arn:aws:lambda:us-east-1:123456789012:function:AggregateResults",
              Next: "Success"
            },
            Success: {
              Type: WorkflowStateType.SUCCEED
            },
            HandleError: {
              Type: WorkflowStateType.TASK,
              Resource: "arn:aws:lambda:us-east-1:123456789012:function:HandleError",
              Next: "Fail"
            },
            Fail: {
              Type: WorkflowStateType.FAIL,
              Cause: "Data processing failed"
            }
          }
        }
      },
      executionRole: "arn:aws:iam::123456789012:role/StepFunctionsExecutionRole",
      logging: {
        enabled: true,
        level: "ERROR",
        includeExecutionData: true
      },
      tracing: {
        enabled: true,
        mode: "Active"
      },
      timeout: {
        executionTimeoutSeconds: 3600
      },
      tags: {
        Environment: "production",
        Service: "workflow",
        Provider: "aws"
      }
    });

    // 2. Create Express workflow for real-time processing
    const awsExpressWorkflow = new Workflow(this, "aws-express-workflow", {
      provider: CloudProvider.AWS,
      region: "us-east-1",
      name: "aws-express-workflow",
      workflowName: "ExpressProcessingWorkflow",
      description: "High-throughput express workflow for real-time processing",
      workflowType: WorkflowType.EXPRESS,
      definition: {
        format: WorkflowDefinitionFormat.ASL,
        content: {
          Comment: "Express workflow for real-time data processing",
          StartAt: "ProcessRequest",
          States: {
            ProcessRequest: {
              Type: WorkflowStateType.TASK,
              Resource: "arn:aws:lambda:us-east-1:123456789012:function:ProcessRequest",
              Next: "CheckResult"
            },
            CheckResult: {
              Type: WorkflowStateType.CHOICE,
              Choices: [
                {
                  Variable: "$.status",
                  StringEquals: "success",
                  Next: "Success"
                }
              ],
              Default: "Retry"
            },
            Retry: {
              Type: WorkflowStateType.WAIT,
              Seconds: 1,
              Next: "ProcessRequest"
            },
            Success: {
              Type: WorkflowStateType.SUCCEED
            }
          }
        }
      },
      logging: {
        enabled: true,
        level: "ALL"
      },
      tags: {
        Environment: "production",
        Service: "workflow",
        Provider: "aws",
        Type: "express"
      }
    });

    console.log(`✅ AWS Step Functions Standard: ${awsDataProcessingWorkflow.getWorkflowArn()}`);
    console.log(`✅ AWS Step Functions Express: ${awsExpressWorkflow.getWorkflowArn()}`);
  }

  /**
   * Deploy workflow infrastructure to Azure Logic Apps
   */
  private deployAzureLogicApps(): void {
    console.log("\n=== Deploying to Azure Logic Apps ===");

    // 1. Create Logic App for HTTP-triggered workflow
    const azureHttpWorkflow = new Workflow(this, "azure-http-workflow", {
      provider: CloudProvider.AZURE,
      region: "East US",
      name: "azure-http-workflow",
      workflowName: "HttpTriggeredWorkflow",
      description: "HTTP-triggered Logic App workflow with connectors",
      workflowType: WorkflowType.LOGIC_APP,
      definition: {
        format: WorkflowDefinitionFormat.LOGIC_APP_JSON,
        content: {
          "$schema": "https://schema.management.azure.com/providers/Microsoft.Logic/schemas/2016-06-01/workflowdefinition.json#",
          "contentVersion": "1.0.0.0",
          "parameters": {},
          "triggers": {
            "manual": {
              "type": "Request",
              "kind": "Http",
              "inputs": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "name": {
                      "type": "string"
                    },
                    "email": {
                      "type": "string"
                    }
                  }
                }
              }
            }
          },
          "actions": {
            "Compose_Welcome_Message": {
              "type": "Compose",
              "inputs": "Hello @{triggerBody()['name']}, welcome to our service!",
              "runAfter": {}
            },
            "Send_Email": {
              "type": "ApiConnection",
              "inputs": {
                "host": {
                  "connection": {
                    "name": "@parameters('$connections')['office365']['connectionId']"
                  }
                },
                "method": "post",
                "path": "/v2/Mail",
                "body": {
                  "To": "@triggerBody()['email']",
                  "Subject": "Welcome!",
                  "Body": "@outputs('Compose_Welcome_Message')"
                }
              },
              "runAfter": {
                "Compose_Welcome_Message": ["Succeeded"]
              }
            },
            "Response": {
              "type": "Response",
              "inputs": {
                "statusCode": 200,
                "body": {
                  "message": "Email sent successfully",
                  "timestamp": "@utcNow()"
                }
              },
              "runAfter": {
                "Send_Email": ["Succeeded"]
              }
            }
          }
        }
      },
      logging: {
        enabled: true,
        level: "ERROR"
      },
      tags: {
        environment: "production",
        service: "workflow",
        provider: "azure"
      }
    });

    // 2. Create scheduled Logic App workflow
    const azureScheduledWorkflow = new Workflow(this, "azure-scheduled-workflow", {
      provider: CloudProvider.AZURE,
      region: "East US",
      name: "azure-scheduled-workflow",
      workflowName: "ScheduledDataSync",
      description: "Scheduled Logic App for daily data synchronization",
      workflowType: WorkflowType.LOGIC_APP,
      definition: {
        format: WorkflowDefinitionFormat.LOGIC_APP_JSON,
        content: {
          "$schema": "https://schema.management.azure.com/providers/Microsoft.Logic/schemas/2016-06-01/workflowdefinition.json#",
          "contentVersion": "1.0.0.0",
          "triggers": {
            "Recurrence": {
              "type": "Recurrence",
              "recurrence": {
                "frequency": "Day",
                "interval": 1,
                "startTime": "2024-01-01T02:00:00Z"
              }
            }
          },
          "actions": {
            "Get_Source_Data": {
              "type": "Http",
              "inputs": {
                "method": "GET",
                "uri": "https://api.source.com/data"
              }
            },
            "Transform_Data": {
              "type": "Compose",
              "inputs": "@body('Get_Source_Data')",
              "runAfter": {
                "Get_Source_Data": ["Succeeded"]
              }
            },
            "Store_Data": {
              "type": "ApiConnection",
              "inputs": {
                "host": {
                  "connection": {
                    "name": "@parameters('$connections')['azureblob']['connectionId']"
                  }
                },
                "method": "post",
                "path": "/datasets/default/files",
                "body": "@outputs('Transform_Data')"
              },
              "runAfter": {
                "Transform_Data": ["Succeeded"]
              }
            }
          }
        }
      },
      schedule: {
        enabled: true,
        expression: "0 2 * * *", // Daily at 2 AM
        description: "Daily data sync at 2 AM UTC"
      },
      tags: {
        environment: "production",
        service: "workflow",
        provider: "azure",
        type: "scheduled"
      }
    });

    console.log(`✅ Azure Logic App HTTP: ${azureHttpWorkflow.getWorkflowArn()}`);
    console.log(`✅ Azure Logic App Scheduled: ${azureScheduledWorkflow.getWorkflowArn()}`);
  }

  /**
   * Deploy workflow infrastructure to GCP Workflows
   */
  private deployGcpWorkflows(): void {
    console.log("\n=== Deploying to GCP Workflows ===");

    // 1. Create GCP Workflows for API orchestration
    const gcpApiWorkflow = new Workflow(this, "gcp-api-workflow", {
      provider: CloudProvider.GCP,
      region: "us-central1",
      name: "gcp-api-workflow",
      workflowName: "ApiOrchestrationWorkflow",
      description: "GCP Workflows for API orchestration and data processing",
      workflowType: WorkflowType.STANDARD,
      definition: {
        format: WorkflowDefinitionFormat.WORKFLOWS_YAML,
        content: `
main:
  params: [input]
  steps:
    - validate_input:
        call: validate_data
        args:
          data: \${input}
        result: validation_result
    - check_validation:
        switch:
          - condition: \${validation_result.valid}
            next: process_data
        next: handle_error
    - process_data:
        parallel:
          shared: [input]
          branches:
            - branch1:
                steps:
                  - call_api1:
                      call: http.post
                      args:
                        url: https://api1.example.com/process
                        body: \${input}
                      result: api1_result
            - branch2:
                steps:
                  - call_api2:
                      call: http.post
                      args:
                        url: https://api2.example.com/process
                        body: \${input}
                      result: api2_result
        next: aggregate_results
    - aggregate_results:
        call: aggregate_data
        args:
          results: [\${api1_result}, \${api2_result}]
        result: final_result
    - return_result:
        return: \${final_result}
    - handle_error:
        raise: "Validation failed"

validate_data:
  params: [data]
  steps:
    - check_required_fields:
        assign:
          - valid: \${len(data.name) > 0 and len(data.email) > 0}
    - return_validation:
        return:
          valid: \${valid}

aggregate_data:
  params: [results]
  steps:
    - combine_results:
        assign:
          - combined: {}
    - return_combined:
        return: \${combined}
        `
      },
      logging: {
        enabled: true,
        level: "ALL"
      },
      tags: {
        environment: "production",
        service: "workflow",
        provider: "gcp"
      }
    });

    console.log(`✅ GCP Workflows: ${gcpApiWorkflow.getWorkflowArn()}`);
  }
}

// Create and synthesize the stack
const app = new App();
new WorkflowStack(app, "workflow-deployment");
app.synth();
