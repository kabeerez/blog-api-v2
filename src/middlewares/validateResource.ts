import type { RequestHandler } from "express";
import z from "zod";

const validate = <T extends z.ZodType>(schema: T): RequestHandler => {
    return (req, res, next) => {
        try {
            const parsed = schema.parse({
                body: req.body ?? {},
                query: req.query,
                params: req.params
            }) as { body?: unknown };
            if (parsed.body !== undefined) {
                req.body = parsed.body;
            }
            next();
        } catch (e: unknown) {
            if (e instanceof z.ZodError) {
                return res.status(400).send(z.flattenError(e));
            }
            next(e);
        }
    }

}

export default validate