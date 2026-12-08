// Helper for the summary report
const round = (n) => Math.round(n * 100) / 100;

const summarize = (transactions) => {
  let totalIncome = 0;
  let totalExpense = 0;
  const byCategory = {};
  const monthly = {};

  transactions.forEach((t) => {
    // total income and expense
    if (t.type === 'income') totalIncome += t.amount;
    else totalExpense += t.amount;

    // totals for each category
    if (!byCategory[t.category]) byCategory[t.category] = { income: 0, expense: 0 };
    byCategory[t.category][t.type] += t.amount;

    // totals for each month (like 2026-11)
    const month = new Date(t.date).toISOString().slice(0, 7);
    if (!monthly[month]) monthly[month] = { month, income: 0, expense: 0 };
    monthly[month][t.type] += t.amount;
  });

  Object.values(byCategory).forEach((c) => {
    c.income = round(c.income);
    c.expense = round(c.expense);
  });

  const monthlyTrends = Object.values(monthly)
    .sort((a, b) => a.month.localeCompare(b.month))
    .map((m) => ({
      month: m.month,
      income: round(m.income),
      expense: round(m.expense),
      balance: round(m.income - m.expense),
    }));

  return {
    totalIncome: round(totalIncome),
    totalExpense: round(totalExpense),
    balance: round(totalIncome - totalExpense),
    transactionCount: transactions.length,
    byCategory,
    monthlyTrends,
  };
};

module.exports = { summarize };
