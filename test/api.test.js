const fs = require('fs');
const os = require('os');
const path = require('path');

// Tests use a temporary folder, so your real data files are not touched
const tempFolder = fs.mkdtempSync(path.join(os.tmpdir(), 'finedge-'));
process.env.DATA_DIR = tempFolder;

const request = require('supertest');
const app = require('../src/app');

afterAll(() => {
  fs.rmSync(tempFolder, { recursive: true, force: true });
});

describe('Health', () => {
  test('GET /health should return ok', async () => {
    const res = await request(app).get('/health');
    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe('ok');
  });
});

describe('Users', () => {
  const user = { name: 'Raj', email: 'raj@example.com', password: 'secret123' };

  test('POST /users should register a user', async () => {
    const res = await request(app).post('/users').send(user);
    expect(res.statusCode).toBe(201);
    expect(res.body.user.email).toBe('raj@example.com');
    expect(res.body.user.password).toBeUndefined(); // password is never returned
  });

  test('POST /users should not allow the same email twice', async () => {
    const res = await request(app).post('/users').send(user);
    expect(res.statusCode).toBe(409);
  });

  test('POST /users should reject bad data', async () => {
    const res = await request(app).post('/users').send({ name: 'Raj', email: 'bad', password: '123' });
    expect(res.statusCode).toBe(400);
  });
});

describe('Transactions', () => {
  let incomeId;
  let expenseId;

  test('POST /transactions should add an income', async () => {
    const res = await request(app)
      .post('/transactions')
      .send({ type: 'income', category: 'salary', amount: 1000, date: '2026-11-01' });
    expect(res.statusCode).toBe(201);
    expect(res.body.transaction.id).toBeDefined();
    incomeId = res.body.transaction.id;
  });

  test('POST /transactions should add an expense', async () => {
    const res = await request(app)
      .post('/transactions')
      .send({ type: 'expense', category: 'food', amount: 250, date: '2026-11-05' });
    expect(res.statusCode).toBe(201);
    expenseId = res.body.transaction.id;
  });

  test('POST /transactions should reject bad data', async () => {
    const res = await request(app).post('/transactions').send({ type: 'gift', category: '', amount: -5 });
    expect(res.statusCode).toBe(400);
    expect(res.body.error.details.length).toBeGreaterThanOrEqual(3);
  });

  test('GET /transactions should return all transactions', async () => {
    const res = await request(app).get('/transactions');
    expect(res.statusCode).toBe(200);
    expect(res.body.count).toBe(2);
  });

  test('GET /transactions?category=food should filter by category', async () => {
    const res = await request(app).get('/transactions?category=food');
    expect(res.body.count).toBe(1);
  });

  test('GET /transactions/:id should return one transaction', async () => {
    const res = await request(app).get(`/transactions/${incomeId}`);
    expect(res.statusCode).toBe(200);
    expect(res.body.transaction.category).toBe('salary');
  });

  test('GET /transactions/:id should return 404 if not found', async () => {
    const res = await request(app).get('/transactions/does-not-exist');
    expect(res.statusCode).toBe(404);
  });

  describe('Summary', () => {
    test('GET /summary should return totals and tips', async () => {
      const res = await request(app).get('/summary');
      expect(res.statusCode).toBe(200);
      expect(res.body.totalIncome).toBe(1000);
      expect(res.body.totalExpense).toBe(250);
      expect(res.body.balance).toBe(750);
      expect(res.body.cached).toBe(false);
      expect(res.body.tips.length).toBeGreaterThan(0);
    });

    test('GET /summary should use the cache the second time', async () => {
      const res = await request(app).get('/summary');
      expect(res.body.cached).toBe(true);
    });

    test('PATCH /transactions/:id should update and clear the cache', async () => {
      const patch = await request(app).patch(`/transactions/${expenseId}`).send({ amount: 300 });
      expect(patch.statusCode).toBe(200);
      expect(patch.body.transaction.amount).toBe(300);

      const res = await request(app).get('/summary');
      expect(res.body.balance).toBe(700);
      expect(res.body.cached).toBe(false);
    });
  });

  test('PATCH /transactions/:id should reject an empty body', async () => {
    const res = await request(app).patch(`/transactions/${expenseId}`).send({});
    expect(res.statusCode).toBe(400);
  });

  test('DELETE /transactions/:id should delete the transaction', async () => {
    const del = await request(app).delete(`/transactions/${incomeId}`);
    expect(del.statusCode).toBe(204);

    const res = await request(app).get(`/transactions/${incomeId}`);
    expect(res.statusCode).toBe(404);
  });

  test('POST /transactions should guess the category from the description', async () => {
    const res = await request(app)
      .post('/transactions')
      .send({ type: 'expense', amount: 120, description: 'Uber ride to office' });
    expect(res.statusCode).toBe(201);
    expect(res.body.transaction.category).toBe('transport');
  });
});

describe('Unknown route', () => {
  test('GET /nope should return 404', async () => {
    const res = await request(app).get('/nope');
    expect(res.statusCode).toBe(404);
  });
});
