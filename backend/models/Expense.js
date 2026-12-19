const { TABLES } = require("../config/aws");
const { createTransactionModel } = require("./transactionRepository");

const Expense = createTransactionModel({
  tableName: TABLES.EXPENSES,
  idField: "expenseId",
});

module.exports = Expense;
