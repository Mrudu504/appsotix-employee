'use strict';

const { getTestApp, cleanupDb, teardown } = require('./helpers/testApp');

describe('Auth Endpoints', () => {
  let app;

  beforeAll(async () => {
    app = await getTestApp();
  });

  beforeEach(async () => {
    await cleanupDb();
  });

  afterAll(async () => {
    await teardown();
  });

  // ── POST /api/v1/register ──────────────────────────────────────────────────
  describe('POST /api/v1/register', () => {
    const validUser = {
      name: 'Test User',
      email: 'test@example.com',
      password: 'password123',
    };

    it('should register a new user and return a JWT token', async () => {
      const res = await app.inject({
        method: 'POST',
        url: '/api/v1/register',
        payload: validUser,
      });

      expect(res.statusCode).toBe(201);
      const body = JSON.parse(res.body);
      expect(body).toHaveProperty('token');
      expect(body.user).toMatchObject({
        name: validUser.name,
        email: validUser.email.toLowerCase(),
      });
      expect(body.user).not.toHaveProperty('password');
    });

    it('should return 409 if email is already registered', async () => {
      await app.inject({ method: 'POST', url: '/api/v1/register', payload: validUser });

      const res = await app.inject({
        method: 'POST',
        url: '/api/v1/register',
        payload: validUser,
      });

      expect(res.statusCode).toBe(409);
    });

    it('should return 400 for invalid email format', async () => {
      const res = await app.inject({
        method: 'POST',
        url: '/api/v1/register',
        payload: { ...validUser, email: 'not-an-email' },
      });

      expect(res.statusCode).toBe(400);
    });

    it('should return 400 when required fields are missing', async () => {
      const res = await app.inject({
        method: 'POST',
        url: '/api/v1/register',
        payload: { email: 'test@example.com' },
      });

      expect(res.statusCode).toBe(400);
    });
  });

  // ── POST /api/v1/login ────────────────────────────────────────────────────
  describe('POST /api/v1/login', () => {
    const credentials = { email: 'login@example.com', password: 'secret123' };

    beforeEach(async () => {
      await app.inject({
        method: 'POST',
        url: '/api/v1/register',
        payload: { name: 'Login User', ...credentials },
      });
    });

    it('should return a JWT token on valid credentials', async () => {
      const res = await app.inject({
        method: 'POST',
        url: '/api/v1/login',
        payload: credentials,
      });

      expect(res.statusCode).toBe(200);
      const body = JSON.parse(res.body);
      expect(body).toHaveProperty('token');
      expect(body.user.email).toBe(credentials.email.toLowerCase());
    });

    it('should return 401 for wrong password', async () => {
      const res = await app.inject({
        method: 'POST',
        url: '/api/v1/login',
        payload: { ...credentials, password: 'wrongpassword' },
      });

      expect(res.statusCode).toBe(401);
    });

    it('should return 401 for non-existent email', async () => {
      const res = await app.inject({
        method: 'POST',
        url: '/api/v1/login',
        payload: { email: 'nobody@example.com', password: 'test123' },
      });

      expect(res.statusCode).toBe(401);
    });
  });
});
