const { TABLES } = require("../config/aws");
const { createTransactionModel } = require("./transactionRepository");

const Income = createTransactionModel({
  tableName: TABLES.INCOMES,
  idField: "incomeId",
});

module.exports = Income;
