import { Router } from "express";
import { login, logout, refresh, register } from "../controllers/auth.controller.ts";
import validate from "../middlewares/validateResource.ts";
import { loginSchema, registerSchema } from "../schemas/user.schema.ts";


const authRouter = Router();

authRouter.get('/refresh', refresh)
authRouter.post('/register', validate(registerSchema), register)
authRouter.post('/login', validate(loginSchema), login)
authRouter.get('/logout', logout)

export default authRouter;