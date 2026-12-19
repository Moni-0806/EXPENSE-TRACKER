const xlsx = require("xlsx");
const Income = require("../models/Income");
const Expense = require("../models/Expense");
const { uploadExcelAndGetUrl } = require("./s3Service");

/**
 * Factory producing CRUD + S3 Excel export operations for Income and Expense.
 */
const createTransactionService = ({
  model,
  primaryField,
  excelColumnLabel,
  sheetName,
  fileName,
  entityName,
}) => ({
  async add(userId, body = {}) {
    const primaryValue = body[primaryField];
    const { icon, amount, date } = body;

    if (!primaryValue || !amount || !date) {
      return { statusCode: 400, data: { message: "All fields are required!" } };
    }

    const numericAmount = Number(amount);
    if (Number.isNaN(numericAmount) || numericAmount <= 0) {
      return { statusCode: 400, data: { message: "Invalid amount!" } };
    }

    const created = await model.create({
      userId,
      icon: icon || "",
      [primaryField]: String(primaryValue).trim(),
      amount: numericAmount,
      date,
    });

    return { statusCode: 200, data: created };
  },

  async getAll(userId) {
    const records = await model.findAllByUser(userId);
    return { statusCode: 200, data: records };
  },

  async remove(userId, id) {
    if (!id) {
      return { statusCode: 400, data: { message: `${entityName} ID is required!` } };
    }

    const deleted = await model.deleteByUserAndId(userId, id);
    if (!deleted) {
      return { statusCode: 404, data: { message: `${entityName} not found!` } };
    }

    return { statusCode: 200, data: { message: `${entityName} deleted successfully!` } };
  },

  async downloadExcel(userId) {
    const records = await model.findAllByUser(userId);

    const rows = records.map((item) => ({
      [excelColumnLabel]: item[primaryField],
      Amount: item.amount,
      Date: new Date(item.date).toLocaleDateString(),
      Icon: item.icon || "N/A",
    }));

    const wb = xlsx.utils.book_new();
    const ws = xlsx.utils.json_to_sheet(rows);
    xlsx.utils.book_append_sheet(wb, ws, sheetName);

    const buffer = xlsx.write(wb, { type: "buffer", bookType: "xlsx" });
    const { downloadUrl } = await uploadExcelAndGetUrl({
      userId,
      fileName,
      buffer,
    });

    return { statusCode: 200, data: { downloadUrl, fileName } };
  },
});

const incomeService = createTransactionService({
  model: Income,
  primaryField: "source",
  excelColumnLabel: "Source",
  sheetName: "Income",
  fileName: "income_details.xlsx",
  entityName: "Income",
});

const expenseService = createTransactionService({
  model: Expense,
  primaryField: "category",
  excelColumnLabel: "Category",
  sheetName: "Expense",
  fileName: "expense_details.xlsx",
  entityName: "Expense",
});

module.exports = { incomeService, expenseService };
