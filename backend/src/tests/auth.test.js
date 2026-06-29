const request = require('supertest');
const app = require('../app');
const prisma = require('../config/db');

describe('Auth Integration Tests', () => {
  jest.setTimeout(15000);
  const testEmail = `test_${Date.now()}@example.com`;
  const testPassword = 'Password123!';
  let userId;
  let verificationToken;
  let authToken;

  afterAll(async () => {
    // Clean up created user database records
    if (userId) {
      await prisma.user.delete({
        where: { id: userId }
      }).catch(() => {});
    }
    await prisma.$disconnect();
  });

  test('POST /api/auth/register - Should register a new student', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        email: testEmail,
        password: testPassword,
        role: 'STUDENT',
        firstName: 'Test',
        lastName: 'Student'
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.userId).toBeDefined();
    userId = res.body.userId;

    // Fetch the verification token from database to bypass email verification step manually
    const record = await prisma.emailVerificationToken.findFirst({
      where: { userId }
    });
    expect(record).toBeDefined();
    verificationToken = record.token;
  });

  test('POST /api/auth/verify-email - Should verify student account', async () => {
    const res = await request(app)
      .post('/api/auth/verify-email')
      .send({ token: verificationToken });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);

    const user = await prisma.user.findUnique({ where: { id: userId } });
    expect(user.isVerified).toBe(true);
  });

  test('POST /api/auth/login - Should log in student and return JWT', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: testEmail,
        password: testPassword
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.token).toBeDefined();
    expect(res.body.user.role).toBe('STUDENT');
    authToken = res.body.token;
  });

  test('GET /api/auth/me - Should load student profile with auth header', async () => {
    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${authToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.user.email).toBe(testEmail);
    expect(res.body.user.role).toBe('STUDENT');
    expect(res.body.user.profile.firstName).toBe('Test');
  });

  test('POST /api/auth/google - Should authenticate and register a new student using mock Google token', async () => {
    const res = await request(app)
      .post('/api/auth/google')
      .send({ token: 'MOCK_GOOGLE_TOKEN_abc123' });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.token).toBeDefined();
    expect(res.body.user.email).toBe('google_student@sbridge.com');
    expect(res.body.user.role).toBe('STUDENT');
    expect(res.body.user.profile.firstName).toBe('Google');
    
    // Clean up google student
    await prisma.user.delete({
      where: { email: 'google_student@sbridge.com' }
    }).catch(() => {});
  });
});
