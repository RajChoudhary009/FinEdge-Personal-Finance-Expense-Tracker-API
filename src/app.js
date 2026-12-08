require('dotenv').config();
const express = require('express');
const logger = require('./middleware/logger');
const errorHandler = require('./middleware/errorHandler');
const userRoutes = require('./routes/userRoutes');
const transactionRoutes = require('./routes/transactionRoutes');
const { getSummary } = require('./controllers/transactionController');
const { NotFoundError } = require('./utils/errors');

const app = express();

app.use(express.json());
app.use(logger);

// Check if the server is running
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok' });
});

app.use('/users', userRoutes);
app.use('/transactions', transactionRoutes);
app.get('/summary', getSummary);

// Route not found
app.use((req, res, next) => {
  next(new NotFoundError(`Route ${req.method} ${req.originalUrl} not found`));
});

app.use(errorHandler);

// Start the server only when we run "node src/app.js" (not in tests)
const PORT = process.env.PORT || 3000;
if (require.main === module) {
  app.listen(PORT, () => console.log(`FinEdge API running on port ${PORT}`));
}

module.exports = app;
