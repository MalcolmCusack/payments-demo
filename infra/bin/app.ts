#!/usr/bin/env node
import 'source-map-support/register';
import * as cdk from 'aws-cdk-lib';
import { PaymentsServiceStack } from '../lib/payments-service';

// initialize the cdk app
const app = new cdk.App();

// create the payments service stack
new PaymentsServiceStack(app, 'PaymentsServiceStack', {
  env: {
    account: process.env.CDK_DEFAULT_ACCOUNT,
    region: process.env.CDK_DEFAULT_REGION,
  },
});
