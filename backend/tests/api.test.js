import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

import app from '../app.js';
import { User } from '../models/User.js';
import { Application } from '../models/Application.js';
import { Interview } from '../models/Interview.js';

let mongoServer;

const registerUser = async (overrides = {}) => {
  const payload = {
    name: 'Aarav Sharma',
    email: 'aarav@example.com',
    password: 'Password123',
    confirmPassword: 'Password123',
    ...overrides,
  };
  const res = await request(app).post('/api/auth/register').send(payload);
  return { res, payload, token: res.body?.data?.token, user: res.body?.data?.user };
};

const createAppRecord = async (token, overrides = {}) => {
  const payload = {
    companyName: 'Frigga Cloud Labs',
    jobTitle: 'Software Developer Intern',
    companyWebsite: 'https://friggacloud.com',
    jobUrl: 'https://friggacloud.com/careers',
    location: 'Remote',
    jobType: 'Remote',
    employmentType: 'Internship',
    salary: '₹25,000/month',
    applicationDate: new Date().toISOString(),
    status: 'Applied',
    description: 'Build scalable cloud web applications with the MERN stack.',
    notes: 'Prepared portfolio and system design notes.',
    ...overrides,
  };
  return request(app)
    .post('/api/applications')
    .set('Authorization', `Bearer ${token}`)
    .send(payload);
};

beforeAll(async () => {
  if (process.env.TEST_MONGO_URI) {
    await mongoose.connect(process.env.TEST_MONGO_URI);
  } else {
    mongoServer = await MongoMemoryServer.create();
    await mongoose.connect(mongoServer.getUri());
  }
});

afterAll(async () => {
  await mongoose.disconnect();
  if (mongoServer) {
    await mongoServer.stop();
  }
});

beforeEach(async () => {
  await Promise.all([
    User.deleteMany({}),
    Application.deleteMany({}),
    Interview.deleteMany({}),
  ]);
});

describe('Health Check', () => {
  it('GET /api/health returns 200 healthy status', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });
});

describe('Authentication API', () => {
  it('registers a new user and never exposes password hash', async () => {
    const { res } = await registerUser();
    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.token).toBeTruthy();
    expect(res.body.data.user.email).toBe('aarav@example.com');
    expect(res.body.data.user.password).toBeUndefined();
    expect(res.headers['set-cookie']).toBeDefined();

    const stored = await User.findOne({ email: 'aarav@example.com' }).select('+password');
    expect(stored.password).not.toBe('Password123');
    expect(stored.password.startsWith('$2')).toBe(true);
  });

  it('rejects registration with an existing email', async () => {
    await registerUser();
    const { res } = await registerUser();
    expect(res.status).toBe(409);
    expect(res.body.success).toBe(false);
  });

  it('rejects weak password on registration', async () => {
    const { res } = await registerUser({ password: 'weak', confirmPassword: 'weak' });
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('logs in with valid credentials', async () => {
    await registerUser();
    const res = await request(app).post('/api/auth/login').send({
      email: 'aarav@example.com',
      password: 'Password123',
    });
    expect(res.status).toBe(200);
    expect(res.body.data.token).toBeTruthy();
    expect(res.body.data.user.password).toBeUndefined();
  });

  it('rejects login with incorrect password', async () => {
    await registerUser();
    const res = await request(app).post('/api/auth/login').send({
      email: 'aarav@example.com',
      password: 'WrongPassword1',
    });
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('blocks access to protected route without token', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.status).toBe(401);
  });

  it('returns current user with valid Bearer token', async () => {
    const { token } = await registerUser();
    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.data.user.email).toBe('aarav@example.com');
  });

  it('clears auth cookie on logout', async () => {
    const res = await request(app).post('/api/auth/logout');
    expect(res.status).toBe(200);
    expect(res.headers['set-cookie'][0]).toContain('careertrack_token=;');
  });
});

