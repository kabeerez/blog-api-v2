import { Router } from "express";
import { forgotPassword, login, logout, refresh, register, resetPassword } from "../controllers/auth.controller.ts";
import validate from "../middlewares/validateResource.ts";
import { loginSchema, registerSchema, resetPasswordSchema } from "../schemas/user.schema.ts";
import { authenticate } from "../middlewares/authenticateUser.middleware.ts";

const authRouter = Router();

authRouter.post('/register', validate(registerSchema), register)
authRouter.post('/login', validate(loginSchema), login)


authRouter.use(authenticate)

// needs refresh token
authRouter.get('/logout', logout)
authRouter.get('/refresh', refresh)

// needs access token
authRouter.route('/password')
    .get(forgotPassword)
    .post(validate(resetPasswordSchema), resetPassword)

export default authRouter;