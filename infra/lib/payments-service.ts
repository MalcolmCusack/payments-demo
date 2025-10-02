import * as cdk from 'aws-cdk-lib';
import * as s3 from 'aws-cdk-lib/aws-s3';
import * as s3deploy from 'aws-cdk-lib/aws-s3-deployment';
import * as cloudfront from 'aws-cdk-lib/aws-cloudfront';
import * as origins from 'aws-cdk-lib/aws-cloudfront-origins';
import * as apigateway from 'aws-cdk-lib/aws-apigateway';
import * as ec2 from 'aws-cdk-lib/aws-ec2';
import * as iam from 'aws-cdk-lib/aws-iam';
import * as path from 'path';
import { Construct } from 'constructs';

// create the payments service stack
export class PaymentsServiceStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    // S3 bucket for frontend hosting
    const frontendBucket = new s3.Bucket(this, 'PaymentsFrontendBucket', {
      bucketName: `payments-demo-frontend-${this.account}-${this.region}`,
      websiteIndexDocument: 'index.html',
      websiteErrorDocument: 'index.html', // SPA routing
      publicReadAccess: true,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
    });

    // CloudFront distribution for frontend
    const distribution = new cloudfront.Distribution(this, 'PaymentsDistribution', {
      defaultBehavior: {
        origin: new origins.S3Origin(frontendBucket),
        viewerProtocolPolicy: cloudfront.ViewerProtocolPolicy.REDIRECT_TO_HTTPS,
      },
      defaultRootObject: 'index.html',
    });

    // VPC for EC2 instance
    const vpc = new ec2.Vpc(this, 'PaymentsVpc', {
      maxAzs: 2,
      natGateways: 0, // Use public subnets only for cost savings
    });

    // Security group for EC2 instance
    const securityGroup = new ec2.SecurityGroup(this, 'PaymentsApiSecurityGroup', {
      vpc,
      description: 'Security group for payments API EC2 instance',
      allowAllOutbound: true,
    });

    // Allow HTTP traffic from anywhere (for API Gateway)
    securityGroup.addIngressRule(
      ec2.Peer.anyIpv4(),
      ec2.Port.tcp(8020),
      'Allow HTTP traffic on port 8020'
    );

    // Allow SSH access for debugging
    securityGroup.addIngressRule(
      ec2.Peer.anyIpv4(),
      ec2.Port.tcp(22),
      'Allow SSH access'
    );

    // IAM role for EC2 instance
    const ec2Role = new iam.Role(this, 'PaymentsApiRole', {
      assumedBy: new iam.ServicePrincipal('ec2.amazonaws.com'),
      managedPolicies: [
        iam.ManagedPolicy.fromAwsManagedPolicyName('AmazonSSMManagedInstanceCore'),
      ],
    });

    // EC2 instance for API. 
    // Could use a Lambda function instead and configure the go server to listen on the lambda endpoint.
    const apiInstance = new ec2.Instance(this, 'PaymentsApiInstance', {
      vpc,
      instanceType: ec2.InstanceType.of(ec2.InstanceClass.T3, ec2.InstanceSize.MICRO),
      machineImage: ec2.MachineImage.latestAmazonLinux2(),
      securityGroup,
      role: ec2Role,
      vpcSubnets: {
        subnetType: ec2.SubnetType.PUBLIC,
      },
      userData: ec2.UserData.forLinux(),
    });

    // Add user data script to install and run the Go backend
    apiInstance.addUserData(
      // Update system
      'yum update -y',
      
      // Install Go
      'yum install -y golang',
      
      // Create app directory
      'mkdir -p /opt/payments-api',
      
      // Copy backend code (you'll need to upload this separately or use a different method)
      'echo "Backend code needs to be uploaded to /opt/payments-api"',
      
      // Install and run the application
      'cd /opt/payments-api',
      'go mod tidy',
      'go build -o payments-api main.go',
      
      // Create systemd service
      'cat > /etc/systemd/system/payments-api.service << EOF',
      '[Unit]',
      'Description=Payments API Service',
      'After=network.target',
      '',
      '[Service]',
      'Type=simple',
      'User=ec2-user',
      'WorkingDirectory=/opt/payments-api',
      'ExecStart=/opt/payments-api/payments-api',
      'Restart=always',
      'RestartSec=5',
      '',
      '[Install]',
      'WantedBy=multi-user.target',
      'EOF',
      
      // Enable and start the service
      'systemctl daemon-reload',
      'systemctl enable payments-api',
      'systemctl start payments-api'
    );

    // API Gateway
    const api = new apigateway.RestApi(this, 'PaymentsApi', {
      restApiName: 'Payments Demo API',
      description: 'API for Payments Demo',
      defaultCorsPreflightOptions: {
        allowOrigins: apigateway.Cors.ALL_ORIGINS,
        allowMethods: apigateway.Cors.ALL_METHODS,
        allowHeaders: ['Content-Type', 'Authorization'],
      },
    });

    // API Gateway HTTP integration with EC2
    const apiIntegration = new apigateway.HttpIntegration(
      `http://${apiInstance.instancePublicIp}:8020/api`,
      {
        httpMethod: 'ANY',
        options: {
          requestParameters: {
            'integration.request.header.X-Forwarded-For': 'context.identity.sourceIp',
          },
        },
      }
    );

    // API routes
    api.root.addResource('health').addMethod('GET', apiIntegration);
    api.root.addResource('payments').addMethod('GET', apiIntegration);

    // Deploy frontend to S3
    new s3deploy.BucketDeployment(this, 'DeployFrontend', {
      sources: [s3deploy.Source.asset(path.join(__dirname, '../frontend/dist'))],
      destinationBucket: frontendBucket,
      distribution,
      distributionPaths: ['/*'],
    });

    // Outputs
    new cdk.CfnOutput(this, 'FrontendUrl', {
      value: `https://${distribution.distributionDomainName}`,
      description: 'Frontend URL',
    });

    new cdk.CfnOutput(this, 'ApiUrl', {
      value: api.url,
      description: 'API Gateway URL',
    });

    new cdk.CfnOutput(this, 'Ec2InstanceId', {
      value: apiInstance.instanceId,
      description: 'EC2 Instance ID',
    });

    new cdk.CfnOutput(this, 'Ec2PublicIp', {
      value: apiInstance.instancePublicIp,
      description: 'EC2 Instance Public IP',
    });

    new cdk.CfnOutput(this, 'Ec2PublicDnsName', {
      value: apiInstance.instancePublicDnsName,
      description: 'EC2 Instance Public DNS Name',
    });
  }
}
