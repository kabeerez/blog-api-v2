import { z } from 'zod';

const envSchema = z.object({
    NODE_ENV: z.enum(['development', 'staging', 'production']).default('development'),
    PORT: z.coerce.number().int().positive().max(65535).default(3000),
    DATABASE_URL: z.url(),
    JWT_SECRET: z.string().min(32, "JWT_SECRET must be atleast 32 characters.").optional(),
    AWS_REGION: z.string().min(1).optional(),
    AWS_ACCESS_KEY_ID: z.string().min(1).optional(),
    AWS_SECRET_ACCESS_KEY: z.string().min(1).optional(),
    S3_BUCKET_NAME: z.string().min(1).optional(),
    S3_ENDPOINT: z.url().optional(),
    S3_PUBLIC_URL: z.url().optional(),
})

const parsed = envSchema.safeParse(process.env)

if (!parsed.success) {
    console.dir(z.flattenError(parsed.error), { depth: Infinity })
    process.exit(1)
}

const env = parsed.data;
export default env;
export type Env = z.infer<typeof envSchema>