import { z } from 'zod';

const envSchema = z.object({
    NODE_ENV: z.enum(['development', 'staging', 'production']).default('development'),
    PORT: z.coerce.number().int().positive().max(65535).default(3000),
    DATABASE_URL: z.url(),
    JWT_SECRET: z.string().min(32, "JWT_SECRET must be atleast 32 characters.").optional(),
})

const parsed = envSchema.safeParse(process.env)

if (!parsed.success) {
    console.dir(z.flattenError(parsed.error), { depth: Infinity })
    process.exit(1)
}

const env = parsed.data;
export default env;
export type Env = z.infer<typeof envSchema>