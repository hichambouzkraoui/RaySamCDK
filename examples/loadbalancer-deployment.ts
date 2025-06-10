/**
 * Multi-Cloud CDK Library - Load Balancer Deployment Example
 * 
 * This file demonstrates how to use the multi-cloud CDK library
 * to deploy load balancers across AWS ALB, Azure Load Balancer, and GCP Cloud Load Balancing.
 */

import { Construct } from "constructs";
import { App, TerraformStack } from "cdktf";
import { 
  // Core types
  CloudProvider,
  
  // Load balancer services
  LoadBalancer,
  LoadBalancerType,
  LoadBalancerScheme,
  IpAddressType,
  ListenerProtocol,
  ListenerActionType,
  TargetType,
  TargetGroupProtocol,
  HealthCheckProtocol,
  
  // Load balancer configurations
  LoadBalancerConfig
} from "../src";

class LoadBalancerStack extends TerraformStack {
  constructor(scope: Construct, id: string) {
    super(scope, id);

    // Deploy load balancer infrastructure across all three cloud providers
    this.deployAwsApplicationLoadBalancer();
    this.deployAzureLoadBalancer();
    this.deployGcpCloudLoadBalancer();
  }

  /**
   * Deploy load balancer infrastructure to AWS ALB
   */
  private deployAwsApplicationLoadBalancer(): void {
    console.log("=== Deploying to AWS Application Load Balancer ===");

    // 1. Create internet-facing Application Load Balancer
    const awsPublicAlb = new LoadBalancer(this, "aws-public-alb", {
      provider: CloudProvider.AWS,
      region: "us-east-1",
      name: "aws-public-alb",
      loadBalancerName: "web-app-public-alb",
      description: "Public ALB for web application",
      loadBalancerType: LoadBalancerType.APPLICATION,
      scheme: LoadBalancerScheme.INTERNET_FACING,
      ipAddressType: IpAddressType.IPV4,
      subnetIds: ["subnet-12345678", "subnet-87654321"], // Public subnets
      securityGroupIds: ["sg-web-alb"],
      crossZoneLoadBalancing: true,
      deletionProtection: true,
      idleTimeoutSeconds: 60,
      
      // Target groups
      targetGroups: [
        {
          name: "web-servers-tg",
          targetType: TargetType.INSTANCE,
          protocol: TargetGroupProtocol.HTTP,
          port: 80,
          vpcId: "vpc-12345678",
          healthCheck: {
            enabled: true,
            protocol: HealthCheckProtocol.HTTP,
            port: "traffic-port",
            path: "/health",
            intervalSeconds: 30,
            timeoutSeconds: 5,
            healthyThresholdCount: 2,
            unhealthyThresholdCount: 3,
            matcher: { httpCode: "200" }
          },
          targets: [
            { id: "i-1234567890abcdef0", port: 80 },
            { id: "i-0987654321fedcba0", port: 80 }
          ]
        },
        {
          name: "api-servers-tg",
          targetType: TargetType.INSTANCE,
          protocol: TargetGroupProtocol.HTTP,
          port: 8080,
          vpcId: "vpc-12345678",
          healthCheck: {
            enabled: true,
            protocol: HealthCheckProtocol.HTTP,
            port: "8080",
            path: "/api/health",
            intervalSeconds: 15,
            timeoutSeconds: 5,
            healthyThresholdCount: 2,
            unhealthyThresholdCount: 2,
            matcher: { httpCode: "200,202" }
          }
        }
      ],
      
      // Listeners
      listeners: [
        {
          port: 80,
          protocol: ListenerProtocol.HTTP,
          defaultActions: [
            {
              type: ListenerActionType.REDIRECT,
              redirectConfig: {
                protocol: "HTTPS",
                port: "443",
                statusCode: "HTTP_301"
              }
            }
          ]
        },
        {
          port: 443,
          protocol: ListenerProtocol.HTTPS,
          certificateArn: "arn:aws:acm:us-east-1:123456789012:certificate/12345678-1234-1234-1234-123456789012",
          sslPolicy: "ELBSecurityPolicy-TLS-1-2-2017-01",
          defaultActions: [
            {
              type: ListenerActionType.FORWARD,
              targetGroupArn: "web-servers-tg"
            }
          ],
          rules: [
            {
              priority: 100,
              conditions: [
                {
                  field: "path-pattern",
                  values: ["/api/*"],
                  pathPatternConfig: { values: ["/api/*"] }
                }
              ],
              actions: [
                {
                  type: ListenerActionType.FORWARD,
                  targetGroupArn: "api-servers-tg"
                }
              ]
            }
          ]
        }
      ],
      
      // Access logging
      accessLogging: {
        enabled: true,
        s3BucketName: "my-alb-access-logs",
        s3BucketPrefix: "web-app-alb"
      },
      
      tags: {
        Environment: "production",
        Application: "web-app",
        Provider: "aws"
      }
    });

    // 2. Create internal Network Load Balancer
    const awsInternalNlb = new LoadBalancer(this, "aws-internal-nlb", {
      provider: CloudProvider.AWS,
      region: "us-east-1",
      name: "aws-internal-nlb",
      loadBalancerName: "database-internal-nlb",
      description: "Internal NLB for database access",
      loadBalancerType: LoadBalancerType.NETWORK,
      scheme: LoadBalancerScheme.INTERNAL,
      subnetIds: ["subnet-private1", "subnet-private2"], // Private subnets
      crossZoneLoadBalancing: true,
      
      targetGroups: [
        {
          name: "database-servers-tg",
          targetType: TargetType.INSTANCE,
          protocol: TargetGroupProtocol.TCP,
          port: 5432,
          vpcId: "vpc-12345678",
          healthCheck: {
            enabled: true,
            protocol: HealthCheckProtocol.TCP,
            port: "traffic-port",
            intervalSeconds: 30,
            timeoutSeconds: 10,
            healthyThresholdCount: 3,
            unhealthyThresholdCount: 3
          }
        }
      ],
      
      listeners: [
        {
          port: 5432,
          protocol: ListenerProtocol.TCP,
          defaultActions: [
            {
              type: ListenerActionType.FORWARD,
              targetGroupArn: "database-servers-tg"
            }
          ]
        }
      ],
      
      tags: {
        Environment: "production",
        Application: "database",
        Provider: "aws"
      }
    });

    console.log(`✅ AWS Public ALB: ${awsPublicAlb.getLoadBalancerArn()}`);
    console.log(`✅ AWS Internal NLB: ${awsInternalNlb.getLoadBalancerArn()}`);
  }

