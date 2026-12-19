const { incomeService } = require("../services/transactionService");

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

exports.addIncome = handle((req) => incomeService.add(req.user.userId, req.body));
exports.getAllIncome = handle((req) => incomeService.getAll(req.user.userId));
exports.deleteIncome = handle((req) =>
  incomeService.remove(req.user.userId, req.params.id)
);
exports.downloadIncomeExcel = handle((req) =>
  incomeService.downloadExcel(req.user.userId)
);
