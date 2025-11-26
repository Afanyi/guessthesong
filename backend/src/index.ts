import express from "express";
import cors from "cors";
import expressWs, { Application } from "express-ws";
import { makeRoutes } from "./routes";

const port = process.env.PORT || 3000;

const app = express() as unknown as Application;
expressWs(app);

// Middleware
app.use(cors());
app.use(express.json());

// Routes
makeRoutes(app);

// Start server
app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});
