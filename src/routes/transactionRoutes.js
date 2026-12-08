const express = require('express');
const {
  createTransaction,
  getTransactions,
  getTransactionById,
  updateTransaction,
  deleteTransaction,
} = require('../controllers/transactionController');
const { validateTransaction } = require('../middleware/validator');

const router = express.Router();

router.post('/', validateTransaction(false), createTransaction);
router.get('/', getTransactions);
router.get('/:id', getTransactionById);
router.patch('/:id', validateTransaction(true), updateTransaction);
router.delete('/:id', deleteTransaction);

module.exports = router;
