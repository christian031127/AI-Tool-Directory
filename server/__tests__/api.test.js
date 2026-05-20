const mongoose = require('mongoose');
const request = require('supertest');
const dotenv = require('dotenv');
const app = require('../app');
const User = require('../models/User');

dotenv.config();

beforeAll(async () => {
    await mongoose.connect(process.env.MONGO_URI);
});

afterAll(async () => {
    await User.deleteMany({ email: /@test\.com$/ });
    await mongoose.connection.close();
});

describe('Auth API - POST /api/auth/register', () => {
    const testUser = {
        username: 'testuser',
        email: 'testuser@test.com',
        password: 'TestPass123!'
    };

    afterAll(async () => {
        await User.deleteOne({ email: testUser.email });
    });

    test('sikeres regisztráció érvényes JWT tokennel', async () => {
        const res = await request(app)
            .post('/api/auth/register')
            .send(testUser)
            .expect(200);

        expect(res.body).toHaveProperty('token');
        expect(res.body).toHaveProperty('user');
        expect(res.body.user).toHaveProperty('id');
        expect(res.body.user.username).toBe(testUser.username);
        expect(res.body.user.email).toBe(testUser.email);

        const tokenParts = res.body.token.split('.');
        expect(tokenParts).toHaveLength(3);
    });
});

describe('Middleware Protection - POST /api/chat', () => {
    test('401 ha nincs token a kérésben', async () => {
        const res = await request(app)
            .post('/api/chat')
            .send({ message: 'Hello' })
            .expect(401);

        expect(res.body.msg).toBeDefined();
    });

    test('401 ha érvénytelen a token', async () => {
        const res = await request(app)
            .post('/api/chat')
            .set('x-auth-token', 'invalid.token.here')
            .send({ message: 'Hello' })
            .expect(401);

        expect(res.body.msg).toBeDefined();
    });
});

describe('Tools API - GET /api/tools', () => {
    test('visszaadja az eszközök tömbjét 200-as státusszal', async () => {
        const res = await request(app)
            .get('/api/tools')
            .expect('Content-Type', /json/)
            .expect(200);

        expect(Array.isArray(res.body)).toBe(true);
        expect(res.body.length).toBeGreaterThan(0);

        const firstTool = res.body[0];
        expect(firstTool).toHaveProperty('title');
        expect(firstTool).toHaveProperty('description');
        expect(firstTool).toHaveProperty('category');
        expect(firstTool).toHaveProperty('icon');
        expect(firstTool).toHaveProperty('url');
        expect(firstTool).toHaveProperty('tags');
    });
});