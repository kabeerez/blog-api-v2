import { z } from 'zod'

export const userSchema = z.object({
    email: z.email("Invalid email"),
    name: z.string("Name is required"),
    bio: z.string().optional(),
    password: z.string().min(5, "Password must be atleast 5 characters")
    // article: relation field omitted — use z.lazy() if needed
})

export const registerSchema = z.object({
    body: userSchema
});

export type RegisterInput = z.infer<typeof registerSchema>;

export const loginSchema = z.object({
    body: userSchema.pick({
        email: true, password: true
    })
})

export type LoginInput = z.infer<typeof loginSchema>;

export const changePasswordSchema = z.object({
    body: z.object({
        oldPassword: z.string().min(5, "Password must be atleast 5 characters"),
        newPassword: z.string().min(5, "New password must be atleast 5 characters")
    })
})

export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;

export const resetPasswordSchema = z.object({
    body: z.object({
        token: z.string().min(32, "Invalid token"),
        newPassword: z.string().min(5, "New password must be atleast 5 characters")
    })
})

export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>