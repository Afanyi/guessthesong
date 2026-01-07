import express from "express";
import cors from "cors";
import path from "path";
import fs from "fs";
import expressWs, { Application } from "express-ws";
import { makeRoutes } from "./routes";
import { initializeDependencyInjection, DI } from "./dependency-injection";

const port = process.env.PORT || 3000;

const app = express() as unknown as Application;
expressWs(app);

// Middleware
app.use(cors());
app.use(express.json());

// Music endpoint
app.get("/music/:filename", (req, res) => {
    const filename = req.params.filename;
    const filepath = path.join(process.cwd(), "public", filename);

    if (fs.existsSync(filepath)) {
        res.setHeader("Content-Type", "audio/mpeg");
        res.sendFile(filepath);
    } else {
        res.status(404).send("File not found");
    }
});

// game / websocket routes
makeRoutes(app);

async function start() {
    // wait for DI (and seeding) to finish
    await initializeDependencyInjection();

    // now DI.routes is defined
    app.use("/api", DI.routes.getRouter());

    app.get("/", (_req, res) => {
        res.send("Backend running. Use /api/... or old /room endpoints.");
    });

    app.listen(port, () => {
        console.log(`Server running at http://localhost:${port}`);
    });
}

start().catch((err) => {
    console.error("Startup failed", err);
    process.exit(1);
});
