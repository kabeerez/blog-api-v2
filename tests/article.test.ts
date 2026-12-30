import request from 'supertest';
import { describe, expect, it, vi } from 'vitest';
import app from '../src/app.ts';
import { createAuthHeader } from './helpers/auth.ts';
import { mockDb, mockQueries, mockS3, mockTx } from './helpers/mocks.ts';

const now = '2026-12-30T10:00:00.000000';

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
            mockQueries.createArticle.run.mockResolvedValue({
                id: 1,
                title: 'First Article',
                text: 'Hello world',
                authorId: 1,
                createdAt: now,
                updatedAt: now,
            });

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
                    createdAt: now,
                    updatedAt: now,
                },
            });
            expect(mockQueries.createArticle.run).toHaveBeenCalledWith(mockTx, {
                title: 'First Article',
                text: 'Hello world',
                authorId: 1,
            });
            expect(mockQueries.insertMedia.run).not.toHaveBeenCalled();
        });

        it('creates an article with uploaded media files and returns signed/public URLs', async () => {
            mockQueries.createArticle.run.mockResolvedValue({
                id: 1,
                title: 'With Media',
                text: 'Body text',
                authorId: 1,
                createdAt: now,
                updatedAt: now,
            });
            mockQueries.insertMedia.run.mockResolvedValue([
                makeMedia({ key: 'articles/mock-photo.png', mimeType: 'image/png', size: 11 }),
            ]);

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
                    createdAt: now,
                },
            ]);
            expect(mockQueries.insertMedia.run).toHaveBeenCalledWith(mockTx, {
                articleId: 1,
                media: [{ key: 'articles/mock-photo.png', mimeType: 'image/png', size: 11 }],
            });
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
            expect(mockQueries.createArticle.run).not.toHaveBeenCalled();
        });

        it('cleans up uploaded S3 media if database creation fails', async () => {
            const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
            mockQueries.createArticle.run.mockRejectedValue(new Error('DB write failed'));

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
            expect(mockQueries.createArticle.run).not.toHaveBeenCalled();
        });
    });

    describe('GET /api/v1/article', () => {
        it('returns paginated articles with default page=1 and limit=10', async () => {
            mockQueries.findArticlesMany.run.mockResolvedValue([makeArticle({ media: [makeMedia()] })]);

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
                                createdAt: now,
                            },
                        ],
                        createdAt: now,
                        updatedAt: now,
                    },
                ],
            });
            expect(mockQueries.findArticlesMany.run).toHaveBeenCalledWith(mockDb, {
                authorId: 1,
                search: null,
                limit: 10,
                offset: 0,
            });
        });

        it('passes pagination and case-insensitive search query parameters', async () => {
            mockQueries.findArticlesMany.run.mockResolvedValue([]);

            const res = await request(app)
                .get('/api/v1/article?page=2&limit=5&search=node')
                .set('Authorization', createAuthHeader(3));

            expect(res.status).toBe(200);
            expect(res.body).toEqual({
                success: true,
                message: 'Articles found',
                articles: [],
            });
            expect(mockQueries.findArticlesMany.run).toHaveBeenCalledWith(mockDb, {
                authorId: 3,
                search: 'node',
                limit: 5,
                offset: 5,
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
            mockQueries.findArticleByIdAndAuthor.run.mockResolvedValue(makeArticle({ id: 4, authorId: 2 }));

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
                    createdAt: now,
                    updatedAt: now,
                },
            });
            expect(mockQueries.findArticleByIdAndAuthor.run).toHaveBeenCalledWith(mockDb, {
                authorId: 2,
                id: 4,
            });
        });

        it('returns 404 when article is not found', async () => {
            mockQueries.findArticleByIdAndAuthor.run.mockResolvedValue(null);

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
            mockQueries.findArticleByIdAndAuthor.run.mockResolvedValue(null);

            const res = await request(app)
                .put('/api/v1/article/10')
                .set('Authorization', createAuthHeader(1))
                .send({ title: 'Updated' });

            expect(res.status).toBe(404);
            expect(res.body).toEqual({
                success: false,
                message: 'Article not found',
            });
            expect(mockQueries.updateArticle.run).not.toHaveBeenCalled();
        });

        it('updates text/title, deletes specified media, and adds new uploaded media', async () => {
            mockQueries.findArticleByIdAndAuthor.run
                .mockResolvedValueOnce(
                    makeArticle({
                        id: 1,
                        media: [
                            makeMedia({ id: 10, key: 'articles/old.png' }),
                            makeMedia({ id: 11, key: 'articles/keep.png' }),
                        ],
                    }),
                )
                .mockResolvedValueOnce(
                    makeArticle({
                        id: 1,
                        title: 'Updated Title',
                        media: [
                            makeMedia({ id: 11, key: 'articles/keep.png' }),
                            makeMedia({ id: 12, key: 'articles/mock-new.png', size: 8 }),
                        ],
                    }),
                );
            mockQueries.updateArticle.run.mockResolvedValue({ id: 1 });
            mockQueries.deleteMediaByIds.run.mockResolvedValue([{ id: 10 }]);
            mockQueries.insertMedia.run.mockResolvedValue([
                makeMedia({ id: 12, key: 'articles/mock-new.png', size: 8 }),
            ]);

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
            expect(mockQueries.updateArticle.run).toHaveBeenCalledWith(mockTx, {
                id: 1,
                authorId: 1,
                title: 'Updated Title',
                text: null,
            });
            expect(mockQueries.deleteMediaByIds.run).toHaveBeenCalledWith(mockTx, {
                articleId: 1,
                ids: [10],
            });
            expect(mockQueries.insertMedia.run).toHaveBeenCalledWith(mockTx, {
                articleId: 1,
                media: [
                    {
                        key: 'articles/mock-new.png',
                        mimeType: 'image/png',
                        size: 8,
                    },
                ],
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
            mockQueries.findArticleByIdAndAuthor.run.mockResolvedValue(
                makeArticle({
                    id: 5,
                    media: [
                        makeMedia({ id: 1, key: 'articles/a.png' }),
                        makeMedia({ id: 2, key: 'articles/b.png' }),
                    ],
                }),
            );
            mockQueries.deleteArticleById.run.mockResolvedValue({ id: 5 });

            const res = await request(app)
                .delete('/api/v1/article/5')
                .set('Authorization', createAuthHeader(1));

            expect(res.status).toBe(200);
            expect(res.body).toEqual({
                success: true,
                message: 'done',
            });
            expect(mockQueries.deleteArticleById.run).toHaveBeenCalledWith(mockDb, {
                id: 5,
                authorId: 1,
            });
            expect(mockS3.deleteFromS3).toHaveBeenCalledWith(['articles/a.png', 'articles/b.png']);
        });

        it('returns 404 when article is not found', async () => {
            mockQueries.findArticleByIdAndAuthor.run.mockResolvedValue(null);

            const res = await request(app)
                .delete('/api/v1/article/5')
                .set('Authorization', createAuthHeader(1));

            expect(res.status).toBe(404);
            expect(res.body).toEqual({
                success: false,
                message: 'Article not found',
            });
            expect(mockQueries.deleteArticleById.run).not.toHaveBeenCalled();
        });
    });

    describe('DELETE /api/v1/article (bulk delete)', () => {
        it('deletes matching articles and returns 200', async () => {
            mockQueries.findMediaKeysByArticles.run.mockResolvedValue([{ key: 'articles/one.png' }]);
            mockQueries.deleteArticlesMany.run.mockResolvedValue({ count: 2 });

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
            mockQueries.findMediaKeysByArticles.run.mockResolvedValue([]);
            mockQueries.deleteArticlesMany.run.mockResolvedValue({ count: 0 });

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
            mockQueries.updateArticleText.run.mockResolvedValue({ id: 1 });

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
            expect(mockQueries.updateArticleText.run).toHaveBeenCalledTimes(2);
            expect(mockQueries.updateArticleText.run).toHaveBeenNthCalledWith(1, mockDb, {
                authorId: 1,
                id: 1,
                text: 'Updated 1',
            });
            expect(mockQueries.updateArticleText.run).toHaveBeenNthCalledWith(2, mockDb, {
                authorId: 1,
                id: 2,
                text: 'Updated 2',
            });
        });

        it('returns 400 when body is empty or has invalid entries', async () => {
            const res = await request(app)
                .put('/api/v1/article')
                .set('Authorization', createAuthHeader(1))
                .send([{ id: 1, text: '   ' }]);

            expect(res.status).toBe(400);
            expect(res.body).toHaveProperty('fieldErrors');
            expect(mockQueries.updateArticleText.run).not.toHaveBeenCalled();
        });
    });
});
