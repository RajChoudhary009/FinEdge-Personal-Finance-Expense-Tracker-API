const { ValidationError } = require('../utils/errors');

const isText = (value) => typeof value === 'string' && value.trim() !== '';

// Checks the body for POST and PATCH /transactions.
// For PATCH (isUpdate = true) we only check the fields that were sent.
const validateTransaction = (isUpdate = false) => (req, res, next) => {
  const { type, category, amount, date, description } = req.body || {};
  const errors = [];

  if (!isUpdate || type !== undefined) {
    if (type !== 'income' && type !== 'expense') errors.push('type must be "income" or "expense"');
  }

  // On create, category can be skipped if we have a description (we guess the category)
  if (!isUpdate || category !== undefined) {
    const canGuess = category === undefined && isText(description);
    if (!isText(category) && !canGuess) errors.push('category is required (or send a description)');
  }

  if (!isUpdate || amount !== undefined) {
    if (typeof amount !== 'number' || !Number.isFinite(amount) || amount <= 0) {
      errors.push('amount must be a number greater than 0');
    }
  }

  if (date !== undefined && Number.isNaN(Date.parse(date))) errors.push('date is not valid');
  if (description !== undefined && typeof description !== 'string') errors.push('description must be text');

  // for PATCH, at least one field is needed
  const sent = [type, category, amount, date, description].filter((v) => v !== undefined);
  if (isUpdate && sent.length === 0) errors.push('send at least one field to update');

  if (errors.length > 0) return next(new ValidationError('Invalid transaction data', errors));

  // keep only the fields we allow
  const clean = { type, category, amount, date, description };
  Object.keys(clean).forEach((key) => clean[key] === undefined && delete clean[key]);
  req.body = clean;
  next();
};

module.exports = { validateTransaction };
