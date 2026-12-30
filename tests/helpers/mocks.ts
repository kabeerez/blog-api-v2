import { vi } from 'vitest';

export const mockTx = { __tx: true };

export const mockDb = {
    query: vi.fn(),
    connect: vi.fn(),
    on: vi.fn(),
    end: vi.fn(),
};

export const mockWithTransaction = vi.fn(
    async <T>(fn: (tx: typeof mockTx) => Promise<T>): Promise<T> => fn(mockTx),
);

export const mockQueries = {
    // Users
    findUserByEmail: { run: vi.fn() },
    findUserById: { run: vi.fn() },
    createUser: { run: vi.fn() },
    updateUserPassword: { run: vi.fn() },
    // Auth
    createRefreshSession: { run: vi.fn() },
    findRefreshSessionByHash: { run: vi.fn() },
    rotateRefreshSession: { run: vi.fn() },
    revokeRefreshSession: { run: vi.fn() },
    createPasswordReset: { run: vi.fn() },
    findActivePasswordReset: { run: vi.fn() },
    markPasswordResetUsed: { run: vi.fn() },
    // Articles
    createArticle: { run: vi.fn() },
    insertMedia: { run: vi.fn() },
    findArticleByIdAndAuthor: { run: vi.fn() },
    findArticlesMany: { run: vi.fn() },
    updateArticle: { run: vi.fn() },
    deleteMediaByIds: { run: vi.fn() },
    deleteArticleById: { run: vi.fn() },
    findMediaKeysByArticles: { run: vi.fn() },
    deleteArticlesMany: { run: vi.fn() },
    updateArticleText: { run: vi.fn() },
};

export const mockS3 = {
    uploadToS3: vi.fn<(file: Express.Multer.File, folder?: string) => Promise<string>>(),
    getMediaUrl: vi.fn<(key: string) => Promise<string>>(),
    deleteFromS3: vi.fn<(keys: string[]) => Promise<void>>(),
};
