import { describe, it, expect } from 'vitest';
import request from 'supertest';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

import app from '../app.js';
import { User } from '../models/User.js';
import { Application } from '../models/Application.js';
import { Interview } from '../models/Interview.js';
import { signToken } from '../utils/generateToken.js';
import {
  APPLICATION_STATUSES,
  JOB_TYPES,
  EMPLOYMENT_TYPES,
  INTERVIEW_TYPES,
  INTERVIEW_STATUSES,
} from '../utils/constants.js';

describe('Backend Health & Error Handling', () => {
  it('GET /api/health returns 200 healthy response', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.message).toContain('CareerTrack API is healthy');
  });

  it('sets Helmet security headers on responses', async () => {
    const res = await request(app).get('/api/health');
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['x-frame-options']).toBe('SAMEORIGIN');
  });

  it('returns 404 JSON for unknown routes', async () => {
    const res = await request(app).get('/api/does-not-exist');
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toContain('Route not found');
  });
});

describe('Authentication Middleware & Validation Guards', () => {
  it('rejects protected routes without token (401)', async () => {
    const endpoints = [
      ['get', '/api/auth/me'],
      ['get', '/api/applications'],
      ['get', '/api/interviews'],
      ['get', '/api/dashboard/stats'],
      ['get', '/api/dashboard/recent-applications'],
      ['get', '/api/dashboard/upcoming-interviews'],
      ['get', '/api/users/profile'],
    ];

    for (const [method, url] of endpoints) {
      const res = await request(app)[method](url);
      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    }
  });

  it('rejects malformed JWT tokens (401)', async () => {
    const res = await request(app)
      .get('/api/applications')
      .set('Authorization', 'Bearer not-a-valid-jwt');
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('validates registration fields before hitting the database', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'A',
      email: 'invalid-email',
      password: 'short',
      confirmPassword: 'different',
    });
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(Array.isArray(res.body.errors)).toBe(true);
    expect(res.body.errors.length).toBeGreaterThanOrEqual(3);
  });

  it('validates login fields before hitting the database', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'bad',
      password: '',
    });
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('clears HttpOnly cookie on POST /api/auth/logout', async () => {
    const res = await request(app).post('/api/auth/logout');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.headers['set-cookie'][0]).toContain('careertrack_token=;');
  });
});

describe('Token Signing & Mongoose Schema Validation', () => {
  it('signs and verifies JWT with expected user id claim', () => {
    const token = signToken('65f0a1b2c3d4e5f6a7b8c9d0');
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    expect(decoded.id).toBe('65f0a1b2c3d4e5f6a7b8c9d0');
  });

  it('validates User schema required fields and strips password on toJSON', async () => {
    const invalidUser = new User({ name: 'A', email: 'not-an-email', password: '123' });
    await expect(invalidUser.validate()).rejects.toThrow();
    try {
      await invalidUser.validate();
    } catch (err) {
      expect(err.errors.name).toBeDefined();
      expect(err.errors.email).toBeDefined();
      expect(err.errors.password).toBeDefined();
    }

    const validUser = new User({
      name: 'Priya Verma',
      email: 'priya@example.com',
      password: 'HashedPassword123',
    });
    expect(validUser.toJSON().password).toBeUndefined();
  });

  it('hashes passwords securely with bcryptjs', async () => {
    const hash = await bcrypt.hash('StrongPass1', 10);
    expect(hash).not.toBe('StrongPass1');
    expect(await bcrypt.compare('StrongPass1', hash)).toBe(true);
    expect(await bcrypt.compare('WrongPass1', hash)).toBe(false);
  });

  it('validates Application schema enums, required fields, and default statusHistory', async () => {
    const invalidApp = new Application({
      status: 'InvalidStatus',
      jobType: 'SpaceStation',
      employmentType: 'Volunteer',
    });
    try {
      await invalidApp.validate();
      expect.unreachable('Should have failed validation');
    } catch (err) {
      expect(err.errors.user).toBeDefined();
      expect(err.errors.companyName).toBeDefined();
      expect(err.errors.jobTitle).toBeDefined();
      expect(err.errors.status).toBeDefined();
      expect(err.errors.jobType).toBeDefined();
      expect(err.errors.employmentType).toBeDefined();
    }

    const validApp = new Application({
      user: '65f0a1b2c3d4e5f6a7b8c9d0',
      companyName: 'Frigga Cloud Labs',
      jobTitle: 'Software Developer Intern',
    });
    await expect(validApp.validate()).resolves.toBeUndefined();
    expect(validApp.status).toBe('Applied');
    expect(validApp.statusHistory).toHaveLength(1);
    expect(APPLICATION_STATUSES).toContain(validApp.status);
    expect(JOB_TYPES).toContain(validApp.jobType);
    expect(EMPLOYMENT_TYPES).toContain(validApp.employmentType);
  });

  it('validates Interview schema required fields and enums', async () => {
    const invalidInterview = new Interview({
      interviewType: 'CasualChat',
      status: 'Pending',
    });
    try {
      await invalidInterview.validate();
      expect.unreachable('Should have failed validation');
    } catch (err) {
      expect(err.errors.user).toBeDefined();
      expect(err.errors.application).toBeDefined();
      expect(err.errors.round).toBeDefined();
      expect(err.errors.interviewDate).toBeDefined();
      expect(err.errors.interviewType).toBeDefined();
      expect(err.errors.status).toBeDefined();
    }

    const validInterview = new Interview({
      user: '65f0a1b2c3d4e5f6a7b8c9d0',
      application: '65f0a1b2c3d4e5f6a7b8c9d1',
      round: 'Round 1 – Technical',
      interviewDate: new Date(),
    });
    await expect(validInterview.validate()).resolves.toBeUndefined();
    expect(INTERVIEW_TYPES).toContain(validInterview.interviewType);
    expect(INTERVIEW_STATUSES).toContain(validInterview.status);
  });
});
