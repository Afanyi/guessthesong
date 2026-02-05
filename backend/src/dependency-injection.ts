import { App } from "./app";
import { ENV } from "./config/env.config";
import { Jwt } from "./utils/jwt";
import { PasswordHasher } from "./utils/password-hasher";
import { Routes } from "./routes/routes";
import { Server } from "./server";

// controllers
import { AuthController } from "./controller/auth.controller";
import { LeaderboardController } from "./controller/leaderboard.controller";
import { RoomController } from "./controller/room.controller";
import { UserAchievementController } from "./controller/user_achievement.controller";
import { UserController } from "./controller/user.controller";

// repositories
import { Database, db } from "./database";
import { RoomRepository } from "./database/repository/room.repository";
import { RoundRepository } from "./database/repository/round.repository";
import { UserAchievementRepository } from "./database/repository/user_achievement.repository";
import { UserRepository } from "./database/repository/user.repository";

// services
import { SsePool } from "./services/sse-pool";
import { WsPool } from "./services/ws-pool";
import { GeminiService } from "./services/gemini.service";

import {
    seedUsers,
    seedAchievements,
    seedUserAchievements,
    seedRooms,
    seedSongs,
} from "./database/seed";
import { RoomFlowManager } from "./gameplay/room-flow";

export const DI = {} as {
    app: App;
    db: Database;
    server: Server;
    routes: Routes;
    roomFlowManager: RoomFlowManager;

    repositories: {
        room: RoomRepository;
        round: RoundRepository;
        user: UserRepository;
        userAchievement: UserAchievementRepository;
    };

    services: {
        ssePool: SsePool;
        wsPool: WsPool;
        gemini: GeminiService;
    };

    utils: {
        jwt: Jwt;
        passwordHasher: PasswordHasher;
    };

    controllers: {
        auth: AuthController;
        leader: LeaderboardController;
        room: RoomController;
        user: UserController;
        userAchievement: UserAchievementController;
    };
};

export async function initializeDependencyInjection() {
    // Initialize Database
    DI.db = db;

    // Initialize Repositories
    DI.repositories = {
        room: new RoomRepository(DI.db),
        round: new RoundRepository(DI.db),
        user: new UserRepository(DI.db),
        userAchievement: new UserAchievementRepository(DI.db),
    };

    // Initialize Services (uses repositories)
    DI.services = {
        ssePool: new SsePool(process.env.BACKEND_BASE_URL || "http://localhost:3000"),
        wsPool: new WsPool(process.env.BACKEND_BASE_URL || "http://localhost:3000"),
        gemini: new GeminiService(ENV.GEMINI_API_KEY),
    };

    // Initialize Utils
    DI.utils = {
        passwordHasher: new PasswordHasher(10),
        jwt: new Jwt(ENV.JWT_SECRET, {
            expiresIn: 3600, // NOTE: 1 hour expiration - might need to be adjusted later
            issuer: "guessthesong.auth",
        }),
    };

    DI.roomFlowManager = new RoomFlowManager();

    // seeds
    await seedUsers(DI.db, DI.utils.passwordHasher);
    await seedAchievements(DI.db);
    await seedUserAchievements(DI.db);
    await seedSongs(DI.db);
    await seedRooms(DI.db);

    // Initialize Controllers
    DI.controllers = {
        auth: new AuthController(DI.repositories.user, DI.utils.passwordHasher, DI.utils.jwt),
        leader: new LeaderboardController(DI.repositories.user),
        room: new RoomController(DI.repositories.room),
        user: new UserController(DI.repositories.user, DI.utils.jwt),
        userAchievement: new UserAchievementController(DI.repositories.userAchievement),
    };

    // Initialize Routes
    DI.routes = new Routes(
        DI.controllers.auth,
        DI.controllers.leader,
        DI.controllers.room,
        DI.controllers.userAchievement,
        DI.controllers.user,
        db,
        DI.services.ssePool,
        DI.services.wsPool
    );

    // Initialize app + server
    DI.app = new App(DI.routes);
    DI.server = new Server(DI.app, ENV);
}
