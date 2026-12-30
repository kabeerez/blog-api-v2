import { compare, hash } from "bcrypt-ts";
import type { RequestHandler } from "express";
import db from "../lib/db.ts";
import findUserById from "../queries/users/find_by_id.sql";
import updateUserPassword from "../queries/users/update_password.sql";
import type { ChangePasswordInput } from "../schemas/user.schema.ts";
import AppError from "../utils/AppError.ts";
import { sendSuccess } from "../utils/helpers.ts";

export const changePassword: RequestHandler<{}, {}, ChangePasswordInput['body']> = async (req, res) => {
    const { userId } = res.locals;

    const { oldPassword, newPassword } = req.body;

    if (oldPassword === newPassword) {
        throw new AppError("New and old password cannot be same");
    }

    const user = await findUserById.run(db, { id: userId });
    if (!user) {
        throw new AppError("User not found", 404);
    }

    const isPasswordValid = await compare(oldPassword, user.passwordHash);
    if (!isPasswordValid)
        throw new AppError("Invalid Password. please enter correct one");
    const newPassHash = await hash(newPassword, 10);

    await updateUserPassword.run(db, {
        id: userId,
        passwordHash: newPassHash,
    });

    return sendSuccess(res, null, "Password updated");
};
