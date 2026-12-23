import type { RequestHandler } from "express";
import db from "../../lib/prisma.ts";
import { Prisma } from "../generated/prisma/client.ts";
import type { ArticleCreateInput, ArticlesUpdatedInput, ArticlesUpdateWithBodySchema, ArticleUpdateInput, PaginationInput } from "../schemas/article.schema.ts";

export const createArticle: RequestHandler<{}, {}, ArticleCreateInput["body"]> = async (req, res) => {
    const { text, title } = req.body
    const { userId } = res.locals
    const article = await db.article.create({
        data: {
            title,
            text, authorId: userId
        }
    })
    
    return res.status(201).json({ success: true, message: "Article created", article })
}


export const updateArticle: RequestHandler<ArticleUpdateInput['params'], {}, ArticleUpdateInput['body']> = async (req, res, next) => {
    const { text } = req.body;
    const id = Number(req.params.id)
    const { userId } = res.locals

    try {
        const article = await db.article.update({
            where: { id, authorId: userId },
            data: {
                text
            },
            select: {
                id: true, text: true
            }
        })
        return res.status(200).json({ success: true, message: "updated", article })
    } catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025') {
            return res.status(404).json({
                success: false,
                message: 'Article not found'
            });
        }

        next(error);
    }
}
export const deleteArticle: RequestHandler<ArticleUpdateInput['params']> = async (req, res, next) => {
    const id = Number(req.params.id)
    const { userId } = res.locals
    try {

        await db.article.delete({
            where: { id, authorId: userId }
        })
        return res.status(200).json({ success: true, message: 'done' })

    } catch (error) {
        if (
            error instanceof Prisma.PrismaClientKnownRequestError &&
            error.code === 'P2025'
        ) {
            return res.status(404).json({
                success: false,
                message: 'Article not found'
            });
        }

        next(error);
    }
}

export const deleteArticles: RequestHandler<{}, {}, ArticlesUpdatedInput['body']> = async (req, res, next) => {
    const ids = req.body;
    const { userId } = res.locals
    const { count } = await db.article.deleteMany({
        where: { authorId: userId, id: { in: ids } }
    })
    const status = count > 0 ? 200 : 404
    const message = count > 0 ? "Deleted" : "Article not found"
    return res.status(status).json({ message })
}

export const updateArticles: RequestHandler<{}, {}, ArticlesUpdateWithBodySchema['body']> = async (req, res, next) => {
    const articles = req.body;
    const { userId } = res.locals
    for (const article of articles) {
        await db.article.update({
            where: { authorId: userId, id: article.id },
            data: { text: article.text }
        })
    }

    const status = 200
    const message = 'Done'
    return res.status(status).json({ message })
}

export const getArticles: RequestHandler<{}, {}, {}, PaginationInput['query']> = async (req, res) => {
    const { userId } = res.locals
    let { page, limit, search } = req.query
    if (page == undefined) page = 1;
    if (limit == undefined) limit = 10;
    console.log(page, limit)
    const where:Prisma.ArticleWhereInput = {authorId: userId}
    //search on title
    if(search){
        where.title = {contains:search, mode:'insensitive'}
    }
    const articles = await db.article.findMany({
        where,
        take: Number(limit),
        skip: (page - 1) * limit
    })

    return res.status(200).json({ success: true, message: "Articles found", articles })
}


export const getArticle: RequestHandler<ArticleUpdateInput['params']> = async (req, res) => {
    const { userId } = res.locals
    const id = Number(req.params.id)

    const article = await db.article.findUnique({
        where: {
            authorId: userId,
            id
        },
    })
    return res.status(200).json({ success: true, message: "Article found", article })
}