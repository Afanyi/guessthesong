// backend/src/index.ts
import express from "express";
import cors from "cors";
import expressWs, { Application } from "express-ws";
import { makeRoutes } from "./routes";
import { initializeDependencyInjection, DI } from "./dependency-injection";

const port = process.env.PORT || 3000;

const app = express() as unknown as Application;
expressWs(app);

// Middleware
app.use(cors());
app.use(express.json());

// game / websocket routes
makeRoutes(app);

// initialize DI + mount REST API
initializeDependencyInjection();
app.use("/api", DI.routes.getRouter());

// root info
app.get("/", (_req, res) => {
  res.send("Backend running. Use /api/... or old /room endpoints.");
});

// Start server
app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});
