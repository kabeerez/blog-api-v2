import { Router } from "express";
import { changePassword } from "../controllers/user.controller.ts";
import validate from "../middlewares/validateResource.ts";
import { changePasswordSchema } from "../schemas/user.schema.ts";
import { authenticate } from "../middlewares/authenticateUser.middleware.ts";
import authorizeRoles from "../middlewares/authorizeRoles.ts";


const userRouter = Router();
userRouter.use(authenticate)

userRouter.post('/change-password', validate(changePasswordSchema), changePassword)




export default userRouter