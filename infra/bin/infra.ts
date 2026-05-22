#!/usr/bin/env node
import * as cdk from "aws-cdk-lib/core";
import { BackendStack } from "../lib/infra-stack";

const appName = "react-sse-example";
const app = new cdk.App();
new BackendStack(app, `${appName}-backend`, {});
