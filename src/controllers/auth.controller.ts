import { compare, hash } from "bcrypt-ts";
import type { Request, RequestHandler, Response } from "express";
import env from "../../config/env.ts";
import db from "../lib/prisma.ts";
import type { LoginInput, RegisterInput, ResetPasswordInput } from "../schemas/user.schema.ts";
import { revokeRefreshToken, sendSuccess, setNewRefreshToken, updateRefreshToken } from "../utils/helpers.ts";
import { generateRefreshToken, hashRefreshToken, signJwt } from "../utils/token.utils.ts";
import { FIFTEEN_MINUTES } from "../utils/constants.ts";
import { userInfo } from "node:os";
import AppError from "../utils/AppError.ts";

export const register = async (req: Request<{}, {}, RegisterInput['body']>, res: Response) => {
    const { email, name, bio, password } = req.body;

    const userExists = await db.user.findUnique({
        where: { email }
    })
    if (userExists) {
        return res.status(409).json({ success: false, message: "Invalid email or password" })
    }

    const passwordHash = await hash(password, 10)
    const user = await db.user.create({
        data: {
            email, passwordHash, bio, name
        },
        select: {
            email: true, name: true, bio: true, id: true
        }
    })
    const accessToken = signJwt({ id: user.id, }, env.JWT_SECRET!)
    await setNewRefreshToken(res, user.id)
    return res.status(201).json({ success: true, ...user, accessToken })
}

export const login: RequestHandler<{}, {}, LoginInput['body']> = async (req, res) => {
    const { email, password } = req.body;

    const user = await db.user.findUnique({
        where: {
            email
        },
        select: {
            id: true, email: true, passwordHash: true, bio: true, name: true
        }
    })

    if (!user)
        return res.status(404).json({ message: "Not found" })

    const isCorrect = await compare(password, user.passwordHash)

    if (!isCorrect)
        return res.status(400).json({ message: "Invalid pass" })
    const { passwordHash, ...safeUser } = user

    const accessToken = signJwt({ id: user.id, }, env.JWT_SECRET!)
    await setNewRefreshToken(res, user.id)
    return res.status(200).json({ ...safeUser, accessToken })
}


export const refresh: RequestHandler = async (req, res) => {
    const refreshToken = req.cookies['refresh-token']
    if (!refreshToken) {
        return res.status(401).json({
            message: "Refresh token missing",
        });
    }

    await updateRefreshToken(res, refreshToken)
}


export const logout: RequestHandler = async (req, res) => {
    const refreshToken = req.cookies['refresh-token']
    if (!refreshToken) {
        return res.status(401).json({
            message: "Refresh token missing",
        });
    }
    revokeRefreshToken(res, refreshToken)
}

export const forgotPassword: RequestHandler = async (req, res) => {
    const { userId } = res.locals
    const user = await db.user.findUnique({
        where: {
            id: userId,
        },
    })
    if (!user)
        return sendSuccess(res, null, "Reset link sent to email")
    //using refresh token utilities to generate the tokens
    const token = generateRefreshToken()
    await db.passwordReset.create({
        data: {
            userId: user.id,
            tokenHash: hashRefreshToken(token),
            expiresAt: new Date(Date.now() + FIFTEEN_MINUTES)
        }
    })
    // await sendResetMail(user.email, token)
    console.log("forgot pass flow complete", token)
    return sendSuccess(res, null, "Reset link sent to email")
}

export const resetPassword: RequestHandler<{}, {}, ResetPasswordInput['body']> = async (req, res) => {
    const { token, newPassword } = req.body
    const hashedToken = hashRefreshToken(token)
    const resetToken = await db.passwordReset.findUnique({
        where: {
            tokenHash: hashedToken,
            usedAt: null,
            expiresAt: {
                gt: new Date()
            }
        },
        include: {
            user: {
                select: {
                    passwordHash: true,
                }
            }
        }
    })
    if (!resetToken)
        return sendSuccess(res, null, "Invalid or expired token")

    const isMatch = await compare(newPassword, resetToken.user.passwordHash)
    if (isMatch) {
        throw new AppError("New password cannot be the same as the old one")
    }
    const passwordHash = await hash(newPassword, 10)

    await db.$transaction([
        db.user.update({
            where: {
                id: resetToken.userId
            },
            data: {
                passwordHash
            }
        }),
        db.passwordReset.update({
            where: {
                tokenHash: hashedToken,
                userId: resetToken.userId,
            },
            data: { usedAt: new Date() }
        })
    ])

    return sendSuccess(res, null, "Password reset successfully")
}