import { beforeEach, vi } from 'vitest';
import { mockS3, mockTx, mockWithTransaction } from './helpers/mocks.ts';

vi.mock('../src/lib/db.ts', async () => {
    const { mockDb: db, mockWithTransaction: withTransaction } = await import('./helpers/mocks.ts');
    return { default: db, withTransaction };
});

vi.mock('../src/queries.ts', async () => {
    const { mockQueries } = await import('./helpers/mocks.ts');
    return mockQueries;
});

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
