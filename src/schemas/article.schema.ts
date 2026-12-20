import { z } from 'zod';

export const articleSchema = z.object({
    title: z.string().trim().min(1, 'Article title is required'),
    text: z.string().trim().min(1, 'Article text is required')
});

export const articleCreateSchema = z.object({
    body: articleSchema
})
export type ArticleCreateInput = z.infer<typeof articleCreateSchema>

const deleteMediaIdsSchema = z.preprocess((val) => {
    if (val === undefined || val === null || val === '') return undefined;
    if (typeof val === 'string') {
        const trimmed = val.trim();
        if (trimmed.startsWith('[')) {
            try {
                return JSON.parse(trimmed);
            } catch {
                return val;
            }
        }
        return [trimmed];
    }
    return val;
}, z.array(z.coerce.number().int().positive()).optional());

export const articleUpdateSchema = z.object({
    body: z.object({
        title: z.string().trim().min(1, 'Article title is required').optional(),
        text: z.string().trim().min(1, 'Article text is required').optional(),
        deleteMediaIds: deleteMediaIdsSchema,
    }),
    params: z.object({
        id: z.string().regex(/^\d+$/, 'Invalid article id'),
    })
})

export type ArticleUpdateInput = z.infer<typeof articleUpdateSchema>

export const articleDeleteSchema = articleUpdateSchema.pick({ params: true })


export const articlesUpdatedSchema = z.object({
    body: z.array(z.int().positive()).min(1)
});

export type ArticlesUpdatedInput = z.infer<typeof articlesUpdatedSchema>

export const articlesUpdateWithBodySchema = z.object({
    body: z.array(
        z.object({
            id: z.int().positive(),
            text: z.string("Text must be string").trim().min(1, "Text cannot be empty")
        })
    ).min(1)

});

export type ArticlesUpdateWithBodySchema = z.infer<typeof articlesUpdateWithBodySchema>

export const paginationSchema = z.object({
    query: z.object({
        page: z.coerce.number().int().positive().optional(),
        limit: z.coerce.number().int().positive().optional(),
        search: z.string().optional()
    })
})
export type PaginationInput = z.infer<typeof paginationSchema>