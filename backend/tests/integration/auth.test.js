// ══════════════════════════════════════════════
// ClauseIQ — tests/integration/auth.test.js
// ══════════════════════════════════════════════

import request from 'supertest';
import app     from '../../src/server.js';

const BASE = '/api/v1/auth';
let accessToken, refreshToken;

describe('Auth API', () => {

  describe('POST /auth/register', () => {
    it('creates a new account', async () => {
      const res = await request(app).post(`${BASE}/register`).send({
        name:  'Test User',
        email: `test+${Date.now()}@example.com`,
        password: 'Test1234!',
      });
      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('accessToken');
      expect(res.body.data).toHaveProperty('refreshToken');
      expect(res.body.data.user.role).toBe('user');
    });

    it('rejects weak password', async () => {
      const res = await request(app).post(`${BASE}/register`).send({
        name: 'Test', email: 'x@x.com', password: 'weak',
      });
      expect(res.status).toBe(422);
    });

    it('rejects duplicate email', async () => {
      const email = `dup+${Date.now()}@example.com`;
      await request(app).post(`${BASE}/register`).send({ name:'A', email, password:'Test1234!' });
      const res = await request(app).post(`${BASE}/register`).send({ name:'B', email, password:'Test1234!' });
      expect(res.status).toBe(409);
    });
  });

  describe('POST /auth/login', () => {
    beforeAll(async () => {
      await request(app).post(`${BASE}/register`).send({
        name: 'Login Test', email: 'login@test.com', password: 'Test1234!',
      });
    });

    it('logs in with correct credentials', async () => {
      const res = await request(app).post(`${BASE}/login`).send({
        email: 'login@test.com', password: 'Test1234!',
      });
      expect(res.status).toBe(200);
      expect(res.body.data).toHaveProperty('accessToken');
      accessToken  = res.body.data.accessToken;
      refreshToken = res.body.data.refreshToken;
    });

    it('rejects wrong password', async () => {
      const res = await request(app).post(`${BASE}/login`).send({
        email: 'login@test.com', password: 'wrongpassword',
      });
      expect(res.status).toBe(401);
    });
  });

  describe('GET /auth/me', () => {
    it('returns current user with valid token', async () => {
      const res = await request(app).get(`${BASE}/me`)
        .set('Authorization', `Bearer ${accessToken}`);
      expect(res.status).toBe(200);
      expect(res.body.data.email).toBe('login@test.com');
    });

    it('rejects request without token', async () => {
      const res = await request(app).get(`${BASE}/me`);
      expect(res.status).toBe(401);
    });
  });

  describe('POST /auth/refresh', () => {
    it('issues new token pair', async () => {
      const res = await request(app).post(`${BASE}/refresh`).send({ refreshToken });
      expect(res.status).toBe(200);
      expect(res.body.data).toHaveProperty('accessToken');
    });
  });

  describe('POST /auth/logout', () => {
    it('logs out successfully', async () => {
      const res = await request(app).post(`${BASE}/logout`).send({ refreshToken });
      expect(res.status).toBe(200);
    });
  });
});
