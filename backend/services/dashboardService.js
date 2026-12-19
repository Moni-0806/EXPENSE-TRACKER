const Income = require("../models/Income");
const Expense = require("../models/Expense");

const sumAmounts = (items) =>
  items.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);

exports.getDashboardData = async (userId) => {
  const [allIncomes, allExpenses] = await Promise.all([
    Income.findAllByUser(userId),
    Expense.findAllByUser(userId),
  ]);

  const totalIncome = sumAmounts(allIncomes);
  const totalExpense = sumAmounts(allExpenses);

  const sixtyDaysAgo = Date.now() - 60 * 24 * 60 * 60 * 1000;
  const last60DaysIncomeTransactions = allIncomes.filter(
    (txn) => new Date(txn.date).getTime() >= sixtyDaysAgo
  );

  const thirtyDaysAgo = Date.now() - 30 * 24 * 60 * 60 * 1000;
  const last30DaysExpenseTransactions = allExpenses.filter(
    (txn) => new Date(txn.date).getTime() >= thirtyDaysAgo
  );

  const recentTransaction = [
    ...allIncomes.slice(0, 5).map((txn) => ({ ...txn, type: "income" })),
    ...allExpenses.slice(0, 5).map((txn) => ({ ...txn, type: "expense" })),
  ].sort((a, b) => new Date(b.date) - new Date(a.date));

  return {
    statusCode: 200,
    data: {
      totalBalance: totalIncome - totalExpense,
      totalIncome,
      totalExpense,
      last30DaysExpenses: {
        total: sumAmounts(last30DaysExpenseTransactions),
        transaction: last30DaysExpenseTransactions,
      },
      last60DaysIncome: {
        total: sumAmounts(last60DaysIncomeTransactions),
        transaction: last60DaysIncomeTransactions,
      },
      recentTransaction,
    },
  };
};
