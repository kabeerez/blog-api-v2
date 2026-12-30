import { hash } from 'bcrypt-ts';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import app from '../src/app.ts';
import { createAuthHeader } from './helpers/auth.ts';
import { mockDb, mockQueries } from './helpers/mocks.ts';

describe('User API (/api/v1/user)', () => {
    describe('POST /api/v1/user/change-password', () => {
        it('rejects unauthenticated requests', async () => {
            const res = await request(app)
                .post('/api/v1/user/change-password')
                .send({
                    oldPassword: 'oldpassword',
                    newPassword: 'newpassword',
                });

            expect(res.status).toBe(400);
            expect(res.body).toEqual({
                success: false,
                message: 'Unauthorized',
            });
        });

        it('returns 400 with flattened Zod errors when passwords are too short', async () => {
            const res = await request(app)
                .post('/api/v1/user/change-password')
                .set('Authorization', createAuthHeader(1))
                .send({
                    oldPassword: '123',
                    newPassword: '456',
                });

            expect(res.status).toBe(400);
            expect(res.body).toHaveProperty('formErrors');
            expect(res.body).toHaveProperty('fieldErrors');
        });

        it('returns 400 when old and new passwords are identical', async () => {
            const res = await request(app)
                .post('/api/v1/user/change-password')
                .set('Authorization', createAuthHeader(1))
                .send({
                    oldPassword: 'samepassword',
                    newPassword: 'samepassword',
                });

            expect(res.status).toBe(400);
            expect(res.body).toEqual({
                success: false,
                message: 'New and old password cannot be same',
            });
            expect(mockQueries.findUserById.run).not.toHaveBeenCalled();
        });

        it('returns 400 when oldPassword does not match stored hash', async () => {
            const storedHash = await hash('realpassword', 4);
            mockQueries.findUserById.run.mockResolvedValue({ id: 1, passwordHash: storedHash });

            const res = await request(app)
                .post('/api/v1/user/change-password')
                .set('Authorization', createAuthHeader(1))
                .send({
                    oldPassword: 'wrongpassword',
                    newPassword: 'newpassword',
                });

            expect(res.status).toBe(400);
            expect(res.body).toEqual({
                success: false,
                message: 'Invalid Password. please enter correct one',
            });
            expect(mockQueries.updateUserPassword.run).not.toHaveBeenCalled();
        });

        it('updates password hash and returns 200 with standard success envelope', async () => {
            const storedHash = await hash('oldpassword', 4);
            mockQueries.findUserById.run.mockResolvedValue({ id: 1, passwordHash: storedHash });
            mockQueries.updateUserPassword.run.mockResolvedValue({ id: 1 });

            const res = await request(app)
                .post('/api/v1/user/change-password')
                .set('Authorization', createAuthHeader(1))
                .send({
                    oldPassword: 'oldpassword',
                    newPassword: 'newpassword',
                });

            expect(res.status).toBe(200);
            expect(res.body).toEqual({
                success: true,
                message: 'Password updated',
                data: null,
            });
            expect(mockQueries.updateUserPassword.run).toHaveBeenCalledWith(mockDb, {
                id: 1,
                passwordHash: expect.any(String),
            });
            const updateArg = mockQueries.updateUserPassword.run.mock.calls[0]?.[1];
            expect(updateArg.passwordHash).not.toBe('newpassword');
        });
    });
});
