import { z } from 'zod';

export const articleSchema = z.object({
    title: z.string().trim().min(1, 'Article title is required'),
    text: z.string().trim().min(1, 'Article text is required')
});

export const articleCreateSchema = z.object({
    body: articleSchema
})
export type ArticleCreateInput = z.infer<typeof articleCreateSchema>

export const articleUpdateSchema = z.object({
    body: articleSchema,
    params: z.object({
        id: z.string(),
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