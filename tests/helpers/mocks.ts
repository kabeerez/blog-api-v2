import { vi } from 'vitest';

export const mockDb = {
    user: {
        findUnique: vi.fn(),
        findUniqueOrThrow: vi.fn(),
        create: vi.fn(),
        update: vi.fn(),
    },
    article: {
        create: vi.fn(),
        findFirst: vi.fn(),
        findMany: vi.fn(),
        update: vi.fn(),
        delete: vi.fn(),
        deleteMany: vi.fn(),
    },
    refreshSession: {
        create: vi.fn(),
        findUnique: vi.fn(),
        updateMany: vi.fn(),
    },
    passwordReset: {
        create: vi.fn(),
        findUnique: vi.fn(),
        update: vi.fn(),
    },
    $transaction: vi.fn(async (operations: Array<Promise<unknown>>) => Promise.all(operations)),
};

export const mockS3 = {
    uploadToS3: vi.fn<(file: Express.Multer.File, folder?: string) => Promise<string>>(),
    getMediaUrl: vi.fn<(key: string) => Promise<string>>(),
    deleteFromS3: vi.fn<(keys: string[]) => Promise<void>>(),
};
