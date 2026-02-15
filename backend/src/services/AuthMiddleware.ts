import { NextFunction, Request, RequestHandler, Response } from "express";

import type { JwtToken } from "../utils/jwt";
import { Jwt } from "../utils/jwt";
import type { Database } from "../database";

export class AuthMiddleware {
    constructor(
        private readonly jwt: Jwt,
        private readonly db: Database
    ) {}

    /**
     * Middleware to prepare authentication by verifying JWT token from the Authorization header.
     * If the token is valid, attaches the user and token information to the request object.
     * @param req - The Express request object.
     * @param res - The Express response object.
     * @param next - The next middleware function in the stack.
     * @returns A Promise that resolves when the middleware processing is complete.
     */
    // `return next()` is idiomatic Express
    /* eslint-disable @typescript-eslint/no-confusing-void-expression */
    public prepareAuthentication = async (req: Request, _res: Response, next: NextFunction) => {
        const authHeader = req.get("Authorization");
        if (!authHeader) return next();

        const tokenString = authHeader.startsWith("Bearer ")
            ? authHeader.slice("Bearer ".length).trim()
            : authHeader.trim();

        if (!tokenString) return next();

        let token: JwtToken;
        try {
            token = this.jwt.verifyToken(tokenString);
        } catch {
            return next();
        }

        try {
            const user = await this.db.query.user.findFirst({
                where: (user, { eq }) => eq(user.id, token.id),
                columns: {
                    id: true,
                    createdAt: true,
                    updatedAt: true,
                    username: true,
                    email: true,
                    gamesWon: true,
                    gamesPlayed: true,
                    totalScore: true,
                    avatarStyle: true,
                    avatarSeed: true,
                },
            });
            if (user) {
                req.user = user;
                req.token = token;
            }
            return next();
        } catch (err) {
            return next(err);
        }
    };

    /**
     * Middleware to verify that the request is authenticated.
     * If the user is not authenticated, responds with a 401 Unauthorized status.
     * @param req - The Express request object.
     * @param res - The Express response object.
     * @param next - The next middleware function in the stack.
     * @returns A Promise that resolves when the middleware processing is complete.
     */
    public verifyAccess: RequestHandler = (req: Request, res, next: NextFunction) => {
        if (!req.user) {
            return res.status(401).json({ errors: ["No or invalid authorization provided"] });
        }
        return next();
    };
}
