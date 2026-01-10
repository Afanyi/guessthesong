import { Router } from "express";

import { AuthController } from "../controller/auth.controller";
import { verifyAccess } from "../middleware/auth.middleware";

/**
 * Creates and returns an Express router for authentication-related routes.
 * @param authController - The AuthController instance to handle authentication logic.
 * @returns An Express Router configured with authentication routes.
 */
export function makeAuthRouter(authController: AuthController) {
    const router = Router();

    router.post("/register", authController.registerUser.bind(authController));
    router.post("/login", authController.loginUser.bind(authController));

    // minimal “who am I” endpoint for frontend
    router.get("/me", verifyAccess, (req, res) => {
        res.status(200).send({ user: req.user });
    });

    return router;
}
