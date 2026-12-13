import { Router } from "express";
import type { Router as ExpressRouter } from "express";
import { login, register } from "../controllers/auth.controller.ts";
import { loginSchema, registerSchema } from "../schemas/user.schema.ts";
import validate from "../middlewares/validateResource.ts";


const userRouter = Router();

userRouter.post('/register', validate(registerSchema), register)
userRouter.post('/login', validate(loginSchema), login)


export default userRouter