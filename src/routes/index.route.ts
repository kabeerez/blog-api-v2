import { Router } from "express";
import articleRouter from "./article.route.ts";
import userRouter from "./user.routes.ts";

const apiV1Router = Router()

apiV1Router.use('/user', userRouter)
apiV1Router.use('/article', articleRouter)

export default apiV1Router