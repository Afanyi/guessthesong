import "dotenv/config";

import cors from "cors";
import express, { Router } from "express";
import expressWs, { Application as WsApplication, Router as WsRouter } from "express-ws";
import path from "path";
import { fileURLToPath } from "url";

import type { Routes } from "./controller";
import { AuthMiddleware } from "./services/auth.middleware";

export class App {
    public express: WsApplication;

    constructor(
        private readonly routes: Routes,
        private readonly authMiddleware: AuthMiddleware
    ) {
        const { app, applyTo } = expressWs(express());
        const router = Router() as WsRouter;
        applyTo(router);
        this.express = app;

        this.initializeMiddleware();
        this.initializeRoutes(router);
    }

    private initializeMiddleware() {
        const FRONTEND_ORIGIN = process.env.CORS_ORIGIN ?? "http://localhost:5173";

        this.express.use(
            cors({
                origin: FRONTEND_ORIGIN,
                credentials: true,
            })
        );

        this.express.use(express.json());
        this.express.use(this.authMiddleware.prepareAuthentication);
    }

    private initializeRoutes(router: WsRouter) {
        const __filename = fileURLToPath(import.meta.url);
        const __dirname = path.dirname(__filename);

        // NOTE: Local static file serving for song files under public/songs
        this.express.use("/songs", express.static(path.join(__dirname, "../public/songs")));

        // REST API
        this.routes.makeRoutes(router);
        this.express.use("/api", router);

        this.express.get("/", (_req, res) => {
            res.send("Backend running. Use /api/...");
        });
    }

    public listen(port: number, callback?: () => void) {
        return this.express.listen(port, callback);
    }
}
