import { type Response } from "express";
import env from "../../config/env.ts";
import db from "../../lib/prisma.ts";
import { SEVEN_DAYS, type ApiResponse } from "./constants.ts";
import { generateRefreshToken, hashRefreshToken, signJwt } from "./token.utils.ts";

export const setNewRefreshToken = async (res: Response, userId: number) => {
    const refreshToken = generateRefreshToken()

    const refreshExpiresAt = new Date(Date.now() + SEVEN_DAYS)
    await db.refreshSession.create({
        data: {
            userId, tokenHash: hashRefreshToken(refreshToken), expiresAt: refreshExpiresAt
        },
    })

    return res.cookie('refresh-token', refreshToken, {
        httpOnly: true,
        secure: env.NODE_ENV === 'production' ? true : false,
        sameSite: 'lax',
        maxAge: SEVEN_DAYS,
    })
}

export const updateRefreshToken = async (res: Response, refreshToken: string) => {
    const tokenHash = hashRefreshToken(refreshToken)
    const session = await db.refreshSession.findUnique({
        where: { tokenHash }
    })

    if (!session || session.revokedAt || session.expiresAt <= new Date()) {
        return res.status(401).json({
            message: "Invalid or expired refresh token",
        });
    }

    // new refresh token for rotating with the current one
    const newRefreshToken = generateRefreshToken()
    const refreshExpiresAt = new Date(Date.now() + SEVEN_DAYS)
    const updated = await db.refreshSession.updateMany({
        where: {
            id: session.id,
            tokenHash, revokedAt: null, expiresAt: { gt: new Date() }
        },
        data: {
            tokenHash: hashRefreshToken(newRefreshToken), expiresAt: refreshExpiresAt
        }
    })
    if (updated.count !== 1)
        return res.status(401).json({
            success: false, message: "Refresh token already used or is invalid" // because if two concurrent requests come one would be able to update the db record for session but the other one will wait due to db lock, when the lock frees up it will not be able to match and update the record as the refreshToken hash was just updated by previous request. So in that case we return invalid instead of returning new accessToken and rotating the current refresh token
        })

    const accessToken = signJwt({ id: session.userId }, env.JWT_SECRET!)

    return res.cookie('refresh-token', newRefreshToken, {
        httpOnly: true,
        secure: env.NODE_ENV === 'production' ? true : false,
        sameSite: 'lax',
        maxAge: SEVEN_DAYS,
    }).status(200).json({
        success: true, accessToken,
    })
}

export const revokeRefreshToken = async (res: Response, refreshToken: string) => {
    const tokenHash = hashRefreshToken(refreshToken)
    const session = await db.refreshSession.findUnique({
        where: { tokenHash }
    })

    if (!session || session.revokedAt || session.expiresAt <= new Date()) {
        return res.status(401).json({
            message: "Invalid or expired refresh token",
        });
    }
    await db.refreshSession.updateMany({
        where: {
            id: session.id,
            tokenHash, revokedAt: null, expiresAt: { gt: new Date() }
        },
        data: {
            revokedAt: new Date()
        }
    })
    return res.clearCookie('refresh-token').status(200).json({
        success: true, message: "Revoked"
    })
}


export const sendSuccess = <T>(res: Response, data: T, message = 'success', statusCode = 200) => {
    return res.status(statusCode).json({
        success: true, message, data
    } satisfies ApiResponse<T>);
}