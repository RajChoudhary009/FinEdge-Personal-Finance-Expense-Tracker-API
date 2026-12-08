const crypto = require('crypto');
const { readJson, writeJson } = require('../utils/fileHelper');

const FILE = 'transactions';

// Get all transactions
exports.findAll = () => readJson(FILE);

// Get one transaction by id (returns undefined if not found)
exports.findById = async (id) => {
  const transactions = await readJson(FILE);
  return transactions.find((t) => t.id === id);
};

// Save a new transaction
exports.create = async (data) => {
  const transactions = await readJson(FILE);
  const transaction = { id: crypto.randomUUID(), ...data, createdAt: new Date().toISOString() };
  transactions.push(transaction);
  await writeJson(FILE, transactions);
  return transaction;
};

// Update a transaction (returns null if not found)
exports.update = async (id, changes) => {
  const transactions = await readJson(FILE);
  const transaction = transactions.find((t) => t.id === id);
  if (!transaction) return null;

  Object.assign(transaction, changes, { updatedAt: new Date().toISOString() });
  await writeJson(FILE, transactions);
  return transaction;
};

// Delete a transaction (returns false if not found)
exports.remove = async (id) => {
  const transactions = await readJson(FILE);
  const newList = transactions.filter((t) => t.id !== id);
  if (newList.length === transactions.length) return false;

  await writeJson(FILE, newList);
  return true;
};
