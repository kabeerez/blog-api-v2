import type { RequestHandler } from "express";
import { verifyToken } from "../utils/token.utils.ts";
import env from "../../config/env.ts";

export const authenticate: RequestHandler = async (req, res, next) => {
    const authHeader = req.get("authorization")
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(400).json({ success: false, message: "Unauthorized" })
    }

    const token = authHeader.split(' ')[1]
    if (!token)
        return res.status(400).json({ success: false, message: "Unauthorized" })

    const decoded = verifyToken(token, env.JWT_SECRET || 'secret')

    if (!decoded)
        return res.status(400).json({ success: false, message: "Unauthorized" })
    res.locals.userId = decoded.id

    next()
}