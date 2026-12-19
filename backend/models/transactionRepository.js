const crypto = require("crypto");
const {
  PutCommand,
  QueryCommand,
  DeleteCommand,
} = require("@aws-sdk/lib-dynamodb");
const { docClient } = require("../config/aws");

/**
 * Normalizes a DynamoDB transaction item so frontend components
 * continue to receive `_id` alongside the native DynamoDB sort key.
 */
const formatTransaction = (item, idField) => {
  if (!item) return null;
  return {
    ...item,
    _id: item[idField],
  };
};

/**
 * Creates a DynamoDB repository for user-scoped transaction tables
 * (Incomes / Expenses) indexed by `UserDateIndex` (PK: userId, SK: date).
 */
const createTransactionModel = ({ tableName, idField }) => ({
  async create({ userId, icon = "", amount, date, ...rest }) {
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    const item = {
      userId,
      [idField]: id,
      ...rest,
      icon,
      amount: Number(amount),
      date: new Date(date).toISOString(),
      createdAt: now,
      updatedAt: now,
    };

    await docClient.send(
      new PutCommand({
        TableName: tableName,
        Item: item,
      })
    );

    return formatTransaction(item, idField);
  },

  async findAllByUser(userId, { limit } = {}) {
    const params = {
      TableName: tableName,
      IndexName: "UserDateIndex",
      KeyConditionExpression: "userId = :uid",
      ExpressionAttributeValues: { ":uid": userId },
      ScanIndexForward: false,
    };
    if (limit) params.Limit = limit;

    const result = await docClient.send(new QueryCommand(params));
    return (result.Items || []).map((item) => formatTransaction(item, idField));
  },

  async findByUserSince(userId, sinceDateIso) {
    const result = await docClient.send(
      new QueryCommand({
        TableName: tableName,
        IndexName: "UserDateIndex",
        KeyConditionExpression: "userId = :uid AND #d >= :since",
        ExpressionAttributeNames: { "#d": "date" },
        ExpressionAttributeValues: {
          ":uid": userId,
          ":since": sinceDateIso,
        },
        ScanIndexForward: false,
      })
    );

    return (result.Items || []).map((item) => formatTransaction(item, idField));
  },

  async deleteByUserAndId(userId, id) {
    const result = await docClient.send(
      new DeleteCommand({
        TableName: tableName,
        Key: {
          userId,
          [idField]: id,
        },
        ReturnValues: "ALL_OLD",
      })
    );

    return Boolean(result.Attributes);
  },
});

module.exports = { createTransactionModel };
