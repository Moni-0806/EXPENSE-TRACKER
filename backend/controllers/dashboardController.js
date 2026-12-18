// Dashboard Controller for MongoDB using Mongoose
const Income = require("../models/Income");
const Expense = require("../models/Expense");
const { Types } = require("mongoose");

// Get dashboard data
exports.getDashboardData = async (req, res) => {
  try {
    const userId = req.user.id;
    const userObjectId = new Types.ObjectId(String(userId));

    // Fetch total income using MongoDB aggregation
    const totalIncomeResult = await Income.aggregate([
      { $match: { userId: userObjectId } },
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]);
    const totalIncome = totalIncomeResult[0]?.total || 0;

    // Fetch total expense using MongoDB aggregation
    const totalExpenseResult = await Expense.aggregate([
      { $match: { userId: userObjectId } },
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]);
    const totalExpense = totalExpenseResult[0]?.total || 0;

    // Get income transactions in the last 60 days
    const sixtyDaysAgo = new Date(Date.now() - 60 * 24 * 60 * 60 * 1000);
    const last60DaysIncomeTransactions = await Income.find({
      userId,
      date: { $gte: sixtyDaysAgo },
    }).sort({ date: -1 });

    // Calculate total income for last 60 days
    const incomeLast60Days = last60DaysIncomeTransactions.reduce(
      (sum, transaction) => sum + transaction.amount,
      0
    );

    // Get expense transactions in the last 30 days
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const last30DaysExpenseTransaction = await Expense.find({
      userId,
      date: { $gte: thirtyDaysAgo },
    }).sort({ date: -1 });

    // Calculate total expense for last 30 days
    const expensesLast30Days = last30DaysExpenseTransaction.reduce(
      (sum, transaction) => sum + transaction.amount,
      0
    );

    // Fetch last 5 income transactions
    const lastIncomeTransactions = await Income.find({ userId })
      .sort({ date: -1 })
      .limit(5);

    // Fetch last 5 expense transactions
    const lastExpenseTransactions = await Expense.find({ userId })
      .sort({ date: -1 })
      .limit(5);

    // Combine and sort recent transactions
    const lastTransaction = [
      ...lastIncomeTransactions.map((txn) => ({
        ...txn.toObject(),
        type: "income",
      })),
      ...lastExpenseTransactions.map((txn) => ({
        ...txn.toObject(),
        type: "expense",
      })),
    ].sort((a, b) => new Date(b.date) - new Date(a.date));

    // Final response
    res.json({
      totalBalance: totalIncome - totalExpense,
      totalIncome: totalIncome,
      totalExpense: totalExpense,
      last30DaysExpenses: {
        total: expensesLast30Days,
        transaction: last30DaysExpenseTransaction,
      },
      last60DaysIncome: {
        total: incomeLast60Days,
        transaction: last60DaysIncomeTransactions,
      },
      recentTransaction: lastTransaction,
    });
  } catch (error) {
    console.error("Dashboard Error:", error);
    res.status(500).json({ message: "Server Error", error: error.message });
  }
};
