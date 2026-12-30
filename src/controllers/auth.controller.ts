import { compare, hash } from "bcrypt-ts";
import type { Request, RequestHandler, Response } from "express";
import env from "../../config/env.ts";
import db, { withTransaction } from "../lib/db.ts";
import createPasswordReset from "../queries/auth/create_password_reset.sql";
import findActivePasswordReset from "../queries/auth/find_active_password_reset.sql";
import markPasswordResetUsed from "../queries/auth/mark_password_reset_used.sql";
import createUser from "../queries/users/create.sql";
import findUserByEmail from "../queries/users/find_by_email.sql";
import findUserById from "../queries/users/find_by_id.sql";
import updateUserPassword from "../queries/users/update_password.sql";
import type { LoginInput, RegisterInput, ResetPasswordInput } from "../schemas/user.schema.ts";
import { revokeRefreshToken, sendSuccess, setNewRefreshToken, toUtcTimestamp, updateRefreshToken } from "../utils/helpers.ts";
import { generateRefreshToken, hashRefreshToken, signJwt } from "../utils/token.utils.ts";
import { FIFTEEN_MINUTES } from "../utils/constants.ts";
import AppError from "../utils/AppError.ts";

export const register = async (req: Request<{}, {}, RegisterInput['body']>, res: Response) => {
    const { email, name, bio, password } = req.body;

    const userExists = await findUserByEmail.run(db, { email });
    if (userExists) {
        return res.status(409).json({ success: false, message: "Invalid email or password" });
    }

    const passwordHash = await hash(password, 10);
    const user = await createUser.run(db, {
        email,
        passwordHash,
        bio: bio ?? null,
        name,
    });
    const accessToken = signJwt({ id: user.id }, env.JWT_SECRET!);
    await setNewRefreshToken(res, user.id);
    return res.status(201).json({ success: true, ...user, accessToken });
};

export const login: RequestHandler<{}, {}, LoginInput['body']> = async (req, res) => {
    const { email, password } = req.body;

    const user = await findUserByEmail.run(db, { email });

    if (!user)
        return res.status(404).json({ message: "Not found" });

    const isCorrect = await compare(password, user.passwordHash);

    if (!isCorrect)
        return res.status(400).json({ message: "Invalid pass" });
    const { passwordHash, role: _role, ...safeUser } = user;

    const accessToken = signJwt({ id: user.id }, env.JWT_SECRET!);
    await setNewRefreshToken(res, user.id);
    return res.status(200).json({ ...safeUser, accessToken });
};


export const refresh: RequestHandler = async (req, res) => {
    const refreshToken = req.cookies['refresh-token'];
    if (!refreshToken) {
        return res.status(401).json({
            message: "Refresh token missing",
        });
    }

    await updateRefreshToken(res, refreshToken);
};


export const logout: RequestHandler = async (req, res) => {
    const refreshToken = req.cookies['refresh-token'];
    if (!refreshToken) {
        return res.status(401).json({
            message: "Refresh token missing",
        });
    }
    await revokeRefreshToken(res, refreshToken);
};

export const forgotPassword: RequestHandler = async (_req, res) => {
    const { userId } = res.locals;
    const user = await findUserById.run(db, { id: userId });
    if (!user)
        return sendSuccess(res, null, "Reset link sent to email");
    //using refresh token utilities to generate the tokens
    const token = generateRefreshToken();
    await createPasswordReset.run(db, {
        userId: user.id,
        tokenHash: hashRefreshToken(token),
        expiresAt: toUtcTimestamp(new Date(Date.now() + FIFTEEN_MINUTES)),
    });
    // await sendResetMail(user.email, token)
    console.log("forgot pass flow complete", token);
    return sendSuccess(res, null, "Reset link sent to email");
};

export const resetPassword: RequestHandler<{}, {}, ResetPasswordInput['body']> = async (req, res) => {
    const { token, newPassword } = req.body;
    const hashedToken = hashRefreshToken(token);
    const resetToken = await findActivePasswordReset.run(db, { tokenHash: hashedToken });
    if (!resetToken)
        return sendSuccess(res, null, "Invalid or expired token");

    const isMatch = await compare(newPassword, resetToken.passwordHash);
    if (isMatch) {
        throw new AppError("New password cannot be the same as the old one");
    }
    const passwordHash = await hash(newPassword, 10);

    await withTransaction(async (tx) => {
        await updateUserPassword.run(tx, {
            id: resetToken.userId,
            passwordHash,
        });
        await markPasswordResetUsed.run(tx, {
            tokenHash: hashedToken,
            userId: resetToken.userId,
        });
    });

    return sendSuccess(res, null, "Password reset successfully");
};