  /**
   * Deploy load balancer infrastructure to Azure Load Balancer
   */
  private deployAzureLoadBalancer(): void {
    console.log("\n=== Deploying to Azure Load Balancer ===");

    // 1. Create public Azure Load Balancer
    const azurePublicLb = new LoadBalancer(this, "azure-public-lb", {
      provider: CloudProvider.AZURE,
      region: "East US",
      name: "azure-public-lb",
      loadBalancerName: "web-app-public-lb",
      description: "Public Azure Load Balancer for web application",
      loadBalancerType: LoadBalancerType.AZURE_LOAD_BALANCER,
      scheme: LoadBalancerScheme.INTERNET_FACING,
      subnetIds: ["subnet-public"], // Azure subnet
      
      targetGroups: [
        {
          name: "web-servers-backend-pool",
          targetType: TargetType.INSTANCE,
          protocol: TargetGroupProtocol.TCP,
          port: 80,
          vpcId: "vnet-webapp", // Azure VNet
          healthCheck: {
            enabled: true,
            protocol: HealthCheckProtocol.HTTP,
            port: "80",
            path: "/health",
            intervalSeconds: 15,
            timeoutSeconds: 5,
            healthyThresholdCount: 2,
            unhealthyThresholdCount: 2
          },
          targets: [
            { id: "vm-web-1", port: 80 },
            { id: "vm-web-2", port: 80 }
          ]
        }
      ],
      
      listeners: [
        {
          port: 80,
          protocol: ListenerProtocol.TCP,
          defaultActions: [
            {
              type: ListenerActionType.FORWARD,
              targetGroupArn: "web-servers-backend-pool"
            }
          ]
        },
        {
          port: 443,
          protocol: ListenerProtocol.TCP,
          defaultActions: [
            {
              type: ListenerActionType.FORWARD,
              targetGroupArn: "web-servers-backend-pool"
            }
          ]
        }
      ],
      
      // Connection draining
      connectionDraining: {
        enabled: true,
        timeoutSeconds: 300
      },
      
      // Access logging
      accessLogging: {
        enabled: true,
        logGroupName: "azure-lb-logs"
      },
      
      tags: {
        environment: "production",
        application: "web-app",
        provider: "azure"
      }
    });

    // 2. Create Azure Application Gateway
    const azureAppGateway = new LoadBalancer(this, "azure-app-gateway", {
      provider: CloudProvider.AZURE,
      region: "East US",
      name: "azure-app-gateway",
      loadBalancerName: "web-app-gateway",
      description: "Azure Application Gateway with WAF",
      loadBalancerType: LoadBalancerType.AZURE_APPLICATION_GATEWAY,
      scheme: LoadBalancerScheme.INTERNET_FACING,
      subnetIds: ["subnet-gateway"], // Dedicated gateway subnet
      
      targetGroups: [
        {
          name: "web-backend-pool",
          targetType: TargetType.INSTANCE,
          protocol: TargetGroupProtocol.HTTP,
          port: 80,
          vpcId: "vnet-webapp",
          healthCheck: {
            enabled: true,
            protocol: HealthCheckProtocol.HTTP,
            port: "80",
            path: "/health",
            intervalSeconds: 30,
            timeoutSeconds: 30,
            healthyThresholdCount: 2,
            unhealthyThresholdCount: 3
          }
        }
      ],
      
      listeners: [
        {
          port: 80,
          protocol: ListenerProtocol.HTTP,
          defaultActions: [
            {
              type: ListenerActionType.REDIRECT,
              redirectConfig: {
                protocol: "HTTPS",
                port: "443",
                statusCode: "HTTP_301"
              }
            }
          ]
        },
        {
          port: 443,
          protocol: ListenerProtocol.HTTPS,
          certificateArn: "certificate-webapp-ssl",
          defaultActions: [
            {
              type: ListenerActionType.FORWARD,
              targetGroupArn: "web-backend-pool"
            }
          ]
        }
      ],
      
      tags: {
        environment: "production",
        application: "web-app",
        provider: "azure"
      }
    });

    console.log(`✅ Azure Public LB: ${azurePublicLb.getLoadBalancerArn()}`);
    console.log(`✅ Azure App Gateway: ${azureAppGateway.getLoadBalancerArn()}`);
  }

