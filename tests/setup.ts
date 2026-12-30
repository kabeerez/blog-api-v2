import { beforeEach, vi } from 'vitest';
import { mockS3, mockTx, mockWithTransaction } from './helpers/mocks.ts';

vi.mock('../src/lib/db.ts', async () => {
    const { mockDb: db, mockWithTransaction: withTransaction } = await import('./helpers/mocks.ts');
    return { default: db, withTransaction };
});

// User queries
vi.mock('../src/queries/users/find_by_email.sql', async () => ({
    default: (await import('./helpers/mocks.ts')).mockQueries.findUserByEmail,
}));
vi.mock('../src/queries/users/find_by_id.sql', async () => ({
    default: (await import('./helpers/mocks.ts')).mockQueries.findUserById,
}));
vi.mock('../src/queries/users/create.sql', async () => ({
    default: (await import('./helpers/mocks.ts')).mockQueries.createUser,
}));
vi.mock('../src/queries/users/update_password.sql', async () => ({
    default: (await import('./helpers/mocks.ts')).mockQueries.updateUserPassword,
}));

// Auth queries
vi.mock('../src/queries/auth/create_refresh_session.sql', async () => ({
    default: (await import('./helpers/mocks.ts')).mockQueries.createRefreshSession,
}));
vi.mock('../src/queries/auth/find_refresh_session_by_hash.sql', async () => ({
    default: (await import('./helpers/mocks.ts')).mockQueries.findRefreshSessionByHash,
}));
vi.mock('../src/queries/auth/rotate_refresh_session.sql', async () => ({
    default: (await import('./helpers/mocks.ts')).mockQueries.rotateRefreshSession,
}));
vi.mock('../src/queries/auth/revoke_refresh_session.sql', async () => ({
    default: (await import('./helpers/mocks.ts')).mockQueries.revokeRefreshSession,
}));
vi.mock('../src/queries/auth/create_password_reset.sql', async () => ({
    default: (await import('./helpers/mocks.ts')).mockQueries.createPasswordReset,
}));
vi.mock('../src/queries/auth/find_active_password_reset.sql', async () => ({
    default: (await import('./helpers/mocks.ts')).mockQueries.findActivePasswordReset,
}));
vi.mock('../src/queries/auth/mark_password_reset_used.sql', async () => ({
    default: (await import('./helpers/mocks.ts')).mockQueries.markPasswordResetUsed,
}));

// Article queries
vi.mock('../src/queries/articles/create.sql', async () => ({
    default: (await import('./helpers/mocks.ts')).mockQueries.createArticle,
}));
vi.mock('../src/queries/articles/insert_media.sql', async () => ({
    default: (await import('./helpers/mocks.ts')).mockQueries.insertMedia,
}));
vi.mock('../src/queries/articles/find_by_id_and_author.sql', async () => ({
    default: (await import('./helpers/mocks.ts')).mockQueries.findArticleByIdAndAuthor,
}));
vi.mock('../src/queries/articles/find_many.sql', async () => ({
    default: (await import('./helpers/mocks.ts')).mockQueries.findArticlesMany,
}));
vi.mock('../src/queries/articles/update.sql', async () => ({
    default: (await import('./helpers/mocks.ts')).mockQueries.updateArticle,
}));
vi.mock('../src/queries/articles/delete_media_by_ids.sql', async () => ({
    default: (await import('./helpers/mocks.ts')).mockQueries.deleteMediaByIds,
}));
vi.mock('../src/queries/articles/delete_by_id.sql', async () => ({
    default: (await import('./helpers/mocks.ts')).mockQueries.deleteArticleById,
}));
vi.mock('../src/queries/articles/find_media_keys_by_articles.sql', async () => ({
    default: (await import('./helpers/mocks.ts')).mockQueries.findMediaKeysByArticles,
}));
vi.mock('../src/queries/articles/delete_many.sql', async () => ({
    default: (await import('./helpers/mocks.ts')).mockQueries.deleteArticlesMany,
}));
vi.mock('../src/queries/articles/update_text.sql', async () => ({
    default: (await import('./helpers/mocks.ts')).mockQueries.updateArticleText,
}));

vi.mock('../src/lib/s3.ts', async () => {
    const { mockS3: s3 } = await import('./helpers/mocks.ts');
    return s3;
});

beforeEach(() => {
    vi.clearAllMocks();

    mockWithTransaction.mockImplementation(
        async <T>(fn: (tx: typeof mockTx) => Promise<T>): Promise<T> => fn(mockTx),
    );
    mockS3.uploadToS3.mockImplementation(
        async (file: Express.Multer.File, folder = 'articles') =>
            `${folder}/mock-${file.originalname}`,
    );
    mockS3.getMediaUrl.mockImplementation(
        async (key: string) => `https://cdn.example.com/${key}`,
    );
    mockS3.deleteFromS3.mockResolvedValue(undefined);
});
