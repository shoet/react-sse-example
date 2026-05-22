import { aws_iam, aws_lambda, aws_lambda_nodejs, aws_logs } from "aws-cdk-lib";
import * as cdk from "aws-cdk-lib/core";
import { Construct } from "constructs";

export class BackendStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    const stack = cdk.Stack.of(this);
    const cdkRoot = process.cwd();

    const logGroup = new aws_logs.LogGroup(this, "ApiLambdaLogGroup", {
      logGroupName: `/aws/lambda/${stack.stackName}-ApiLambda`,
      retention: aws_logs.RetentionDays.ONE_DAY,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
    });

    const apiLambda = new aws_lambda_nodejs.NodejsFunction(this, "ApiLambda", {
      entry: `${cdkRoot}/../backend/src/index.ts`,
      handler: "handler",
      runtime: aws_lambda.Runtime.NODEJS_24_X,
      depsLockFilePath: `${cdkRoot}/../backend/package-lock.json`,
      bundling: {
        forceDockerBundling: false,
      },
      logGroup: logGroup,
      role: new aws_iam.Role(this, "ApiLambdaRole", {
        assumedBy: new aws_iam.ServicePrincipal("lambda.amazonaws.com"),
        managedPolicies: [
          aws_iam.ManagedPolicy.fromAwsManagedPolicyName(
            "service-role/AWSLambdaBasicExecutionRole",
          ),
        ],
      }),
      timeout: cdk.Duration.minutes(15),
    });

    const functionUrls = new aws_lambda.FunctionUrl(this, "ApiLambdaUrl", {
      function: apiLambda,
      // authType: aws_lambda.FunctionUrlAuthType.AWS_IAM,
      authType: aws_lambda.FunctionUrlAuthType.NONE,
      // cors: {},
      invokeMode: aws_lambda.InvokeMode.RESPONSE_STREAM,
    });

    new cdk.CfnOutput(this, "LambdaFunctionUrls", {
      value: functionUrls.url,
      description: "The URL of the Lambda function",
    });

    new cdk.CfnOutput(this, "LogGroupName", {
      value: logGroup.logGroupName,
      description: "The name of the log group for the Lambda function",
    });
  }
}
