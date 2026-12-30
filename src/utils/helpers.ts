import { type Response } from "express";
import env from "../../config/env.ts";
import db from "../lib/db.ts";
import createRefreshSession from "../queries/auth/create_refresh_session.sql";
import findRefreshSessionByHash from "../queries/auth/find_refresh_session_by_hash.sql";
import revokeRefreshSession from "../queries/auth/revoke_refresh_session.sql";
import rotateRefreshSession from "../queries/auth/rotate_refresh_session.sql";
import { SEVEN_DAYS, type ApiResponse } from "./constants.ts";
import { generateRefreshToken, hashRefreshToken, signJwt } from "./token.utils.ts";

export const toUtcTimestamp = (date: Date): string =>
    date.toISOString().replace("Z", "");

const isUtcTimestampExpired = (timestamp: string): boolean => {
    const normalized = timestamp.endsWith("Z") ? timestamp : `${timestamp}Z`;
    return Date.parse(normalized) <= Date.now();
};

export const setNewRefreshToken = async (res: Response, userId: number) => {
    const refreshToken = generateRefreshToken();

    const refreshExpiresAt = toUtcTimestamp(new Date(Date.now() + SEVEN_DAYS));
    await createRefreshSession.run(db, {
        userId,
        tokenHash: hashRefreshToken(refreshToken),
        expiresAt: refreshExpiresAt,
    });

    return res.cookie('refresh-token', refreshToken, {
        httpOnly: true,
        secure: env.NODE_ENV === 'production' ? true : false,
        sameSite: 'lax',
        maxAge: SEVEN_DAYS,
    });
};

export const updateRefreshToken = async (res: Response, refreshToken: string) => {
    const tokenHash = hashRefreshToken(refreshToken);
    const session = await findRefreshSessionByHash.run(db, { tokenHash });

    if (!session || session.revokedAt || isUtcTimestampExpired(session.expiresAt)) {
        return res.status(401).json({
            message: "Invalid or expired refresh token",
        });
    }

    // new refresh token for rotating with the current one
    const newRefreshToken = generateRefreshToken();
    const refreshExpiresAt = toUtcTimestamp(new Date(Date.now() + SEVEN_DAYS));
    const updated = await rotateRefreshSession.run(db, {
        id: session.id,
        tokenHash,
        newTokenHash: hashRefreshToken(newRefreshToken),
        expiresAt: refreshExpiresAt,
    });
    if (updated.count !== 1)
        return res.status(401).json({
            success: false, message: "Refresh token already used or is invalid" // because if two concurrent requests come one would be able to update the db record for session but the other one will wait due to db lock, when the lock frees up it will not be able to match and update the record as the refreshToken hash was just updated by previous request. So in that case we return invalid instead of returning new accessToken and rotating the current refresh token
        });

    const accessToken = signJwt({ id: session.userId }, env.JWT_SECRET!);

    return res.cookie('refresh-token', newRefreshToken, {
        httpOnly: true,
        secure: env.NODE_ENV === 'production' ? true : false,
        sameSite: 'lax',
        maxAge: SEVEN_DAYS,
    }).status(200).json({
        success: true, accessToken,
    });
};

export const revokeRefreshToken = async (res: Response, refreshToken: string) => {
    const tokenHash = hashRefreshToken(refreshToken);
    const session = await findRefreshSessionByHash.run(db, { tokenHash });

    if (!session || session.revokedAt || isUtcTimestampExpired(session.expiresAt)) {
        return res.status(401).json({
            message: "Invalid or expired refresh token",
        });
    }
    await revokeRefreshSession.run(db, {
        id: session.id,
        tokenHash,
    });
    return res.clearCookie('refresh-token').status(200).json({
        success: true, message: "Revoked"
    });
};


export const sendSuccess = <T>(res: Response<ApiResponse<T>>, data: T, message = 'success', statusCode = 200) => {
    return res.status(statusCode).json({
        success: true, message, data
    });
};
