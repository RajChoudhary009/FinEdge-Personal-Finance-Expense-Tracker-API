# FinEdge - Personal Finance & Expense Tracker API

A simple REST API to track income and expenses. Built with Node.js and Express.
Data is saved in JSON files using `fs/promises`.

## Features

- Register users (password is hashed)
- Add, read, update and delete transactions
- Filter transactions by type, category and date
- Summary: total income, total expense, balance, category totals, monthly trends
- Saving tips and automatic category from the description
- Custom middleware (logger, validator) and one global error handler
- Custom error classes
- Summary cache with expiry time (TTL)
- Tests with Jest and Supertest, and a Postman collection

## Project Structure

```
src/
├── app.js
├── routes/         userRoutes.js, transactionRoutes.js
├── controllers/    userController.js, transactionController.js
├── services/       userService.js, transactionService.js, cacheService.js
├── models/         userModel.js, transactionModel.js
├── middleware/     errorHandler.js, logger.js, validator.js
├── utils/          analytics.js, aiHelper.js, errors.js, fileHelper.js
└── data/           users.json, transactions.json
test/api.test.js
postman/FinEdge.postman_collection.json
```

How a request flows: **route -> controller -> service -> model -> JSON file**.

## Setup

```bash
git clone <repo-url>
cd FinEdge-Personal-Finance-Expense-Tracker-API
npm install
cp .env.example .env
npm start
```

The server runs on http://localhost:3000.

Run the tests:

```bash
npm test
```

## Environment Variables

| Variable | Default | Description |
|---|---|---|
| `PORT` | `3000` | Server port |
| `CACHE_TTL_MS` | `60000` | How long the summary is cached (milliseconds) |
| `DATA_DIR` | `src/data` | Folder where the JSON files are saved |

## Endpoints

| Method | Route | Description |
|---|---|---|
| GET | `/health` | Check if the server is running |
| POST | `/users` | Register a user |
| POST | `/transactions` | Add income or expense |
| GET | `/transactions` | Get all transactions (filters: `type`, `category`, `from`, `to`, `month`) |
| GET | `/transactions/:id` | Get one transaction |
| PATCH | `/transactions/:id` | Update a transaction |
| DELETE | `/transactions/:id` | Delete a transaction |
| GET | `/summary` | Summary, trends and tips (same filters) |

### Examples

`POST /users`

```json
{ "name": "Raj", "email": "raj@example.com", "password": "secret123" }
```

`POST /transactions`

```json
{ "type": "expense", "category": "food", "amount": 250, "date": "2026-11-05", "description": "Groceries" }
```

If you do not send a `category` but you send a `description`, the category is guessed
(for example "Uber ride to office" becomes `transport`).

`GET /summary?month=2026-11`

```json
{
  "filters": { "month": "2026-11" },
  "totalIncome": 1000,
  "totalExpense": 250,
  "balance": 750,
  "transactionCount": 2,
  "byCategory": { "salary": { "income": 1000, "expense": 0 }, "food": { "income": 0, "expense": 250 } },
  "monthlyTrends": [{ "month": "2026-11", "income": 1000, "expense": 250, "balance": 750 }],
  "tips": ["Good job! You save 75% of your income."],
  "cached": false
}
```

### Error format

```json
{ "error": { "message": "Invalid transaction data", "details": ["amount must be a number greater than 0"] } }
```

| Status | Meaning |
|---|---|
| 400 | Wrong input |
| 404 | Not found |
| 409 | Already exists (same email) |
| 500 | Server error |

## Postman

Import `postman/FinEdge.postman_collection.json` in Postman. It uses a `baseUrl` variable
(`http://localhost:3000`) and saves the transaction id for you.

## Module Ownership

| Member | Module | Files |
|---|---|---|
| 1 | User APIs | `routes/userRoutes.js`, `controllers/userController.js`, `services/userService.js`, `models/userModel.js` |
| 2 | Transaction APIs | `routes/transactionRoutes.js`, `controllers/transactionController.js`, `services/transactionService.js`, `models/transactionModel.js` |
| 3 | Middleware & Utils | `middleware/*`, `utils/errors.js`, `utils/fileHelper.js` |
| 4 | Analytics & Documentation | `utils/analytics.js`, `utils/aiHelper.js`, `services/cacheService.js`, README, Postman collection |