describe('Applications API & Ownership Isolation', () => {
  it('supports full CRUD lifecycle and records status history', async () => {
    const { token } = await registerUser();

    // Create
    const createRes = await createAppRecord(token);
    expect(createRes.status).toBe(201);
    const appId = createRes.body.data.application._id;
    expect(createRes.body.data.application.statusHistory).toHaveLength(1);

    // List + search + filter
    const listRes = await request(app)
      .get('/api/applications?search=Frigga&status=Applied&employmentType=Internship')
      .set('Authorization', `Bearer ${token}`);
    expect(listRes.status).toBe(200);
    expect(listRes.body.data.applications).toHaveLength(1);
    expect(listRes.body.data.pagination.total).toBe(1);

    // Update details
    const updateRes = await request(app)
      .put(`/api/applications/${appId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ salary: '₹30,000/month', location: 'Bengaluru / Remote' });
    expect(updateRes.status).toBe(200);
    expect(updateRes.body.data.application.salary).toBe('₹30,000/month');

    // Patch status
    const statusRes = await request(app)
      .patch(`/api/applications/${appId}/status`)
      .set('Authorization', `Bearer ${token}`)
      .send({ status: 'Assessment', note: 'Received online coding test' });
    expect(statusRes.status).toBe(200);
    expect(statusRes.body.data.application.status).toBe('Assessment');
    expect(statusRes.body.data.application.statusHistory).toHaveLength(2);

    // Details
    const detailRes = await request(app)
      .get(`/api/applications/${appId}`)
      .set('Authorization', `Bearer ${token}`);
    expect(detailRes.status).toBe(200);
    expect(detailRes.body.data.interviews).toEqual([]);

    // Delete
    const delRes = await request(app)
      .delete(`/api/applications/${appId}`)
      .set('Authorization', `Bearer ${token}`);
    expect(delRes.status).toBe(200);

    const afterDelRes = await request(app)
      .get(`/api/applications/${appId}`)
      .set('Authorization', `Bearer ${token}`);
    expect(afterDelRes.status).toBe(404);
  });

  it('rejects invalid application data', async () => {
    const { token } = await registerUser();
    const res = await request(app)
      .post('/api/applications')
      .set('Authorization', `Bearer ${token}`)
      .send({ companyName: '', jobTitle: '', companyWebsite: 'not-a-url' });
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('prevents another user from viewing, modifying, or deleting an application', async () => {
    const userA = await registerUser({ email: 'alice@example.com' });
    const userB = await registerUser({ email: 'bob@example.com', name: 'Bob Patel' });

    const created = await createAppRecord(userA.token);
    const appId = created.body.data.application._id;

    const getRes = await request(app)
      .get(`/api/applications/${appId}`)
      .set('Authorization', `Bearer ${userB.token}`);
    expect(getRes.status).toBe(404);

    const putRes = await request(app)
      .put(`/api/applications/${appId}`)
      .set('Authorization', `Bearer ${userB.token}`)
      .send({ notes: 'hacked' });
    expect(putRes.status).toBe(404);

    const statusRes = await request(app)
      .patch(`/api/applications/${appId}/status`)
      .set('Authorization', `Bearer ${userB.token}`)
      .send({ status: 'Rejected' });
    expect(statusRes.status).toBe(404);

    const delRes = await request(app)
      .delete(`/api/applications/${appId}`)
      .set('Authorization', `Bearer ${userB.token}`);
    expect(delRes.status).toBe(404);
  });
});

describe('Interviews API & Ownership Verification', () => {
  it('creates, retrieves, updates, deletes interviews and auto-advances status', async () => {
    const { token } = await registerUser();
    const appRes = await createAppRecord(token);
    const appId = appRes.body.data.application._id;

    const futureDate = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString();

    const createRes = await request(app)
      .post('/api/interviews')
      .set('Authorization', `Bearer ${token}`)
      .send({
        application: appId,
        round: 'Round 1 – Technical',
        interviewType: 'Technical',
        interviewDate: futureDate,
        interviewTime: '14:30',
        meetingLink: 'https://meet.google.com/abc-defg-hij',
        notes: 'Focus on React, Node.js, and MongoDB indexing',
      });

    expect(createRes.status).toBe(201);
    const interviewId = createRes.body.data.interview._id;
    expect(createRes.body.data.interview.application.companyName).toBe('Frigga Cloud Labs');

    // Verify application auto-advanced to Interview
    const updatedApp = await request(app)
      .get(`/api/applications/${appId}`)
      .set('Authorization', `Bearer ${token}`);
    expect(updatedApp.body.data.application.status).toBe('Interview');

    // List upcoming
    const listRes = await request(app)
      .get('/api/interviews?scope=upcoming')
      .set('Authorization', `Bearer ${token}`);
    expect(listRes.status).toBe(200);
    expect(listRes.body.data.interviews).toHaveLength(1);

    // Update interview
    const updateRes = await request(app)
      .put(`/api/interviews/${interviewId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ status: 'Completed', notes: 'Went well!' });
    expect(updateRes.status).toBe(200);
    expect(updateRes.body.data.interview.status).toBe('Completed');

    // Delete interview
    const delRes = await request(app)
      .delete(`/api/interviews/${interviewId}`)
      .set('Authorization', `Bearer ${token}`);
    expect(delRes.status).toBe(200);
  });

  it('prevents scheduling an interview on another user application', async () => {
    const userA = await registerUser({ email: 'owner@example.com' });
    const userB = await registerUser({ email: 'intruder@example.com', name: 'Other User' });

    const created = await createAppRecord(userA.token);
    const appId = created.body.data.application._id;

    const res = await request(app)
      .post('/api/interviews')
      .set('Authorization', `Bearer ${userB.token}`)
      .send({
        application: appId,
        round: 'Unauthorized Round',
        interviewType: 'HR',
        interviewDate: new Date(Date.now() + 86400000).toISOString(),
      });

    expect(res.status).toBe(404);
  });
});

