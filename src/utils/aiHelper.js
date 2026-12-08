// Simple smart helpers. They use keywords, not a real AI.
const KEYWORDS = {
  food: ['grocery', 'groceries', 'restaurant', 'lunch', 'dinner', 'breakfast', 'coffee', 'swiggy', 'zomato', 'food', 'snack'],
  transport: ['uber', 'ola', 'taxi', 'cab', 'fuel', 'petrol', 'diesel', 'bus', 'metro', 'train', 'flight'],
  shopping: ['amazon', 'flipkart', 'clothes', 'shoes', 'shopping', 'mall'],
  bills: ['electricity', 'rent', 'internet', 'wifi', 'recharge', 'bill', 'water', 'gas'],
  entertainment: ['movie', 'netflix', 'spotify', 'game', 'concert', 'party'],
  health: ['doctor', 'medicine', 'pharmacy', 'hospital', 'gym'],
  salary: ['salary', 'paycheck', 'stipend'],
};

// Guess the category from the description
const suggestCategory = (description = '') => {
  const text = String(description).toLowerCase();
  for (const category of Object.keys(KEYWORDS)) {
    if (KEYWORDS[category].some((word) => text.includes(word))) return category;
  }
  return 'other';
};

// Give saving tips based on the summary
const savingTips = (summary) => {
  if (summary.transactionCount === 0) return ['Add some transactions to get saving tips.'];

  const tips = [];

  if (summary.totalIncome > 0) {
    const rate = (summary.totalIncome - summary.totalExpense) / summary.totalIncome;
    if (rate < 0) tips.push('Your expenses are higher than your income. Check your biggest expenses first.');
    else if (rate < 0.2) tips.push(`You save ${Math.round(rate * 100)}% of your income. Try to save at least 20%.`);
    else tips.push(`Good job! You save ${Math.round(rate * 100)}% of your income.`);
  } else if (summary.totalExpense > 0) {
    tips.push('You have expenses but no income in this period.');
  }

  // find the category where you spend the most
  const top = Object.entries(summary.byCategory)
    .filter(([, value]) => value.expense > 0)
    .sort((a, b) => b[1].expense - a[1].expense)[0];
  if (top && summary.totalExpense > 0) {
    const share = Math.round((top[1].expense / summary.totalExpense) * 100);
    tips.push(`"${top[0]}" is your biggest expense (${share}% of spending). Try to set a monthly limit.`);
  }

  return tips;
};

module.exports = { suggestCategory, savingTips };
