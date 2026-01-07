import cors from "cors";
import express from "express";
import expressWs, { Application } from "express-ws";
import path from "path";
import { fileURLToPath } from "url";

import { acceptConnection } from "./routes/join-room-ws";
import { initializeDependencyInjection, DI } from "./dependency-injection";

const port = process.env.PORT || 3000;

const app = express() as unknown as Application;
expressWs(app);

app.use(cors());
app.use(express.json());

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use("/songs", express.static(path.join(__dirname, "../public/songs")));

async function start() {
    await initializeDependencyInjection();

    // REST API
    app.use("/api", DI.routes.getRouter());

    // WebSocket API (single source of truth)
    app.ws("/api/rooms/:roomId/ws", (ws, req) => {
        acceptConnection(ws, req.params.roomId, req.query.token, req.query.userId).catch((err) => {
            console.error("[WS] acceptConnection failed:", err);
            try {
                ws.close(1008, "WS auth failed");
            } catch {
                //
            }
        });
    });

    app.get("/", (_req, res) => {
        res.send("Backend running. Use /api/...");
    });

    app.listen(port, () => console.log(`Server running at http://localhost:${port}`));
}

start().catch((err) => {
    console.error("Startup failed", err);
    process.exit(1);
});