  /**
   * Deploy load balancer infrastructure to GCP Cloud Load Balancing
   */
  private deployGcpCloudLoadBalancer(): void {
    console.log("\n=== Deploying to GCP Cloud Load Balancing ===");

    // 1. Create global HTTP(S) Load Balancer
    const gcpGlobalLb = new LoadBalancer(this, "gcp-global-lb", {
      provider: CloudProvider.GCP,
      region: "us-central1",
      name: "gcp-global-lb",
      loadBalancerName: "web-app-global-lb",
      description: "Global HTTP(S) Load Balancer for web application",
      loadBalancerType: LoadBalancerType.GCP_HTTP_LOAD_BALANCER,
      scheme: LoadBalancerScheme.INTERNET_FACING,
      subnetIds: ["projects/my-project/regions/us-central1/subnetworks/default"],
      
      targetGroups: [
        {
          name: "web-backend-service",
          targetType: TargetType.INSTANCE,
          protocol: TargetGroupProtocol.HTTP,
          port: 80,
          vpcId: "projects/my-project/global/networks/default",
          healthCheck: {
            enabled: true,
            protocol: HealthCheckProtocol.HTTP,
            port: "80",
            path: "/health",
            intervalSeconds: 10,
            timeoutSeconds: 5,
            healthyThresholdCount: 2,
            unhealthyThresholdCount: 3
          },
          targets: [
            { 
              id: "projects/my-project/zones/us-central1-a/instanceGroups/web-ig-a",
              availabilityZone: "us-central1-a"
            },
            { 
              id: "projects/my-project/zones/us-central1-b/instanceGroups/web-ig-b",
              availabilityZone: "us-central1-b"
            }
          ]
        },
        {
          name: "api-backend-service",
          targetType: TargetType.INSTANCE,
          protocol: TargetGroupProtocol.HTTP,
          port: 8080,
          vpcId: "projects/my-project/global/networks/default",
          healthCheck: {
            enabled: true,
            protocol: HealthCheckProtocol.HTTP,
            port: "8080",
            path: "/api/health",
            intervalSeconds: 10,
            timeoutSeconds: 5,
            healthyThresholdCount: 2,
            unhealthyThresholdCount: 3
          }
        }
      ],
      
      listeners: [
        {
          port: 80,
          protocol: ListenerProtocol.HTTP,
          defaultActions: [
            {
              type: ListenerActionType.REDIRECT,
              redirectConfig: {
                protocol: "HTTPS",
                port: "443",
                statusCode: "HTTP_301"
              }
            }
          ]
        },
        {
          port: 443,
          protocol: ListenerProtocol.HTTPS,
          certificateArn: "projects/my-project/global/sslCertificates/webapp-ssl-cert",
          defaultActions: [
            {
              type: ListenerActionType.FORWARD,
              targetGroupArn: "web-backend-service"
            }
          ]
        }
      ],
      
      // URL map configuration
      urlMapConfig: {
        defaultService: "web-backend-service",
        hostRules: [
          {
            hosts: ["api.example.com"],
            pathMatcher: "api-matcher"
          }
        ],
        pathMatchers: [
          {
            name: "api-matcher",
            defaultService: "api-backend-service",
            pathRules: [
              {
                paths: ["/api/*"],
                service: "api-backend-service"
              }
            ]
          }
        ]
      },
      
      // Backend configuration
      backendConfig: {
        backendServices: [
          {
            name: "web-backend-service",
            backends: [
              {
                group: "projects/my-project/zones/us-central1-a/instanceGroups/web-ig-a",
                balancingMode: "UTILIZATION",
                maxUtilization: 0.8
              }
            ],
            protocol: "HTTP",
            timeoutSec: 30,
            enableCdn: true
          }
        ],
        healthCheck: {
          enabled: true,
          protocol: HealthCheckProtocol.HTTP,
          port: "80",
          path: "/health",
          intervalSeconds: 10,
          timeoutSeconds: 5,
          healthyThresholdCount: 2,
          unhealthyThresholdCount: 3
        }
      },
      
      tags: {
        environment: "production",
        application: "web-app",
        provider: "gcp"
      }
    });

    // 2. Create regional TCP Load Balancer
    const gcpRegionalLb = new LoadBalancer(this, "gcp-regional-lb", {
      provider: CloudProvider.GCP,
      region: "us-central1",
      name: "gcp-regional-lb",
      loadBalancerName: "database-regional-lb",
      description: "Regional TCP Load Balancer for database access",
      loadBalancerType: LoadBalancerType.GCP_NETWORK_LOAD_BALANCER,
      scheme: LoadBalancerScheme.INTERNAL,
      subnetIds: ["projects/my-project/regions/us-central1/subnetworks/database"],
      
      targetGroups: [
        {
          name: "database-backend-service",
          targetType: TargetType.INSTANCE,
          protocol: TargetGroupProtocol.TCP,
          port: 5432,
          vpcId: "projects/my-project/global/networks/default",
          healthCheck: {
            enabled: true,
            protocol: HealthCheckProtocol.TCP,
            port: "5432",
            intervalSeconds: 10,
            timeoutSeconds: 5,
            healthyThresholdCount: 2,
            unhealthyThresholdCount: 3
          }
        }
      ],
      
      listeners: [
        {
          port: 5432,
          protocol: ListenerProtocol.TCP,
          defaultActions: [
            {
              type: ListenerActionType.FORWARD,
              targetGroupArn: "database-backend-service"
            }
          ]
        }
      ],
      
      tags: {
        environment: "production",
        application: "database",
        provider: "gcp"
      }
    });

    console.log(`✅ GCP Global LB: ${gcpGlobalLb.getLoadBalancerArn()}`);
    console.log(`✅ GCP Regional LB: ${gcpRegionalLb.getLoadBalancerArn()}`);
  }
}

// Create and synthesize the stack
const app = new App();
new LoadBalancerStack(app, "loadbalancer-deployment");
app.synth();
