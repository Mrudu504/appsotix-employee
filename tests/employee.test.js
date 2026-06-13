'use strict';

const { getTestApp, cleanupDb, teardown } = require('./helpers/testApp');

describe('Employee Endpoints', () => {
  let app;
  let authToken;

  const validEmployee = {
    name: 'Jane Smith',
    email: 'jane.smith@company.com',
    department: 'Engineering',
    salary: 75000,
  };

  beforeAll(async () => {
    app = await getTestApp();
    await cleanupDb();

    // Register + login to get a token for all protected routes
    const loginRes = await app.inject({
      method: 'POST',
      url: '/api/v1/register',
      payload: { name: 'Admin', email: 'admin@test.com', password: 'adminpass123' },
    });
    authToken = JSON.parse(loginRes.body).token;
  });

  beforeEach(async () => {
    await app.inject({ method: 'DELETE', url: '/api/v1/employees/999999', headers: authHeader() }).catch(() => {});
    // Clear only employees between tests
    const { query } = require('../src/db/pool');
    await query('DELETE FROM employees');
  });

  afterAll(async () => {
    await teardown();
  });

  function authHeader() {
    return { Authorization: `Bearer ${authToken}` };
  }

  // ── POST /api/v1/employees ────────────────────────────────────────────────
  describe('POST /api/v1/employees', () => {
    it('should create an employee', async () => {
      const res = await app.inject({
        method: 'POST',
        url: '/api/v1/employees',
        headers: authHeader(),
        payload: validEmployee,
      });

      expect(res.statusCode).toBe(201);
      const body = JSON.parse(res.body);
      expect(body).toMatchObject({
        name: validEmployee.name,
        email: validEmployee.email.toLowerCase(),
        department: validEmployee.department,
      });
      expect(body.id).toBeDefined();
    });

    it('should return 400 when salary is 0', async () => {
      const res = await app.inject({
        method: 'POST',
        url: '/api/v1/employees',
        headers: authHeader(),
        payload: { ...validEmployee, salary: 0 },
      });

      expect(res.statusCode).toBe(400);
    });

    it('should return 400 for invalid email', async () => {
      const res = await app.inject({
        method: 'POST',
        url: '/api/v1/employees',
        headers: authHeader(),
        payload: { ...validEmployee, email: 'bad-email' },
      });

      expect(res.statusCode).toBe(400);
    });

    it('should return 400 when required fields are missing', async () => {
      const res = await app.inject({
        method: 'POST',
        url: '/api/v1/employees',
        headers: authHeader(),
        payload: { name: 'Only Name' },
      });

      expect(res.statusCode).toBe(400);
    });

    it('should return 409 for duplicate email', async () => {
      await app.inject({ method: 'POST', url: '/api/v1/employees', headers: authHeader(), payload: validEmployee });

      const res = await app.inject({
        method: 'POST',
        url: '/api/v1/employees',
        headers: authHeader(),
        payload: validEmployee,
      });

      expect(res.statusCode).toBe(409);
    });

    it('should return 401 without a token', async () => {
      const res = await app.inject({
        method: 'POST',
        url: '/api/v1/employees',
        payload: validEmployee,
      });

      expect(res.statusCode).toBe(401);
    });
  });

  // ── GET /api/v1/employees ─────────────────────────────────────────────────
  describe('GET /api/v1/employees', () => {
    beforeEach(async () => {
      // Seed two employees
      await app.inject({ method: 'POST', url: '/api/v1/employees', headers: authHeader(), payload: validEmployee });
      await app.inject({
        method: 'POST',
        url: '/api/v1/employees',
        headers: authHeader(),
        payload: { name: 'Bob Builder', email: 'bob@company.com', department: 'Operations', salary: 55000 },
      });
    });

    it('should return paginated employees', async () => {
      const res = await app.inject({
        method: 'GET',
        url: '/api/v1/employees?page=1&limit=10',
        headers: authHeader(),
      });

      expect(res.statusCode).toBe(200);
      const body = JSON.parse(res.body);
      expect(body.data).toHaveLength(2);
      expect(body.meta).toMatchObject({ total: 2, page: 1, limit: 10 });
    });

    it('should filter employees by name search', async () => {
      const res = await app.inject({
        method: 'GET',
        url: '/api/v1/employees?search=Jane',
        headers: authHeader(),
      });

      expect(res.statusCode).toBe(200);
      const body = JSON.parse(res.body);
      expect(body.data).toHaveLength(1);
      expect(body.data[0].name).toBe('Jane Smith');
    });

    it('should respect pagination limits', async () => {
      const res = await app.inject({
        method: 'GET',
        url: '/api/v1/employees?page=1&limit=1',
        headers: authHeader(),
      });

      expect(res.statusCode).toBe(200);
      const body = JSON.parse(res.body);
      expect(body.data).toHaveLength(1);
      expect(body.meta.totalPages).toBe(2);
      expect(body.meta.hasNextPage).toBe(true);
    });
  });

  // ── GET /api/v1/employees/:id ─────────────────────────────────────────────
  describe('GET /api/v1/employees/:id', () => {
    it('should return a single employee', async () => {
      const createRes = await app.inject({
        method: 'POST',
        url: '/api/v1/employees',
        headers: authHeader(),
        payload: validEmployee,
      });
      const { id } = JSON.parse(createRes.body);

      const res = await app.inject({
        method: 'GET',
        url: `/api/v1/employees/${id}`,
        headers: authHeader(),
      });

      expect(res.statusCode).toBe(200);
      expect(JSON.parse(res.body).id).toBe(id);
    });

    it('should return 404 for non-existent employee', async () => {
      const res = await app.inject({
        method: 'GET',
        url: '/api/v1/employees/999999',
        headers: authHeader(),
      });

      expect(res.statusCode).toBe(404);
    });
  });

  // ── PUT /api/v1/employees/:id ─────────────────────────────────────────────
  describe('PUT /api/v1/employees/:id', () => {
    it('should update an employee', async () => {
      const createRes = await app.inject({
        method: 'POST',
        url: '/api/v1/employees',
        headers: authHeader(),
        payload: validEmployee,
      });
      const { id } = JSON.parse(createRes.body);

      const res = await app.inject({
        method: 'PUT',
        url: `/api/v1/employees/${id}`,
        headers: authHeader(),
        payload: { salary: 90000, department: 'Management' },
      });

      expect(res.statusCode).toBe(200);
      const body = JSON.parse(res.body);
      expect(body.salary).toBe(90000);
      expect(body.department).toBe('Management');
    });

    it('should return 404 for non-existent employee', async () => {
      const res = await app.inject({
        method: 'PUT',
        url: '/api/v1/employees/999999',
        headers: authHeader(),
        payload: { salary: 60000 },
      });

      expect(res.statusCode).toBe(404);
    });
  });

  // ── DELETE /api/v1/employees/:id ──────────────────────────────────────────
  describe('DELETE /api/v1/employees/:id', () => {
    it('should delete an employee', async () => {
      const createRes = await app.inject({
        method: 'POST',
        url: '/api/v1/employees',
        headers: authHeader(),
        payload: validEmployee,
      });
      const { id } = JSON.parse(createRes.body);

      const res = await app.inject({
        method: 'DELETE',
        url: `/api/v1/employees/${id}`,
        headers: authHeader(),
      });

      expect(res.statusCode).toBe(200);

      // Verify it's actually gone
      const getRes = await app.inject({
        method: 'GET',
        url: `/api/v1/employees/${id}`,
        headers: authHeader(),
      });
      expect(getRes.statusCode).toBe(404);
    });

    it('should return 404 when deleting a non-existent employee', async () => {
      const res = await app.inject({
        method: 'DELETE',
        url: '/api/v1/employees/999999',
        headers: authHeader(),
      });

      expect(res.statusCode).toBe(404);
    });
  });
});
