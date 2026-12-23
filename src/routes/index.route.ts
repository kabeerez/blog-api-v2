import { Router } from "express";
import articleRouter from "./article.route.ts";
import userRouter from "./user.routes.ts";
import authRouter from "./auth.route.ts";

const apiV1Router = Router()

apiV1Router.use('/auth', authRouter)
apiV1Router.use('/user', userRouter)
apiV1Router.use('/article', articleRouter)

export default apiV1Router