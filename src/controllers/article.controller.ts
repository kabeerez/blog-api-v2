import type { Request, RequestHandler } from "express";
import fs from "node:fs";
import db, { withTransaction } from "../lib/db.ts";
import { deleteFromS3, getMediaUrl, uploadToS3 } from "../lib/s3.ts";
import createArticleQuery from "../queries/articles/create.sql";
import deleteArticleById from "../queries/articles/delete_by_id.sql";
import deleteArticlesMany from "../queries/articles/delete_many.sql";
import deleteMediaByIds from "../queries/articles/delete_media_by_ids.sql";
import findArticleByIdAndAuthor, { type Row as ArticleRow } from "../queries/articles/find_by_id_and_author.sql";
import findArticlesMany from "../queries/articles/find_many.sql";
import findMediaKeysByArticles from "../queries/articles/find_media_keys_by_articles.sql";
import insertMedia from "../queries/articles/insert_media.sql";
import updateArticleQuery from "../queries/articles/update.sql";
import updateArticleText from "../queries/articles/update_text.sql";
import type { ArticleCreateInput, ArticlesUpdatedInput, ArticlesUpdateWithBodySchema, ArticleUpdateInput, PaginationInput } from "../schemas/article.schema.ts";

type UploadedMediaItem = {
    key: string;
    mimeType: string;
    size: number;
};

type ArticleWithMedia = ArticleRow;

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
        const article = await withTransaction(async (tx) => {
            const created = await createArticleQuery.run(tx, {
                title,
                text,
                authorId: userId,
            });
            const media = uploadedMedia.length > 0
                ? await insertMedia.run(tx, {
                    articleId: created.id,
                    media: uploadedMedia,
                })
                : [];
            return { ...created, media };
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
};

export const updateArticle: RequestHandler<ArticleUpdateInput['params'], {}, ArticleUpdateInput['body']> = async (req, res, next) => {
    const { title, text, deleteMediaIds } = req.body;
    const id = Number(req.params.id);
    const { userId } = res.locals;
    const files = getUploadedFiles(req);

    const existing = await findArticleByIdAndAuthor.run(db, { id, authorId: userId });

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

    try {
        const article = await withTransaction(async (tx) => {
            if (title !== undefined || text !== undefined) {
                await updateArticleQuery.run(tx, {
                    id,
                    authorId: userId,
                    title: title ?? null,
                    text: text ?? null,
                });
            }
            if (mediaIdsToDelete.length > 0) {
                await deleteMediaByIds.run(tx, {
                    articleId: id,
                    ids: mediaIdsToDelete,
                });
            }
            if (uploadedMedia.length > 0) {
                await insertMedia.run(tx, {
                    articleId: id,
                    media: uploadedMedia,
                });
            }
            return findArticleByIdAndAuthor.run(tx, { id, authorId: userId });
        });

        if (!article) {
            if (uploadedMedia.length > 0) {
                await deleteFromS3(uploadedMedia.map((item) => item.key)).catch(() => undefined);
            }
            return res.status(404).json({
                success: false,
                message: 'Article not found',
            });
        }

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
};

export const deleteArticle: RequestHandler<ArticleUpdateInput['params']> = async (req, res, next) => {
    const id = Number(req.params.id);
    const { userId } = res.locals;

    try {
        const existing = await findArticleByIdAndAuthor.run(db, { id, authorId: userId });

        if (!existing) {
            return res.status(404).json({
                success: false,
                message: 'Article not found',
            });
        }

        await deleteArticleById.run(db, { id, authorId: userId });

        if (existing.media.length > 0) {
            await deleteFromS3(existing.media.map((item) => item.key)).catch((err) => {
                console.error("Failed to delete S3 media:", err);
            });
        }

        return res.status(200).json({ success: true, message: 'done' });
    } catch (error) {
        next(error);
    }
};

export const deleteArticles: RequestHandler<{}, {}, ArticlesUpdatedInput['body']> = async (req, res) => {
    const ids = req.body;
    const { userId } = res.locals;

    const existingMedia = await findMediaKeysByArticles.run(db, { authorId: userId, ids });
    const { count } = await deleteArticlesMany.run(db, { authorId: userId, ids });

    const keysToDelete = existingMedia.map((item) => item.key);
    if (keysToDelete.length > 0) {
        await deleteFromS3(keysToDelete).catch((err) => {
            console.error("Failed to delete S3 media:", err);
        });
    }

    const status = count > 0 ? 200 : 404;
    const message = count > 0 ? "Deleted" : "Article not found";
    return res.status(status).json({ message });
};

export const updateArticles: RequestHandler<{}, {}, ArticlesUpdateWithBodySchema['body']> = async (req, res) => {
    const articles = req.body;
    const { userId } = res.locals;
    for (const article of articles) {
        await updateArticleText.run(db, {
            authorId: userId,
            id: article.id,
            text: article.text,
        });
    }

    return res.status(200).json({ message: 'Done' });
};

export const getArticles: RequestHandler<{}, {}, {}, PaginationInput['query']> = async (req, res) => {
    const { userId } = res.locals;
    let { page, limit, search } = req.query;
    if (page == undefined) page = 1;
    if (limit == undefined) limit = 10;

    const articles = await findArticlesMany.run(db, {
        authorId: userId,
        search: search ?? null,
        limit: Number(limit),
        offset: (page - 1) * limit,
    });

    const articlesWithUrls = await Promise.all(articles.map(formatArticleWithMedia));
    return res.status(200).json({ success: true, message: "Articles found", articles: articlesWithUrls });
};

export const getArticle: RequestHandler<ArticleUpdateInput['params']> = async (req, res) => {
    const { userId } = res.locals;
    const id = Number(req.params.id);

    const article = await findArticleByIdAndAuthor.run(db, {
        authorId: userId,
        id,
    });

    if (!article) {
        return res.status(404).json({ success: false, message: "Article not found" });
    }

    return res.status(200).json({
        success: true,
        message: "Article found",
        article: await formatArticleWithMedia(article),
    });
};
