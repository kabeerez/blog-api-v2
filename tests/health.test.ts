import request from 'supertest';
import { describe, expect, it } from 'vitest';
import app from '../src/app.ts';
import { createExpiredToken } from './helpers/auth.ts';

describe('Health & Root endpoints', () => {
    it('GET / returns 200 with expected response structure', async () => {
        const res = await request(app).get('/');

        expect(res.status).toBe(200);
        expect(res.headers['content-type']).toMatch(/application\/json/);
        expect(res.body).toEqual({
            success: true,
            message: 'Ok',
        });
    });

    it('GET /health returns 200 with expected response structure', async () => {
        const res = await request(app).get('/health');

        expect(res.status).toBe(200);
        expect(res.headers['content-type']).toMatch(/application\/json/);
        expect(res.body).toEqual({
            success: true,
            message: 'working',
        });
    });
});

describe('Authentication middleware', () => {
    it('rejects requests with no Authorization header', async () => {
        const res = await request(app).get('/api/v1/article');

        // Current middleware returns 400 rather than 401
        expect(res.status).toBe(400);
        expect(res.body).toEqual({
            success: false,
            message: 'Unauthorized',
        });
    });

    it('rejects requests with non-Bearer Authorization scheme', async () => {
        const res = await request(app)
            .get('/api/v1/article')
            .set('Authorization', 'Basic dXNlcjpwYXNz');

        expect(res.status).toBe(400);
        expect(res.body).toEqual({
            success: false,
            message: 'Unauthorized',
        });
    });

    it('rejects requests with empty Bearer token', async () => {
        const res = await request(app)
            .get('/api/v1/article')
            .set('Authorization', 'Bearer ');

        expect(res.status).toBe(400);
        expect(res.body).toEqual({
            success: false,
            message: 'Unauthorized',
        });
    });

    it('rejects requests with invalid JWT token', async () => {
        const res = await request(app)
            .get('/api/v1/article')
            .set('Authorization', 'Bearer not-a-valid-jwt');

        expect(res.status).toBe(400);
        expect(res.body).toEqual({
            success: false,
            message: 'Unauthorized',
        });
    });

    it('rejects requests with expired JWT token', async () => {
        const res = await request(app)
            .get('/api/v1/article')
            .set('Authorization', `Bearer ${createExpiredToken(1)}`);

        expect(res.status).toBe(400);
        expect(res.body).toEqual({
            success: false,
            message: 'Unauthorized',
        });
    });
});
