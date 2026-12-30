import { defineConfig } from 'vitest/config';
import reylo from 'reylo/vite';

export default defineConfig({
    plugins: [reylo()],
    test: {
        environment: 'node',
        include: ['tests/**/*.test.ts'],
        setupFiles: ['tests/setup.ts'],
        clearMocks: true,
        restoreMocks: true,
        env: {
            // config/env.ts only accepts development | staging | production
            NODE_ENV: 'development',
            PORT: '3000',
            DATABASE_URL: 'postgresql://postgres:postgres@localhost:5432/blog_api_test',
            JWT_SECRET: 'test-jwt-secret-key-that-is-at-least-32-chars-long',
            AWS_REGION: 'us-east-1',
            S3_BUCKET_NAME: 'test-bucket',
            S3_PUBLIC_URL: 'https://cdn.example.com',
        },
    },
});
