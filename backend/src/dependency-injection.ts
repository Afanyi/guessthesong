import { App } from "./app";
import { EnvService } from "./services/EnvService";
import { Jwt } from "./utils/jwt";
import { PasswordHasher } from "./utils/password-hasher";
import { Routes } from "./controller";
import { Server } from "./server";
import { createDb } from "./database";
import { AuthService } from "./services/AuthService";
import { AuthMiddleware } from "./services/AuthMiddleware";
import { RoomService } from "./services/RoomService";
import { UserService } from "./services/UserService";
import { SsePool } from "./services/SsePool";
import { WsPool } from "./services/WsPool";
import { GeminiService } from "./services/GeminiService";
import { Seeder } from "./services/Seeder";
import { RoomFlowManager } from "./services/RoomFlowManager";

export async function run() {
    const envService = new EnvService(process.env);
    const db = createDb(envService.config.DATABASE_URL);

    // Initialize Services (uses repositories)
    const ssePool = new SsePool(envService.config.BACKEND_BASE_URL);
    const wsPool = new WsPool(envService.config.BACKEND_BASE_URL);
    const geminiService = new GeminiService(envService.config.GEMINI_API_KEY);

    // Initialize Utils
    const passwordHasher = new PasswordHasher(10);
    const jwt = new Jwt(envService.config.JWT_SECRET, {
        expiresIn: 3600, // NOTE: 1 hour expiration - might need to be adjusted later
        issuer: "guessthesong.auth",
    });

    const roomFlowManager = new RoomFlowManager(db, envService.config.BACKEND_BASE_URL);

    // Initialize Controllers
    const authService = new AuthService(db, passwordHasher, jwt);
    const authMiddleware = new AuthMiddleware(jwt, db);
    const roomService = new RoomService(db, roomFlowManager, envService.config.JWT_SECRET);
    const userService = new UserService(db, jwt);

    // Initialize seeding
    const seedService = new Seeder(db, roomService, passwordHasher);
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
    const app = new App(routes, authMiddleware, envService);
    new Server(app, envService).start();
}
