const transactionModel = require('../models/transactionModel');
const { getCache, setCache, clearCache } = require('./cacheService');
const { summarize } = require('../utils/analytics');
const { suggestCategory, savingTips } = require('../utils/aiHelper');
const { NotFoundError, ValidationError } = require('../utils/errors');

// Check the filters in the query (?type=expense&month=2026-11)
const checkFilters = ({ type, from, to, month }) => {
  if (type && type !== 'income' && type !== 'expense') {
    throw new ValidationError('type must be "income" or "expense"');
  }
  if (month && !/^\d{4}-\d{2}$/.test(month)) throw new ValidationError('month must look like 2026-11');
  if (from && Number.isNaN(Date.parse(from))) throw new ValidationError('from is not a valid date');
  if (to && Number.isNaN(Date.parse(to))) throw new ValidationError('to is not a valid date');
};

// Get all transactions. The query can filter them.
exports.getAll = async (query = {}) => {
  checkFilters(query);
  const { type, category, from, to, month } = query;

  let list = await transactionModel.findAll();

  if (type) list = list.filter((t) => t.type === type);
  if (category) list = list.filter((t) => t.category === String(category).toLowerCase());
  if (month) list = list.filter((t) => t.date.startsWith(month));
  if (from) list = list.filter((t) => new Date(t.date) >= new Date(from));
  if (to) {
    // if only a day is given (2026-11-30), include the whole day
    const end = new Date(/^\d{4}-\d{2}-\d{2}$/.test(to) ? `${to}T23:59:59.999Z` : to);
    list = list.filter((t) => new Date(t.date) <= end);
  }

  // newest first
  return list.sort((a, b) => new Date(b.date) - new Date(a.date));
};

// Get one transaction
exports.getById = async (id) => {
  const transaction = await transactionModel.findById(id);
  if (!transaction) throw new NotFoundError('Transaction not found');
  return transaction;
};

// Add a new transaction
exports.create = async (data) => {
  // if there is no category, guess it from the description
  const category = data.category || suggestCategory(data.description);

  const transaction = await transactionModel.create({
    type: data.type,
    category: category.toLowerCase(),
    amount: data.amount,
    description: data.description || '',
    date: data.date ? new Date(data.date).toISOString() : new Date().toISOString(),
  });

  clearCache(); // old summaries are not correct anymore
  return transaction;
};

// Update a transaction
exports.update = async (id, data) => {
  const changes = { ...data };
  if (changes.category) changes.category = changes.category.toLowerCase();
  if (changes.date) changes.date = new Date(changes.date).toISOString();

  const transaction = await transactionModel.update(id, changes);
  if (!transaction) throw new NotFoundError('Transaction not found');

  clearCache();
  return transaction;
};

// Delete a transaction
exports.remove = async (id) => {
  const deleted = await transactionModel.remove(id);
  if (!deleted) throw new NotFoundError('Transaction not found');

  clearCache();
};

// Total income, expense, balance, trends and tips
exports.getSummary = async (query = {}) => {
  // the cache key is made from the filters
  const { type, category, from, to, month } = query;
  const filters = Object.fromEntries(
    Object.entries({ type, category, from, to, month }).filter(([, value]) => value)
  );
  const key = JSON.stringify(filters);

  // if we already have the result, send it
  const cached = getCache(key);
  if (cached) return { ...cached, cached: true };

  // if not, calculate it and save it in the cache
  const transactions = await exports.getAll(filters);
  const summary = summarize(transactions);
  const result = { filters, ...summary, tips: savingTips(summary) };

  setCache(key, result);
  return { ...result, cached: false };
};
