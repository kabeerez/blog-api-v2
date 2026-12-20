import type { ErrorRequestHandler } from "express";
import { MulterError } from "multer";
import z, { ZodError } from "zod";

export const errorHandler: ErrorRequestHandler = (err, _req, res, next) => {
    if (err instanceof ZodError) {
        return res.status(400).json({
            success: false,
            message: 'Validation failed',
            errors: z.flattenError(err),
        })
    }
    if (err instanceof MulterError) {
        return res.status(400).json({
            success: false,
            message: err.message,
        })
    }
    if (err instanceof Error && err.message.startsWith('Unsupported file type:')) {
        return res.status(400).json({
            success: false,
            message: err.message,
        })
    }
    console.error(err)
    return res.status(500).json({ success: false, message: "Internal Server error" })
}