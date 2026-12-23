import { compare, hash } from "bcrypt-ts";
import type { Request, RequestHandler, Response } from "express";
import env from "../../config/env.ts";
import db from "../../lib/prisma.ts";
import type { LoginInput, RegisterInput } from "../schemas/user.schema.ts";
import { revokeRefreshToken, setNewRefreshToken, updateRefreshToken } from "../utils/helpers.ts";
import { signJwt } from "../utils/token.utils.ts";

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