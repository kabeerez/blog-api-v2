import type { RequestHandler } from "express";
import type { ChangePasswordInput } from "../schemas/user.schema.ts";
import db from "../../lib/prisma.ts";
import { compare, hash } from "bcrypt-ts";

export const changePassword: RequestHandler<{}, {}, ChangePasswordInput['body']> = async (req, res) => {

    const { userId } = res.locals

    const { oldPassword, newPassword } = req.body;

    const { passwordHash } = await db.user.findUniqueOrThrow({
        where: {
            id: userId
        },
        select: {
            passwordHash: true
        }
    })
    const isPasswordValid = await compare(oldPassword, passwordHash)
    if (!isPasswordValid)
        return res.status(400).json({ success: false, message: "Invalid password" })
    const newPassHash = await hash(newPassword, 10)

    await db.user.update({
        where: {
            id: userId,
        },
        data: {
            passwordHash: newPassHash
        }
    })

    return res.status(200).json({
        success: true, message: "Password changed"
    })
}