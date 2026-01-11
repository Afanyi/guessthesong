import cors from "cors";
import express from "express";
import expressWs, { Application as WsApplication } from "express-ws";
import path from "path";
import { fileURLToPath } from "url";
import { z } from "zod";

import type { Routes } from "./routes/routes";
import youtubeRoutes from "./routes/youtubeRoutes";
import { acceptConnection } from "./routes/join-room-ws";
import { prepareAuthentication } from "./middleware/auth.middleware";

export class App {
    public express: WsApplication;

    constructor(private readonly routes: Routes) {
        const app = express() as unknown as WsApplication;
        expressWs(app);

        this.express = app;

        this.initializeMiddleware();
        this.initializeRoutes();
        this.initializeWebsocketRoutes();
    }

    private initializeMiddleware() {
        this.express.use(cors());
        this.express.use(express.json());
        this.express.use(prepareAuthentication);
    }

    private initializeRoutes() {
        const __filename = fileURLToPath(import.meta.url);
        const __dirname = path.dirname(__filename);

        // NOTE: Local static file serving for song files under public/songs
        this.express.use("/songs", express.static(path.join(__dirname, "../public/songs")));

        // REST API
        this.express.use("/api", this.routes.getRouter());

        // NOTE: New YouTube routes (login, callback, playlists, import -> songs), these are for external YouTube OAuth
        this.express.use("/api/music/youtube", youtubeRoutes);

        this.express.get("/", (_req, res) => {
            res.send("Backend running. Use /api/...");
        });
    }

    private initializeWebsocketRoutes() {
        // WebSocket API (single source of truth)
        this.express.ws("/api/rooms/:roomId/ws", (ws, req) => {
            const roomId = z.string().parse(req.params.roomId);

            acceptConnection(ws, roomId, req.query.token).catch((err) => {
                console.error("[WS] acceptConnection failed:", err);
                try {
                    ws.close(1008, "WS auth failed");
                } catch {
                    //
                }
            });
        });
    }

    public listen(port: number, callback?: () => void) {
        return this.express.listen(port, callback);
    }
}
