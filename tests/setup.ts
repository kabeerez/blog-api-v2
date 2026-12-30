import { beforeEach, vi } from 'vitest';
import { mockDb, mockS3 } from './helpers/mocks.ts';

vi.mock('../src/lib/prisma.ts', async () => {
    const { mockDb: db } = await import('./helpers/mocks.ts');
    return { default: db };
});

vi.mock('../src/lib/s3.ts', async () => {
    const { mockS3: s3 } = await import('./helpers/mocks.ts');
    return s3;
});

beforeEach(() => {
    vi.clearAllMocks();

    mockDb.$transaction.mockImplementation(async (operations: Array<Promise<unknown>>) =>
        Promise.all(operations),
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
