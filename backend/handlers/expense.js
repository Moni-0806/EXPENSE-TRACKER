const { expenseService } = require("../services/transactionService");
const { createTransactionLambdaHandler } = require("./income");

exports.handler = createTransactionLambdaHandler(
  expenseService,
  "/api/v1/expense/"
);
