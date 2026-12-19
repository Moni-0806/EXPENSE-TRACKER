const { DynamoDBClient } = require("@aws-sdk/client-dynamodb");
const { DynamoDBDocumentClient } = require("@aws-sdk/lib-dynamodb");
const { S3Client } = require("@aws-sdk/client-s3");

const region = process.env.AWS_REGION || "us-east-1";

// Reuse SDK clients across warm Lambda invocations
const dynamoClient = new DynamoDBClient({ region });
const docClient = DynamoDBDocumentClient.from(dynamoClient, {
  marshallOptions: {
    removeUndefinedValues: true,
  },
});

const s3Client = new S3Client({ region });

const TABLES = {
  USERS: process.env.USERS_TABLE || "ExpenseTracker_Users",
  INCOMES: process.env.INCOMES_TABLE || "ExpenseTracker_Incomes",
  EXPENSES: process.env.EXPENSES_TABLE || "ExpenseTracker_Expenses",
};

const S3_BUCKET_NAME = process.env.S3_BUCKET_NAME || "";

module.exports = {
  docClient,
  s3Client,
  TABLES,
  S3_BUCKET_NAME,
  AWS_REGION: region,
};
