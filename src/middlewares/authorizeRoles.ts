import type { RequestHandler } from "express";
import type { Row as UserRow } from "../queries/users/find_by_id.sql";
import AppError from "../utils/AppError.ts";

export type Role = UserRow["role"];

const authorizeRoles = (...allowedRoles: Role[]): RequestHandler => {
    const roles = new Set(allowedRoles);
    return (_req, res, next) => {
        const { userId, role } = res.locals;
        if (!userId)
            throw new AppError("Please login", 401);


        if (!roles.has(role))
            throw new AppError("Unauthorized", 401);
        next();
    };
};

export default authorizeRoles;
