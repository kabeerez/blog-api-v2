import type { RequestHandler } from "express";
import z from "zod";

const validate = <T extends z.ZodType>(schema: T): RequestHandler => {
    return (req, res, next) => {
        try {
            schema.parse({
                body: req.body, query: req.query, params: req.params
            })
            next();
        } catch (e: any) {
            return res.status(400).send(z.flattenError(e))
        }
    }

}

export default validate