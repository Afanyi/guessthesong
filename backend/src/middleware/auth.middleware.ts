import { NextFunction, Request, RequestHandler, Response } from "express";

import type { JwtToken } from "../utils/jwt";
import { DI } from "../dependency-injection";

/**
 * Middleware to prepare authentication by verifying JWT token from the Authorization header.
 * If the token is valid, attaches the user and token information to the request object.
 * @param req - The Express request object.
 * @param res - The Express response object.
 * @param next - The next middleware function in the stack.
 * @returns A Promise that resolves when the middleware processing is complete.
 */
export const prepareAuthentication = async (req: Request, _res: Response, next: NextFunction) => {
    const authHeader = req.get("Authorization");
    if (!authHeader) return next();

    const tokenString = authHeader.startsWith("Bearer ")
        ? authHeader.slice("Bearer ".length).trim()
        : authHeader.trim();

    if (!tokenString) return next();

    let token: JwtToken;
    try {
        token = DI.utils.jwt.verifyToken(tokenString);
    } catch {
        return next();
    }

    try {
        const user = await DI.db.query.user.findFirst({
            where: (user, { eq }) => eq(user.id, token.id),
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
export const verifyAccess: RequestHandler = (req: Request, res, next: NextFunction) => {
    if (!req.user) {
        return res.status(401).json({ errors: ["No or invalid authorization provided"] });
    }
    return next();
};
