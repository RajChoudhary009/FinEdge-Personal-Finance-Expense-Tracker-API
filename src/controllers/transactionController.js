const transactionService = require('../services/transactionService');

// POST /transactions - add a transaction
exports.createTransaction = async (req, res, next) => {
  try {
    const transaction = await transactionService.create(req.body);
    res.status(201).json({ transaction });
  } catch (error) {
    next(error);
  }
};

// GET /transactions - get all transactions
exports.getTransactions = async (req, res, next) => {
  try {
    const transactions = await transactionService.getAll(req.query);
    res.json({ count: transactions.length, transactions });
  } catch (error) {
    next(error);
  }
};

// GET /transactions/:id - get one transaction
exports.getTransactionById = async (req, res, next) => {
  try {
    const transaction = await transactionService.getById(req.params.id);
    res.json({ transaction });
  } catch (error) {
    next(error);
  }
};

// PATCH /transactions/:id - update a transaction
exports.updateTransaction = async (req, res, next) => {
  try {
    const transaction = await transactionService.update(req.params.id, req.body);
    res.json({ transaction });
  } catch (error) {
    next(error);
  }
};

// DELETE /transactions/:id - delete a transaction
exports.deleteTransaction = async (req, res, next) => {
  try {
    await transactionService.remove(req.params.id);
    res.status(204).end();
  } catch (error) {
    next(error);
  }
};

// GET /summary - income, expense, balance, trends and tips
exports.getSummary = async (req, res, next) => {
  try {
    const summary = await transactionService.getSummary(req.query);
    res.json(summary);
  } catch (error) {
    next(error);
  }
};
