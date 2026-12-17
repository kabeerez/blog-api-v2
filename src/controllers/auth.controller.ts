import { compare, hash } from "bcrypt-ts";
import type { Request, RequestHandler, Response } from "express";
import db from "../../lib/prisma.ts";
import type { LoginInput, RegisterInput } from "../schemas/user.schema.ts";
import { signJwt } from "../utils/jwt.utils.ts";
import env from "../../config/env.ts";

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
    const token = signJwt({ id: user.id, }, env.JWT_SECRET!)

    return res.status(201).json({ success: true, ...user, token })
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
    const token = signJwt({ id: user.id, }, env.JWT_SECRET!)
    return res.status(200).json({ ...safeUser, token })
}

