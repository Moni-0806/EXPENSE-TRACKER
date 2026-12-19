const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const { GetCommand, PutCommand, QueryCommand } = require("@aws-sdk/lib-dynamodb");
const { docClient, TABLES } = require("../config/aws");

const formatUser = (item, { excludePassword = false } = {}) => {
  if (!item) return null;
  const user = { ...item, _id: item.userId };
  if (excludePassword) {
    delete user.password;
  }
  return user;
};

const User = {
  async findByEmail(email) {
    const normalizedEmail = String(email || "").trim().toLowerCase();
    const result = await docClient.send(
      new QueryCommand({
        TableName: TABLES.USERS,
        IndexName: "EmailIndex",
        KeyConditionExpression: "email = :email",
        ExpressionAttributeValues: { ":email": normalizedEmail },
        Limit: 1,
      })
    );
    return formatUser(result.Items?.[0]);
  },

  async findById(userId, options = {}) {
    const result = await docClient.send(
      new GetCommand({
        TableName: TABLES.USERS,
        Key: { userId },
      })
    );
    return formatUser(result.Item, options);
  },

  async create({ fullName, email, password, profileImageUrl = "" }) {
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    const now = new Date().toISOString();
    const userId = crypto.randomUUID();

    const item = {
      userId,
      fullName: String(fullName).trim(),
      email: String(email).trim().toLowerCase(),
      password: hashedPassword,
      profileImageUrl: profileImageUrl || "",
      createdAt: now,
      updatedAt: now,
    };

    await docClient.send(
      new PutCommand({
        TableName: TABLES.USERS,
        Item: item,
        ConditionExpression: "attribute_not_exists(userId)",
      })
    );

    return formatUser(item, { excludePassword: true });
  },

  async matchPassword(enteredPassword, hashedPassword) {
    return bcrypt.compare(enteredPassword, hashedPassword);
  },
};

module.exports = User;
