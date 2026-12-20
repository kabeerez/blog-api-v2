import { Router } from "express";
import { createArticle, deleteArticle, deleteArticles, getArticle, getArticles, updateArticle, updateArticles } from "../controllers/article.controller.ts";
import { authenticate } from "../middlewares/authenticateUser.middleware.ts";
import { uploadMedia } from "../middlewares/upload.middleware.ts";
import validate from "../middlewares/validateResource.ts";
import { articleCreateSchema, articleDeleteSchema, articlesUpdatedSchema, articlesUpdateWithBodySchema, articleUpdateSchema, paginationSchema } from "../schemas/article.schema.ts";


const articleRouter = Router();
articleRouter.use(authenticate)

articleRouter.post('/', uploadMedia.array('media', 10), validate(articleCreateSchema), createArticle)

articleRouter.route('/:id')
    .put(uploadMedia.array('media', 10), validate(articleUpdateSchema), updateArticle)
    .delete(validate(articleDeleteSchema), deleteArticle)
    .get(validate(articleDeleteSchema), getArticle)

articleRouter.route('/')
    .delete(validate(articlesUpdatedSchema), deleteArticles)
    .put(validate(articlesUpdateWithBodySchema), updateArticles)
    .get(validate(paginationSchema), getArticles)



export default articleRouter