const { expenseService } = require("../services/transactionService");

const handle = (fn) => async (req, res) => {
  try {
    const result = await fn(req);
    return res.status(result.statusCode).json(result.data);
  } catch (error) {
    return res
      .status(error.statusCode || 500)
      .json({ message: error.message || "Server error" });
  }
};

exports.addExpense = handle((req) =>
  expenseService.add(req.user.userId, req.body)
);
exports.getAllExpense = handle((req) => expenseService.getAll(req.user.userId));
exports.deleteExpense = handle((req) =>
  expenseService.remove(req.user.userId, req.params.id)
);
exports.downloadExpenseExcel = handle((req) =>
  expenseService.downloadExcel(req.user.userId)
);
