import type { Request, RequestHandler } from "express";
import fs from "node:fs";
import type { ArticleCreateInput, ArticlesUpdatedInput, ArticlesUpdateWithBodySchema, ArticleUpdateInput, PaginationInput } from "../schemas/article.schema.ts"
import db from "../../lib/prisma.ts";
import { deleteFromS3, getMediaUrl, uploadToS3 } from "../../lib/s3.ts";
import { Prisma } from "../generated/prisma/client.ts";

type UploadedMediaItem = {
    key: string;
    mimeType: string;
    size: number;
};

type ArticleWithMedia = Prisma.ArticleGetPayload<{
    include: { media: true };
}>;

async function test(req: Request):Promise<void>{

}
function getUploadedFiles(req: Request): Express.Multer.File[] {
    return Array.isArray(req.files) ? req.files : [];
}

async function cleanupTempFiles(files: Express.Multer.File[]): Promise<void> {
    await Promise.allSettled(
        files
            .filter((file) => Boolean(file.path))
            .map((file) => fs.promises.unlink(file.path)),
    );
}

async function uploadMediaFiles(files: Express.Multer.File[]): Promise<UploadedMediaItem[]> {
    const uploaded: UploadedMediaItem[] = [];
    try {
        for (const file of files) {
            const key = await uploadToS3(file, "articles");
            uploaded.push({
                key,
                mimeType: file.mimetype,
                size: file.size,
            });
        }
        return uploaded;
    } catch (error) {
        if (uploaded.length > 0) {
            await deleteFromS3(uploaded.map((item) => item.key)).catch(() => undefined);
        }
        throw error;
    } finally {
        await cleanupTempFiles(files);
    }
}

async function formatArticleWithMedia(article: ArticleWithMedia) {
    const media = await Promise.all(
        article.media.map(async (item) => ({
            id: item.id,
            key: item.key,
            mimeType: item.mimeType,
            size: item.size,
            url: await getMediaUrl(item.key),
            createdAt: item.createdAt,
        })),
    );

    return {
        ...article,
        media,
    };
}

export const createArticle: RequestHandler<{}, {}, ArticleCreateInput["body"]> = async (req, res) => {
    const { text, title } = req.body;
    const { userId } = res.locals;
    const files = getUploadedFiles(req);
    const uploadedMedia = await uploadMediaFiles(files);

    try {
        const article = await db.article.create({
            data: {
                title,
                text,
                authorId: userId,
                ...(uploadedMedia.length > 0 ? { media: { create: uploadedMedia } } : {}),
            },
            include: { media: true },
        });

        return res.status(201).json({
            success: true,
            message: "Article created",
            article: await formatArticleWithMedia(article),
        });
    } catch (error) {
        if (uploadedMedia.length > 0) {
            await deleteFromS3(uploadedMedia.map((item) => item.key)).catch(() => undefined);
        }
        throw error;
    }
}

export const updateArticle: RequestHandler<ArticleUpdateInput['params'], {}, ArticleUpdateInput['body']> = async (req, res, next) => {
    const { title, text, deleteMediaIds } = req.body;
    const id = Number(req.params.id);
    const { userId } = res.locals;
    const files = getUploadedFiles(req);

    const existing = await db.article.findFirst({
        where: { id, authorId: userId },
        include: { media: true },
    });

    if (!existing) {
        await cleanupTempFiles(files);
        return res.status(404).json({
            success: false,
            message: 'Article not found',
        });
    }

    const uploadedMedia = await uploadMediaFiles(files);
    const deleteIdSet = new Set(deleteMediaIds ?? []);
    const mediaToDelete = existing.media.filter((item) => deleteIdSet.has(item.id));
    const mediaIdsToDelete = mediaToDelete.map((item) => item.id);

    const updateData: Prisma.ArticleUpdateInput = {};
    if (title !== undefined) updateData.title = title;
    if (text !== undefined) updateData.text = text;
    if (mediaIdsToDelete.length > 0 || uploadedMedia.length > 0) {
        updateData.media = {
            ...(mediaIdsToDelete.length > 0 ? { deleteMany: { id: { in: mediaIdsToDelete } } } : {}),
            ...(uploadedMedia.length > 0 ? { create: uploadedMedia } : {}),
        };
    }

    try {
        const article = await db.article.update({
            where: { id },
            data: updateData,
            include: { media: true },
        });

        if (mediaToDelete.length > 0) {
            await deleteFromS3(mediaToDelete.map((item) => item.key)).catch((err) => {
                console.error("Failed to delete old S3 media:", err);
            });
        }

        return res.status(200).json({
            success: true,
            message: "updated",
            article: await formatArticleWithMedia(article),
        });
    } catch (error) {
        if (uploadedMedia.length > 0) {
            await deleteFromS3(uploadedMedia.map((item) => item.key)).catch(() => undefined);
        }
        next(error);
    }
}

