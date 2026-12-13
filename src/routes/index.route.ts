import { Router } from "express";
import type { Router as ExpressRouter } from "express";
import userRouter from "./user.routes.ts";

const apiV1Router = Router()

apiV1Router.use('/api/v1', userRouter)

export default apiV1Router