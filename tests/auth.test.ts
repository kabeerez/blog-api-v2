import { hash } from 'bcrypt-ts';
import jwt from 'jsonwebtoken';
import request from 'supertest';
import { describe, expect, it, vi } from 'vitest';
import app from '../src/app.ts';
import { generateRefreshToken, hashRefreshToken } from '../src/utils/token.utils.ts';
import { createAuthHeader, extractRefreshToken, TEST_JWT_SECRET } from './helpers/auth.ts';
import { mockDb } from './helpers/mocks.ts';

describe('Auth API (/api/v1/auth)', () => {
    describe('POST /api/v1/auth/register', () => {
        it('registers a user and returns 201 with user fields, accessToken, and refresh-token cookie', async () => {
            mockDb.user.findUnique.mockResolvedValue(null);
            mockDb.user.create.mockResolvedValue({
                id: 1,
                email: 'alice@example.com',
                name: 'Alice',
                bio: 'Writer',
            });
            mockDb.refreshSession.create.mockResolvedValue({ id: 10 });

            const res = await request(app)
                .post('/api/v1/auth/register')
                .send({
                    email: 'alice@example.com',
                    name: 'Alice',
                    bio: 'Writer',
                    password: 'password123',
                });

            expect(res.status).toBe(201);
            expect(res.body).toEqual({
                success: true,
                id: 1,
                email: 'alice@example.com',
                name: 'Alice',
                bio: 'Writer',
                accessToken: expect.any(String),
            });
            expect(res.body).not.toHaveProperty('passwordHash');

            const decoded = jwt.verify(res.body.accessToken, TEST_JWT_SECRET) as { id: number };
            expect(decoded.id).toBe(1);

            const setCookie = res.headers['set-cookie'];
            const cookieStr = Array.isArray(setCookie) ? setCookie.join('; ') : String(setCookie ?? '');
            expect(cookieStr).toContain('refresh-token=');
            expect(cookieStr).toContain('HttpOnly');
            expect(cookieStr).toContain('SameSite=Lax');

            expect(mockDb.user.create).toHaveBeenCalledWith({
                data: {
                    email: 'alice@example.com',
                    name: 'Alice',
                    bio: 'Writer',
                    passwordHash: expect.any(String),
                },
                select: {
                    email: true,
                    name: true,
                    bio: true,
                    id: true,
                },
            });
            const createArg = mockDb.user.create.mock.calls[0]?.[0];
            expect(createArg.data.passwordHash).not.toBe('password123');

            const rawRefresh = extractRefreshToken(setCookie);
            expect(rawRefresh).toBeTruthy();
            expect(mockDb.refreshSession.create).toHaveBeenCalledWith({
                data: {
                    userId: 1,
                    tokenHash: hashRefreshToken(rawRefresh!),
                    expiresAt: expect.any(Date),
                },
            });
        });

        it('returns 409 when email already exists', async () => {
            mockDb.user.findUnique.mockResolvedValue({ id: 1, email: 'alice@example.com' });

            const res = await request(app)
                .post('/api/v1/auth/register')
                .send({
                    email: 'alice@example.com',
                    name: 'Alice',
                    password: 'password123',
                });

            expect(res.status).toBe(409);
            expect(res.body).toEqual({
                success: false,
                message: 'Invalid email or password',
            });
            expect(mockDb.user.create).not.toHaveBeenCalled();
        });

        it('returns 400 with flattened Zod error when input is invalid', async () => {
            const res = await request(app)
                .post('/api/v1/auth/register')
                .send({
                    email: 'not-an-email',
                    password: '123',
                });

            expect(res.status).toBe(400);
            expect(res.body).toHaveProperty('formErrors');
            expect(res.body).toHaveProperty('fieldErrors');
            expect(res.body.fieldErrors).toHaveProperty('body');
            expect(mockDb.user.findUnique).not.toHaveBeenCalled();
        });

        it('returns 500 when database throws an unexpected error', async () => {
            const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
            mockDb.user.findUnique.mockRejectedValue(new Error('DB down'));

            const res = await request(app)
                .post('/api/v1/auth/register')
                .send({
                    email: 'alice@example.com',
                    name: 'Alice',
                    password: 'password123',
                });

            expect(res.status).toBe(500);
            expect(res.body).toEqual({
                success: false,
                message: 'Internal Server error',
            });
            errSpy.mockRestore();
        });
    });

    describe('POST /api/v1/auth/login', () => {
        it('logs in a valid user and returns 200 with safe user fields, accessToken, and cookie', async () => {
            const passwordHash = await hash('secret123', 4);
            mockDb.user.findUnique.mockResolvedValue({
                id: 7,
                email: 'bob@example.com',
                name: 'Bob',
                bio: null,
                passwordHash,
            });
            mockDb.refreshSession.create.mockResolvedValue({ id: 20 });

            const res = await request(app)
                .post('/api/v1/auth/login')
                .send({
                    email: 'bob@example.com',
                    password: 'secret123',
                });

            expect(res.status).toBe(200);
            expect(res.body).toEqual({
                id: 7,
                email: 'bob@example.com',
                name: 'Bob',
                bio: null,
                accessToken: expect.any(String),
            });
            expect(res.body).not.toHaveProperty('passwordHash');
            expect(extractRefreshToken(res.headers['set-cookie'])).toBeTruthy();
        });

        it('returns 404 when user does not exist', async () => {
            mockDb.user.findUnique.mockResolvedValue(null);

            const res = await request(app)
                .post('/api/v1/auth/login')
                .send({
                    email: 'missing@example.com',
                    password: 'password123',
                });

            expect(res.status).toBe(404);
            expect(res.body).toEqual({
                message: 'Not found',
            });
        });

        it('returns 400 when password is incorrect', async () => {
            const passwordHash = await hash('correct-password', 4);
            mockDb.user.findUnique.mockResolvedValue({
                id: 7,
                email: 'bob@example.com',
                name: 'Bob',
                bio: null,
                passwordHash,
            });

            const res = await request(app)
                .post('/api/v1/auth/login')
                .send({
                    email: 'bob@example.com',
                    password: 'wrong-password',
                });

            expect(res.status).toBe(400);
            expect(res.body).toEqual({
                message: 'Invalid pass',
            });
            expect(mockDb.refreshSession.create).not.toHaveBeenCalled();
        });

        it('returns 400 with Zod errors on invalid login payload', async () => {
            const res = await request(app)
                .post('/api/v1/auth/login')
                .send({
                    email: 'bad',
                    password: '12',
                });

            expect(res.status).toBe(400);
            expect(res.body).toHaveProperty('formErrors');
            expect(res.body).toHaveProperty('fieldErrors');
        });
    });

    describe('GET /api/v1/auth/refresh', () => {
        it('returns 401 when refresh-token cookie is missing', async () => {
            const res = await request(app)
                .get('/api/v1/auth/refresh')
                .set('Authorization', createAuthHeader(1));

            expect(res.status).toBe(401);
            expect(res.body).toEqual({
                message: 'Refresh token missing',
            });
        });

        it('returns 401 when refresh session is missing, revoked, or expired', async () => {
            const rawToken = generateRefreshToken();
            mockDb.refreshSession.findUnique.mockResolvedValue({
                id: 1,
                userId: 1,
                tokenHash: hashRefreshToken(rawToken),
                expiresAt: new Date(Date.now() - 10_000),
                revokedAt: null,
            });

            const res = await request(app)
                .get('/api/v1/auth/refresh')
                .set('Authorization', createAuthHeader(1))
                .set('Cookie', `refresh-token=${rawToken}`);

            expect(res.status).toBe(401);
            expect(res.body).toEqual({
                message: 'Invalid or expired refresh token',
            });
        });

        it('returns 401 when token rotation detects concurrent reuse', async () => {
            const rawToken = generateRefreshToken();
            mockDb.refreshSession.findUnique.mockResolvedValue({
                id: 1,
                userId: 1,
                tokenHash: hashRefreshToken(rawToken),
                expiresAt: new Date(Date.now() + 60_000),
                revokedAt: null,
            });
            mockDb.refreshSession.updateMany.mockResolvedValue({ count: 0 });

            const res = await request(app)
                .get('/api/v1/auth/refresh')
                .set('Authorization', createAuthHeader(1))
                .set('Cookie', `refresh-token=${rawToken}`);

            expect(res.status).toBe(401);
            expect(res.body).toEqual({
                success: false,
                message: 'Refresh token already used or is invalid',
            });
        });

        it('rotates refresh token and returns 200 with new accessToken', async () => {
            const rawToken = generateRefreshToken();
            mockDb.refreshSession.findUnique.mockResolvedValue({
                id: 5,
                userId: 42,
                tokenHash: hashRefreshToken(rawToken),
                expiresAt: new Date(Date.now() + 60_000),
                revokedAt: null,
            });
            mockDb.refreshSession.updateMany.mockResolvedValue({ count: 1 });

            const res = await request(app)
                .get('/api/v1/auth/refresh')
                .set('Authorization', createAuthHeader(42))
                .set('Cookie', `refresh-token=${rawToken}`);

            expect(res.status).toBe(200);
            expect(res.body).toEqual({
                success: true,
                accessToken: expect.any(String),
            });

            const decoded = jwt.verify(res.body.accessToken, TEST_JWT_SECRET) as { id: number };
            expect(decoded.id).toBe(42);

            const rotatedToken = extractRefreshToken(res.headers['set-cookie']);
            expect(rotatedToken).toBeTruthy();
            expect(rotatedToken).not.toBe(rawToken);
        });
    });

    describe('GET /api/v1/auth/logout', () => {
        it('returns 401 when refresh-token cookie is missing', async () => {
            const res = await request(app)
                .get('/api/v1/auth/logout')
                .set('Authorization', createAuthHeader(1));

            expect(res.status).toBe(401);
            expect(res.body).toEqual({
                message: 'Refresh token missing',
            });
        });

        it('revokes refresh session, clears cookie, and returns 200', async () => {
            const rawToken = generateRefreshToken();
            mockDb.refreshSession.findUnique.mockResolvedValue({
                id: 8,
                userId: 1,
                tokenHash: hashRefreshToken(rawToken),
                expiresAt: new Date(Date.now() + 60_000),
                revokedAt: null,
            });
            mockDb.refreshSession.updateMany.mockResolvedValue({ count: 1 });

            const res = await request(app)
                .get('/api/v1/auth/logout')
                .set('Authorization', createAuthHeader(1))
                .set('Cookie', `refresh-token=${rawToken}`);

            expect(res.status).toBe(200);
            expect(res.body).toEqual({
                success: true,
                message: 'Revoked',
            });
            const setCookie = res.headers['set-cookie'];
            const cookieStr = Array.isArray(setCookie) ? setCookie.join('; ') : String(setCookie ?? '');
            expect(cookieStr).toContain('refresh-token=;');
            expect(mockDb.refreshSession.updateMany).toHaveBeenCalledWith({
                where: {
                    id: 8,
                    tokenHash: hashRefreshToken(rawToken),
                    revokedAt: null,
                    expiresAt: { gt: expect.any(Date) },
                },
                data: {
                    revokedAt: expect.any(Date),
                },
            });
        });

        it('returns 401 when refresh session is invalid or expired', async () => {
            const rawToken = generateRefreshToken();
            mockDb.refreshSession.findUnique.mockResolvedValue(null);

            const res = await request(app)
                .get('/api/v1/auth/logout')
                .set('Authorization', createAuthHeader(1))
                .set('Cookie', `refresh-token=${rawToken}`);

            expect(res.status).toBe(401);
            expect(res.body).toEqual({
                message: 'Invalid or expired refresh token',
            });
        });
    });

    describe('GET /api/v1/auth/password (forgotPassword)', () => {
        it('returns generic 200 success when user is not found', async () => {
            mockDb.user.findUnique.mockResolvedValue(null);

            const res = await request(app)
                .get('/api/v1/auth/password')
                .set('Authorization', createAuthHeader(999));

            expect(res.status).toBe(200);
            expect(res.body).toEqual({
                success: true,
                message: 'Reset link sent to email',
                data: null,
            });
            expect(mockDb.passwordReset.create).not.toHaveBeenCalled();
        });

        it('creates a hashed password reset token and returns 200 when user exists', async () => {
            const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
            mockDb.user.findUnique.mockResolvedValue({ id: 3, email: 'user@example.com' });
            mockDb.passwordReset.create.mockResolvedValue({ id: 'uuid-1' });

            const res = await request(app)
                .get('/api/v1/auth/password')
                .set('Authorization', createAuthHeader(3));

            expect(res.status).toBe(200);
            expect(res.body).toEqual({
                success: true,
                message: 'Reset link sent to email',
                data: null,
            });
            expect(mockDb.passwordReset.create).toHaveBeenCalledWith({
                data: {
                    userId: 3,
                    tokenHash: expect.stringMatching(/^[a-f0-9]{64}$/),
                    expiresAt: expect.any(Date),
                },
            });
            logSpy.mockRestore();
        });
    });

    describe('POST /api/v1/auth/password (resetPassword)', () => {
        const validToken = 'a'.repeat(43);

        it('returns 400 with Zod errors when token is too short or password is too short', async () => {
            const res = await request(app)
                .post('/api/v1/auth/password')
                .set('Authorization', createAuthHeader(3))
                .send({
                    token: 'short',
                    newPassword: '123',
                });

            expect(res.status).toBe(400);
            expect(res.body).toHaveProperty('formErrors');
            expect(res.body).toHaveProperty('fieldErrors');
        });

        it('returns 200 with invalid/expired message when reset token does not match', async () => {
            mockDb.passwordReset.findUnique.mockResolvedValue(null);

            const res = await request(app)
                .post('/api/v1/auth/password')
                .set('Authorization', createAuthHeader(3))
                .send({
                    token: validToken,
                    newPassword: 'newpassword123',
                });

            expect(res.status).toBe(200);
            expect(res.body).toEqual({
                success: true,
                message: 'Invalid or expired token',
                data: null,
            });
        });

        it('returns 400 when new password matches the existing password', async () => {
            const existingHash = await hash('samepassword', 4);
            mockDb.passwordReset.findUnique.mockResolvedValue({
                id: 'uuid-1',
                userId: 3,
                tokenHash: hashRefreshToken(validToken),
                user: { passwordHash: existingHash },
            });

            const res = await request(app)
                .post('/api/v1/auth/password')
                .set('Authorization', createAuthHeader(3))
                .send({
                    token: validToken,
                    newPassword: 'samepassword',
                });

            expect(res.status).toBe(400);
            expect(res.body).toEqual({
                success: false,
                message: 'New password cannot be the same as the old one',
            });
            expect(mockDb.$transaction).not.toHaveBeenCalled();
        });

        it('resets password inside a transaction and returns 200', async () => {
            const existingHash = await hash('oldpassword', 4);
            mockDb.passwordReset.findUnique.mockResolvedValue({
                id: 'uuid-1',
                userId: 3,
                tokenHash: hashRefreshToken(validToken),
                user: { passwordHash: existingHash },
            });
            mockDb.user.update.mockResolvedValue({ id: 3 });
            mockDb.passwordReset.update.mockResolvedValue({ id: 'uuid-1' });

            const res = await request(app)
                .post('/api/v1/auth/password')
                .set('Authorization', createAuthHeader(3))
                .send({
                    token: validToken,
                    newPassword: 'newpassword123',
                });

            expect(res.status).toBe(200);
            expect(res.body).toEqual({
                success: true,
                message: 'Password reset successfully',
                data: null,
            });
            expect(mockDb.$transaction).toHaveBeenCalledTimes(1);
            expect(mockDb.user.update).toHaveBeenCalledWith({
                where: { id: 3 },
                data: { passwordHash: expect.any(String) },
            });
            expect(mockDb.passwordReset.update).toHaveBeenCalledWith({
                where: {
                    tokenHash: hashRefreshToken(validToken),
                    userId: 3,
                },
                data: { usedAt: expect.any(Date) },
            });
        });
    });
});
