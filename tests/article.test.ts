import request from 'supertest';
import { describe, expect, it, vi } from 'vitest';
import app from '../src/app.ts';
import { createAuthHeader } from './helpers/auth.ts';
import { mockDb, mockS3 } from './helpers/mocks.ts';

const now = new Date('2026-12-30T10:00:00.000Z');

function makeMedia(overrides: Partial<{ id: number; key: string; mimeType: string; size: number; articleId: number }> = {}) {
    return {
        id: 101,
        key: 'articles/sample.png',
        mimeType: 'image/png',
        size: 128,
        articleId: 1,
        createdAt: now,
        ...overrides,
    };
}

function makeArticle(overrides: Partial<{ id: number; title: string; text: string; authorId: number; media: ReturnType<typeof makeMedia>[] }> = {}) {
    return {
        id: 1,
        title: 'First Article',
        text: 'Hello world',
        authorId: 1,
        media: [],
        createdAt: now,
        updatedAt: now,
        ...overrides,
    };
}

describe('Article API (/api/v1/article)', () => {
    describe('POST /api/v1/article', () => {
        it('creates an article from JSON body and returns 201 with formatted article', async () => {
            mockDb.article.create.mockResolvedValue(makeArticle());

            const res = await request(app)
                .post('/api/v1/article')
                .set('Authorization', createAuthHeader(1))
                .send({
                    title: '  First Article  ',
                    text: '  Hello world  ',
                });

            expect(res.status).toBe(201);
            expect(res.body).toEqual({
                success: true,
                message: 'Article created',
                article: {
                    id: 1,
                    title: 'First Article',
                    text: 'Hello world',
                    authorId: 1,
                    media: [],
                    createdAt: now.toISOString(),
                    updatedAt: now.toISOString(),
                },
            });
            expect(mockDb.article.create).toHaveBeenCalledWith({
                data: {
                    title: 'First Article',
                    text: 'Hello world',
                    authorId: 1,
                },
                include: { media: true },
            });
        });

        it('creates an article with uploaded media files and returns signed/public URLs', async () => {
            mockDb.article.create.mockResolvedValue(
                makeArticle({
                    media: [makeMedia({ key: 'articles/mock-photo.png', mimeType: 'image/png', size: 11 })],
                }),
            );

            const res = await request(app)
                .post('/api/v1/article')
                .set('Authorization', createAuthHeader(1))
                .field('title', 'With Media')
                .field('text', 'Body text')
                .attach('media', Buffer.from('fake-image!'), {
                    filename: 'photo.png',
                    contentType: 'image/png',
                });

            expect(res.status).toBe(201);
            expect(res.body.success).toBe(true);
            expect(res.body.message).toBe('Article created');
            expect(res.body.article.media).toEqual([
                {
                    id: 101,
                    key: 'articles/mock-photo.png',
                    mimeType: 'image/png',
                    size: 11,
                    url: 'https://cdn.example.com/articles/mock-photo.png',
                    createdAt: now.toISOString(),
                },
            ]);
            expect(mockS3.uploadToS3).toHaveBeenCalledTimes(1);
            expect(mockS3.getMediaUrl).toHaveBeenCalledWith('articles/mock-photo.png');
        });

        it('rejects unsupported file mime types with 400', async () => {
            const res = await request(app)
                .post('/api/v1/article')
                .set('Authorization', createAuthHeader(1))
                .field('title', 'Bad File')
                .field('text', 'Body text')
                .attach('media', Buffer.from('not-allowed'), {
                    filename: 'notes.txt',
                    contentType: 'text/plain',
                });

            expect(res.status).toBe(400);
            expect(res.body).toEqual({
                success: false,
                message: 'Unsupported file type: text/plain',
            });
            expect(mockS3.uploadToS3).not.toHaveBeenCalled();
            expect(mockDb.article.create).not.toHaveBeenCalled();
        });

        it('cleans up uploaded S3 media if database creation fails', async () => {
            const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
            mockDb.article.create.mockRejectedValue(new Error('DB write failed'));

            const res = await request(app)
                .post('/api/v1/article')
                .set('Authorization', createAuthHeader(1))
                .field('title', 'Rollback Test')
                .field('text', 'Body text')
                .attach('media', Buffer.from('fake-image'), {
                    filename: 'rollback.png',
                    contentType: 'image/png',
                });

            expect(res.status).toBe(500);
            expect(res.body).toEqual({
                success: false,
                message: 'Internal Server error',
            });
            expect(mockS3.deleteFromS3).toHaveBeenCalledWith(['articles/mock-rollback.png']);
            errSpy.mockRestore();
        });

        it('returns 400 with flattened Zod error when title or text is empty', async () => {
            const res = await request(app)
                .post('/api/v1/article')
                .set('Authorization', createAuthHeader(1))
                .send({
                    title: '   ',
                    text: '',
                });

            expect(res.status).toBe(400);
            expect(res.body).toHaveProperty('formErrors');
            expect(res.body).toHaveProperty('fieldErrors');
            expect(mockDb.article.create).not.toHaveBeenCalled();
        });
    });

    describe('GET /api/v1/article', () => {
        it('returns paginated articles with default page=1 and limit=10', async () => {
            mockDb.article.findMany.mockResolvedValue([makeArticle({ media: [makeMedia()] })]);

            const res = await request(app)
                .get('/api/v1/article')
                .set('Authorization', createAuthHeader(1));

            expect(res.status).toBe(200);
            expect(res.body).toEqual({
                success: true,
                message: 'Articles found',
                articles: [
                    {
                        id: 1,
                        title: 'First Article',
                        text: 'Hello world',
                        authorId: 1,
                        media: [
                            {
                                id: 101,
                                key: 'articles/sample.png',
                                mimeType: 'image/png',
                                size: 128,
                                url: 'https://cdn.example.com/articles/sample.png',
                                createdAt: now.toISOString(),
                            },
                        ],
                        createdAt: now.toISOString(),
                        updatedAt: now.toISOString(),
                    },
                ],
            });
            expect(mockDb.article.findMany).toHaveBeenCalledWith({
                where: { authorId: 1 },
                take: 10,
                skip: 0,
                include: { media: true },
            });
        });

        it('passes pagination and case-insensitive search query parameters', async () => {
            mockDb.article.findMany.mockResolvedValue([]);

            const res = await request(app)
                .get('/api/v1/article?page=2&limit=5&search=node')
                .set('Authorization', createAuthHeader(3));

            expect(res.status).toBe(200);
            expect(res.body).toEqual({
                success: true,
                message: 'Articles found',
                articles: [],
            });
            expect(mockDb.article.findMany).toHaveBeenCalledWith({
                where: {
                    authorId: 3,
                    title: { contains: 'node', mode: 'insensitive' },
                },
                take: 5,
                skip: 5,
                include: { media: true },
            });
        });

        it('returns 400 when page or limit is invalid', async () => {
            const res = await request(app)
                .get('/api/v1/article?page=0&limit=-5')
                .set('Authorization', createAuthHeader(1));

            expect(res.status).toBe(400);
            expect(res.body).toHaveProperty('formErrors');
            expect(res.body).toHaveProperty('fieldErrors');
        });
    });

    describe('GET /api/v1/article/:id', () => {
        it('returns 200 with the matching article for the authenticated author', async () => {
            mockDb.article.findFirst.mockResolvedValue(makeArticle({ id: 4, authorId: 2 }));

            const res = await request(app)
                .get('/api/v1/article/4')
                .set('Authorization', createAuthHeader(2));

            expect(res.status).toBe(200);
            expect(res.body).toEqual({
                success: true,
                message: 'Article found',
                article: {
                    id: 4,
                    title: 'First Article',
                    text: 'Hello world',
                    authorId: 2,
                    media: [],
                    createdAt: now.toISOString(),
                    updatedAt: now.toISOString(),
                },
            });
            expect(mockDb.article.findFirst).toHaveBeenCalledWith({
                where: { authorId: 2, id: 4 },
                include: { media: true },
            });
        });

        it('returns 404 when article is not found', async () => {
            mockDb.article.findFirst.mockResolvedValue(null);

            const res = await request(app)
                .get('/api/v1/article/999')
                .set('Authorization', createAuthHeader(1));

            expect(res.status).toBe(404);
            expect(res.body).toEqual({
                success: false,
                message: 'Article not found',
            });
        });

        it('returns 400 when article id is not numeric', async () => {
            const res = await request(app)
                .get('/api/v1/article/abc')
                .set('Authorization', createAuthHeader(1));

            expect(res.status).toBe(400);
            expect(res.body).toHaveProperty('fieldErrors');
        });
    });

    describe('PUT /api/v1/article/:id', () => {
        it('returns 404 when article does not exist or belongs to another user', async () => {
            mockDb.article.findFirst.mockResolvedValue(null);

            const res = await request(app)
                .put('/api/v1/article/10')
                .set('Authorization', createAuthHeader(1))
                .send({ title: 'Updated' });

            expect(res.status).toBe(404);
            expect(res.body).toEqual({
                success: false,
                message: 'Article not found',
            });
            expect(mockDb.article.update).not.toHaveBeenCalled();
        });

        it('updates text/title, deletes specified media, and adds new uploaded media', async () => {
            mockDb.article.findFirst.mockResolvedValue(
                makeArticle({
                    id: 1,
                    media: [
                        makeMedia({ id: 10, key: 'articles/old.png' }),
                        makeMedia({ id: 11, key: 'articles/keep.png' }),
                    ],
                }),
            );
            mockDb.article.update.mockResolvedValue(
                makeArticle({
                    id: 1,
                    title: 'Updated Title',
                    media: [
                        makeMedia({ id: 11, key: 'articles/keep.png' }),
                        makeMedia({ id: 12, key: 'articles/mock-new.png', size: 8 }),
                    ],
                }),
            );

            const res = await request(app)
                .put('/api/v1/article/1')
                .set('Authorization', createAuthHeader(1))
                .field('title', 'Updated Title')
                .field('deleteMediaIds', JSON.stringify([10, 999]))
                .attach('media', Buffer.from('new-file'), {
                    filename: 'new.png',
                    contentType: 'image/png',
                });

            expect(res.status).toBe(200);
            expect(res.body.success).toBe(true);
            expect(res.body.message).toBe('updated');
            expect(res.body.article.title).toBe('Updated Title');
            expect(res.body.article.media).toHaveLength(2);
            expect(mockDb.article.update).toHaveBeenCalledWith({
                where: { id: 1 },
                data: {
                    title: 'Updated Title',
                    media: {
                        deleteMany: { id: { in: [10] } },
                        create: [
                            {
                                key: 'articles/mock-new.png',
                                mimeType: 'image/png',
                                size: 8,
                            },
                        ],
                    },
                },
                include: { media: true },
            });
            expect(mockS3.deleteFromS3).toHaveBeenCalledWith(['articles/old.png']);
        });

        it('returns 400 when deleteMediaIds is malformed', async () => {
            const res = await request(app)
                .put('/api/v1/article/1')
                .set('Authorization', createAuthHeader(1))
                .send({ deleteMediaIds: ['not-a-number'] });

            expect(res.status).toBe(400);
            expect(res.body).toHaveProperty('fieldErrors');
        });
    });

    describe('DELETE /api/v1/article/:id', () => {
        it('deletes an article and its S3 media and returns 200', async () => {
            mockDb.article.findFirst.mockResolvedValue({
                id: 5,
                media: [{ key: 'articles/a.png' }, { key: 'articles/b.png' }],
            });
            mockDb.article.delete.mockResolvedValue({ id: 5 });

            const res = await request(app)
                .delete('/api/v1/article/5')
                .set('Authorization', createAuthHeader(1));

            expect(res.status).toBe(200);
            expect(res.body).toEqual({
                success: true,
                message: 'done',
            });
            expect(mockDb.article.delete).toHaveBeenCalledWith({ where: { id: 5 } });
            expect(mockS3.deleteFromS3).toHaveBeenCalledWith(['articles/a.png', 'articles/b.png']);
        });

        it('returns 404 when article is not found', async () => {
            mockDb.article.findFirst.mockResolvedValue(null);

            const res = await request(app)
                .delete('/api/v1/article/5')
                .set('Authorization', createAuthHeader(1));

            expect(res.status).toBe(404);
            expect(res.body).toEqual({
                success: false,
                message: 'Article not found',
            });
            expect(mockDb.article.delete).not.toHaveBeenCalled();
        });
    });

    describe('DELETE /api/v1/article (bulk delete)', () => {
        it('deletes matching articles and returns 200', async () => {
            mockDb.article.findMany.mockResolvedValue([
                { id: 1, media: [{ key: 'articles/one.png' }] },
                { id: 2, media: [] },
            ]);
            mockDb.article.deleteMany.mockResolvedValue({ count: 2 });

            const res = await request(app)
                .delete('/api/v1/article')
                .set('Authorization', createAuthHeader(1))
                .send([1, 2]);

            expect(res.status).toBe(200);
            expect(res.body).toEqual({
                message: 'Deleted',
            });
            expect(mockS3.deleteFromS3).toHaveBeenCalledWith(['articles/one.png']);
        });

        it('returns 404 when no matching articles are deleted', async () => {
            mockDb.article.findMany.mockResolvedValue([]);
            mockDb.article.deleteMany.mockResolvedValue({ count: 0 });

            const res = await request(app)
                .delete('/api/v1/article')
                .set('Authorization', createAuthHeader(1))
                .send([99, 100]);

            expect(res.status).toBe(404);
            expect(res.body).toEqual({
                message: 'Article not found',
            });
        });

        it('returns 400 when body is empty or contains non-positive ids', async () => {
            const emptyRes = await request(app)
                .delete('/api/v1/article')
                .set('Authorization', createAuthHeader(1))
                .send([]);
            expect(emptyRes.status).toBe(400);

            const invalidRes = await request(app)
                .delete('/api/v1/article')
                .set('Authorization', createAuthHeader(1))
                .send([0, -1]);
            expect(invalidRes.status).toBe(400);
        });
    });

    describe('PUT /api/v1/article (bulk update)', () => {
        it('updates multiple articles and returns 200', async () => {
            mockDb.article.update.mockResolvedValue(makeArticle());

            const res = await request(app)
                .put('/api/v1/article')
                .set('Authorization', createAuthHeader(1))
                .send([
                    { id: 1, text: '  Updated 1  ' },
                    { id: 2, text: 'Updated 2' },
                ]);

            expect(res.status).toBe(200);
            expect(res.body).toEqual({
                message: 'Done',
            });
            expect(mockDb.article.update).toHaveBeenCalledTimes(2);
            expect(mockDb.article.update).toHaveBeenNthCalledWith(1, {
                where: { authorId: 1, id: 1 },
                data: { text: 'Updated 1' },
            });
            expect(mockDb.article.update).toHaveBeenNthCalledWith(2, {
                where: { authorId: 1, id: 2 },
                data: { text: 'Updated 2' },
            });
        });

        it('returns 400 when body is empty or has invalid entries', async () => {
            const res = await request(app)
                .put('/api/v1/article')
                .set('Authorization', createAuthHeader(1))
                .send([{ id: 1, text: '   ' }]);

            expect(res.status).toBe(400);
            expect(res.body).toHaveProperty('fieldErrors');
            expect(mockDb.article.update).not.toHaveBeenCalled();
        });
    });
});
