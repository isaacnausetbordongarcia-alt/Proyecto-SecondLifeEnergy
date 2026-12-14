import { Router } from "express";
import { AuthController } from "./auth.controller.js";
import { extractBasicAuthHeader } from "../../middlewares/basic-auth.middleware.js";
import { bearerAuth } from "../../middlewares/bearer-auth.middleware.js";


const router = Router();


router.post("/login", extractBasicAuthHeader, AuthController.login);

router.post("/register", extractBasicAuthHeader, AuthController.register);

router.get("/me", bearerAuth, AuthController.me);

export default router;