import { z } from 'zod';
const envSchema = z.object({
    NODE_ENV: z.enum(['development', 'staging', 'production']).default('development'),
    PORT: z.int().positive().default(3000),
    DATABASE_URL: z.url(),
    JWT_SECRET: z.string().min(32, "JWT_SECRET must be atleast 32 characters."),
});
const parsed = envSchema.safeParse(envSchema);
if (!parsed.success) {
    console.log(z.treeifyError(parsed.error));
    process.exit(1);
}
//# sourceMappingURL=env.js.map