describe('Dashboard & Profile APIs', () => {
  it('computes accurate dashboard statistics from MongoDB records', async () => {
    const { token } = await registerUser();
    const a1 = await createAppRecord(token, { companyName: 'Alpha Corp', status: 'Applied' });
    await createAppRecord(token, { companyName: 'Beta Labs', status: 'Assessment' });
    await createAppRecord(token, { companyName: 'Gamma Cloud', status: 'Offer' });
    await createAppRecord(token, { companyName: 'Delta Tech', status: 'Rejected' });

    const futureDate = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString();
    await request(app)
      .post('/api/interviews')
      .set('Authorization', `Bearer ${token}`)
      .send({
        application: a1.body.data.application._id,
        round: 'System Design Round',
        interviewType: 'Technical',
        interviewDate: futureDate,
      });

    const statsRes = await request(app)
      .get('/api/dashboard/stats')
      .set('Authorization', `Bearer ${token}`);
    expect(statsRes.status).toBe(200);
    expect(statsRes.body.data.summary.totalApplications).toBe(4);
    expect(statsRes.body.data.summary.offersReceived).toBe(1);
    expect(statsRes.body.data.summary.rejectedApplications).toBe(1);
    expect(statsRes.body.data.summary.interviewsScheduled).toBe(1);
    // a1 auto-advanced from Applied -> Interview, plus Beta (Assessment) = 2 in progress
    expect(statsRes.body.data.summary.inProgress).toBe(2);
    expect(statsRes.body.data.monthlyActivity).toHaveLength(6);

    const recentRes = await request(app)
      .get('/api/dashboard/recent-applications')
      .set('Authorization', `Bearer ${token}`);
    expect(recentRes.status).toBe(200);
    expect(recentRes.body.data.applications.length).toBeGreaterThanOrEqual(4);

    const upcomingRes = await request(app)
      .get('/api/dashboard/upcoming-interviews')
      .set('Authorization', `Bearer ${token}`);
    expect(upcomingRes.status).toBe(200);
    expect(upcomingRes.body.data.interviews).toHaveLength(1);
  });

  it('updates user profile and changes password securely', async () => {
    const { token } = await registerUser();

    const profileRes = await request(app)
      .get('/api/users/profile')
      .set('Authorization', `Bearer ${token}`);
    expect(profileRes.status).toBe(200);
    expect(profileRes.body.data.user.name).toBe('Aarav Sharma');

    const updateRes = await request(app)
      .put('/api/users/profile')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Aarav K. Sharma' });
    expect(updateRes.status).toBe(200);
    expect(updateRes.body.data.user.name).toBe('Aarav K. Sharma');

    const wrongPwRes = await request(app)
      .put('/api/users/change-password')
      .set('Authorization', `Bearer ${token}`)
      .send({
        currentPassword: 'WrongPassword1',
        newPassword: 'NewPassword456',
        confirmPassword: 'NewPassword456',
      });
    expect(wrongPwRes.status).toBe(400);

    const pwRes = await request(app)
      .put('/api/users/change-password')
      .set('Authorization', `Bearer ${token}`)
      .send({
        currentPassword: 'Password123',
        newPassword: 'NewPassword456',
        confirmPassword: 'NewPassword456',
      });
    expect(pwRes.status).toBe(200);

    const loginNew = await request(app).post('/api/auth/login').send({
      email: 'aarav@example.com',
      password: 'NewPassword456',
    });
    expect(loginNew.status).toBe(200);
  });
});
