import type { ErrorRequestHandler } from "express";
import z, { ZodError } from "zod";

export const errorHandler: ErrorRequestHandler = (err, _req, res, next) => {
    if (err instanceof ZodError) {
        return res.status(400).json({
            success: false,
            message: 'Validation failed',
            errors: z.flattenError(err),
        })
    }
    console.error(err)
    return res.status(500).json({ success: false, message: "Internal Server error" })
}