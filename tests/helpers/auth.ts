import jwt from 'jsonwebtoken';
import { signJwt } from '../../src/utils/token.utils.ts';

export const TEST_JWT_SECRET = process.env.JWT_SECRET!;

export function createAccessToken(userId = 1): string {
    return signJwt({ id: userId }, TEST_JWT_SECRET);
}

export function createAuthHeader(userId = 1): string {
    return `Bearer ${createAccessToken(userId)}`;
}

export function createExpiredToken(userId = 1): string {
    return jwt.sign({ id: userId }, TEST_JWT_SECRET, { expiresIn: -10 });
}

export function extractRefreshToken(setCookieHeader: string[] | string | undefined): string | undefined {
    const cookies = Array.isArray(setCookieHeader)
        ? setCookieHeader
        : setCookieHeader
            ? [setCookieHeader]
            : [];

    for (const cookie of cookies) {
        const match = cookie.match(/refresh-token=([^;]+)/);
        if (match?.[1]) {
            return match[1];
        }
    }

    return undefined;
}
