import { App } from "./app";
import { ENV } from "./config/env.config";
import { Jwt } from "./utils/jwt";
import { PasswordHasher } from "./utils/password-hasher";
import { Routes } from "./controller";
import { Server } from "./server";
import { db } from "./database";
import { AuthService } from "./services/auth.service";
import { AuthMiddleware } from "./services/auth.middleware";
import { RoomService } from "./services/room.service";
import { UserService } from "./services/user.service";
import { SsePool } from "./services/sse-pool";
import { WsPool } from "./services/ws-pool";
import { GeminiService } from "./services/gemini.service";
import { SeedService } from "./services/seed.service";
import { RoomFlowManager } from "./services/room-flow";

let DIInstance: { server: Server } | null = null;

export async function initializeDependencyInjection() {
    // Initialize Services (uses repositories)
    const ssePool = new SsePool(process.env.BACKEND_BASE_URL || "http://localhost:3000");
    const wsPool = new WsPool(process.env.BACKEND_BASE_URL || "http://localhost:3000");
    const geminiService = new GeminiService(ENV.GEMINI_API_KEY);

    // Initialize Utils
    const passwordHasher = new PasswordHasher(10);
    const jwt = new Jwt(ENV.JWT_SECRET, {
        expiresIn: 3600, // NOTE: 1 hour expiration - might need to be adjusted later
        issuer: "guessthesong.auth",
    });

    const roomFlowManager = new RoomFlowManager(db);

    // Initialize Controllers
    const authService = new AuthService(db, passwordHasher, jwt);
    const authMiddleware = new AuthMiddleware(jwt, db);
    const roomService = new RoomService(db, roomFlowManager);
    const userService = new UserService(db, jwt);

    // Initialize seeding
    const seedService = new SeedService(db, roomService, passwordHasher);
    await seedService.seedUsers();
    await seedService.seedAchievements();
    await seedService.seedUserAchievements();
    await seedService.seedSongs();
    await seedService.seedRooms();

    // Initialize Routes
    const routes = new Routes(
        authService,
        roomService,
        userService,
        db,
        ssePool,
        wsPool,
        authMiddleware,
        geminiService
    );

    // Initialize app + server
    const app = new App(routes, authMiddleware);
    const server = new Server(app, ENV);

    DIInstance = { server };
}

export const DI = {
    get server() {
        if (!DIInstance) {
            throw new Error("DI not initialized. Call initializeDependencyInjection first");
        }
        return DIInstance.server;
    },
};
