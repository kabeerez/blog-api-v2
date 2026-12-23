import type { RequestHandler } from "express";
import type { ChangePasswordInput } from "../schemas/user.schema.ts";
import db from "../../lib/prisma.ts";
import { compare, hash } from "bcrypt-ts";
import AppError from "../utils/AppError.ts";
import { sendSuccess } from "../utils/helpers.ts";

export const changePassword: RequestHandler<{}, {}, ChangePasswordInput['body']> = async (req, res) => {

    const { userId } = res.locals

    const { oldPassword, newPassword } = req.body;

    if (oldPassword === newPassword) {
        throw new AppError("New and old password cannot be same")
    }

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
        throw new AppError("Invalid Password. please enter correct one")
    const newPassHash = await hash(newPassword, 10)

    await db.user.update({
        where: {
            id: userId,
        },
        data: {
            passwordHash: newPassHash
        }
    })

    return sendSuccess(res, null, "Password updated")
}