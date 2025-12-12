import "dotenv/config";
import express from "express";
import cors from "cors";
import expressWs, { Application } from "express-ws";
import session from "express-session";

import { makeRoutes } from "./routes";
import youtubeRoutes from "./routes/youtubeRoutes";

const port = process.env.PORT ? Number(process.env.PORT) : 3000;
const frontendOrigin = process.env.FRONTEND_ORIGIN || "http://localhost:5173";
const sessionSecret = process.env.SESSION_SECRET || "dev-secret";

const app = express() as unknown as Application;
expressWs(app);

const allowedOrigins = [
    process.env.FRONTEND_ORIGIN || "http://localhost:5173",
    "http://localhost:5500",
    "http://localhost:63342",
];

// CORS: allow frontend + cookies
app.use(
    cors({
        origin: allowedOrigins,
        credentials: true,
    })
);

// Parse JSON
app.use(express.json());

// Sessions: used to store YouTube OAuth tokens
app.use(
    session({
        secret: sessionSecret,
        resave: false,
        saveUninitialized: false,
        cookie: {
            secure: false, // set true in production with HTTPS
            sameSite: "lax",
        },
    })
);

// Existing app routes (rooms, game, etc.)
makeRoutes(app);

// New YouTube routes (login, callback, playlists, import → songs)
app.use("/api/music/youtube", youtubeRoutes);

// Start server
app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
    console.log(`Frontend origin allowed for CORS: ${frontendOrigin}`);
});
