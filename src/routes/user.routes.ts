import { Router } from "express";
import { login, refresh, register } from "../controllers/auth.controller.ts";
import validate from "../middlewares/validateResource.ts";
import { loginSchema, registerSchema } from "../schemas/user.schema.ts";


const userRouter = Router();



export default userRouter