export const deleteArticle: RequestHandler<ArticleUpdateInput['params']> = async (req, res, next) => {
    const id = Number(req.params.id);
    const { userId } = res.locals;

    try {
        const existing = await db.article.findFirst({
            where: { id, authorId: userId },
            include: { media: { select: { key: true } } },
        });

        if (!existing) {
            return res.status(404).json({
                success: false,
                message: 'Article not found',
            });
        }

        await db.article.delete({
            where: { id },
        });

        if (existing.media.length > 0) {
            await deleteFromS3(existing.media.map((item) => item.key)).catch((err) => {
                console.error("Failed to delete S3 media:", err);
            });
        }

        return res.status(200).json({ success: true, message: 'done' });
    } catch (error) {
        next(error);
    }
}

export const deleteArticles: RequestHandler<{}, {}, ArticlesUpdatedInput['body']> = async (req, res) => {
    const ids = req.body;
    const { userId } = res.locals;

    const existing = await db.article.findMany({
        where: { authorId: userId, id: { in: ids } },
        include: { media: { select: { key: true } } },
    });

    const { count } = await db.article.deleteMany({
        where: { authorId: userId, id: { in: ids } },
    });

    const keysToDelete = existing.flatMap((article) => article.media.map((item) => item.key));
    if (keysToDelete.length > 0) {
        await deleteFromS3(keysToDelete).catch((err) => {
            console.error("Failed to delete S3 media:", err);
        });
    }

    const status = count > 0 ? 200 : 404;
    const message = count > 0 ? "Deleted" : "Article not found";
    return res.status(status).json({ message });
}

export const updateArticles: RequestHandler<{}, {}, ArticlesUpdateWithBodySchema['body']> = async (req, res) => {
    const articles = req.body;
    const { userId } = res.locals;
    for (const article of articles) {
        await db.article.update({
            where: { authorId: userId, id: article.id },
            data: { text: article.text },
        });
    }

    return res.status(200).json({ message: 'Done' });
}

export const getArticles: RequestHandler<{}, {}, {}, PaginationInput['query']> = async (req, res) => {
    const { userId } = res.locals;
    let { page, limit, search } = req.query;
    if (page == undefined) page = 1;
    if (limit == undefined) limit = 10;

    const where: Prisma.ArticleWhereInput = { authorId: userId };
    if (search) {
        where.title = { contains: search, mode: 'insensitive' };
    }

    const articles = await db.article.findMany({
        where,
        take: Number(limit),
        skip: (page - 1) * limit,
        include: { media: true },
    });

    const articlesWithUrls = await Promise.all(articles.map(formatArticleWithMedia));
    return res.status(200).json({ success: true, message: "Articles found", articles: articlesWithUrls });
}

export const getArticle: RequestHandler<ArticleUpdateInput['params']> = async (req, res) => {
    const { userId } = res.locals;
    const id = Number(req.params.id);

    const article = await db.article.findFirst({
        where: {
            authorId: userId,
            id,
        },
        include: { media: true },
    });

    if (!article) {
        return res.status(404).json({ success: false, message: "Article not found" });
    }

    return res.status(200).json({
        success: true,
        message: "Article found",
        article: await formatArticleWithMedia(article),
    });
}
