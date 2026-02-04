import { App } from "./app";
import { ENV } from "./config/env.config";
import { Jwt } from "./utils/jwt";
import { PasswordHasher } from "./utils/password-hasher";
import { Routes } from "./routes/routes";
import { Server } from "./server";

// controllers
import { AchievementController } from "./controller/achievement.controller";
import { AuthController } from "./controller/auth.controller";
import { GuessController } from "./controller/guesses.controller";
import { HealthController } from "./controller/health.controller";
import { LeaderboardController } from "./controller/leaderboard.controller";
import { ParticipantController } from "./controller/room_players.controller";
import { RoomController } from "./controller/room.controller";
import { RoundController } from "./controller/round.controller";
import { SongsController } from "./controller/songs.controller";
import { UserAchievementController } from "./controller/user_achievement.controller";
import { UserController } from "./controller/user.controller";

// repositories
import { AchievementRepository } from "./database/repository/achievement.repository";
import { Database, db } from "./database";
import { GuessRepository } from "./database/repository/guesses.repository";
import { ParticipantRepository } from "./database/repository/room_players.repository";
import { RoomRepository } from "./database/repository/room.repository";
import { RoundRepository } from "./database/repository/round.repository";
import { SongsRepository } from "./database/repository/songs.repository";
import { UserAchievementRepository } from "./database/repository/user_achievement.repository";
import { UserRepository } from "./database/repository/user.repository";

// services
import { RoundsService } from "./services/round.services";
import { SsePool } from "./services/sse-pool";
import { GeminiService } from "./services/gemini.service";

//  gameplay
import { RoomFlowManager } from "./gameplay/room-flow-manager";

import {
    seedUsers,
    seedAchievements,
    seedUserAchievements,
    seedRooms,
    seedSongs,
} from "./database/seed";

export const DI = {} as {
    app: App;
    db: Database;
    server: Server;
    routes: Routes;

    repositories: {
        achievement: AchievementRepository;
        guess: GuessRepository;
        participant: ParticipantRepository;
        room: RoomRepository;
        round: RoundRepository;
        songs: SongsRepository;
        user: UserRepository;
        userAchievement: UserAchievementRepository;
    };

    services: {
        rounds: RoundsService;
        ssePool: SsePool;
        gemini: GeminiService;
    };

    gameplay: {
        roomFlowManager: RoomFlowManager;
    };

    utils: {
        jwt: Jwt;
        passwordHasher: PasswordHasher;
    };

    controllers: {
        achievement: AchievementController;
        auth: AuthController;
        guess: GuessController;
        health: HealthController;
        leader: LeaderboardController;
        participant: ParticipantController;
        room: RoomController;
        round: RoundController;
        songs: SongsController;
        user: UserController;
        userAchievement: UserAchievementController;
    };
};

export async function initializeDependencyInjection() {
    // Initialize Database
    DI.db = db;

    // Initialize Repositories
    DI.repositories = {
        achievement: new AchievementRepository(DI.db),
        guess: new GuessRepository(DI.db),
        participant: new ParticipantRepository(DI.db),
        room: new RoomRepository(DI.db),
        round: new RoundRepository(DI.db),
        songs: new SongsRepository(DI.db),
        user: new UserRepository(DI.db),
        userAchievement: new UserAchievementRepository(DI.db),
    };

    // Initialize Services (uses repositories)
    DI.services = {
        rounds: new RoundsService(
            DI.repositories.room,
            DI.repositories.songs,
            DI.repositories.round
        ),
        ssePool: new SsePool(process.env.BACKEND_BASE_URL || "http://localhost:3000"),
        gemini: new GeminiService(ENV.GEMINI_API_KEY),
    };

    // Initialize Gameplay (uses repos + services)
    DI.gameplay = {
        roomFlowManager: new RoomFlowManager(
            DI.repositories.room,
            DI.repositories.participant,
            DI.repositories.user,
            DI.services.rounds,
            // must be HTTP base, never DATABASE_URL (see comment in room-flow.ts)
            { musicBaseUrl: process.env.BACKEND_BASE_URL }
        ),
    };

    // Initialize Utils
    DI.utils = {
        passwordHasher: new PasswordHasher(10),
        jwt: new Jwt(ENV.JWT_SECRET, {
            expiresIn: 3600, // NOTE: 1 hour expiration - might need to be adjusted later
            issuer: "guessthesong.auth",
        }),
    };

    // seeds
    await seedUsers(DI.db, DI.utils.passwordHasher);
    await seedAchievements(DI.db);
    await seedUserAchievements(DI.db);
    await seedSongs(DI.db);
    await seedRooms(DI.db);

    // Initialize Controllers
    DI.controllers = {
        achievement: new AchievementController(DI.repositories.achievement),
        auth: new AuthController(DI.repositories.user, DI.utils.passwordHasher, DI.utils.jwt),
        guess: new GuessController(DI.repositories.guess),
        health: new HealthController(),
        leader: new LeaderboardController(DI.repositories.user),
        participant: new ParticipantController(DI.repositories.participant),
        room: new RoomController(DI.repositories.room),
        round: new RoundController(
            DI.repositories.round,
            DI.repositories.room,
            DI.repositories.songs
        ),
        songs: new SongsController(DI.repositories.songs, DI.services.gemini),
        user: new UserController(DI.repositories.user, DI.utils.jwt),
        userAchievement: new UserAchievementController(DI.repositories.userAchievement),
    };

    // Initialize Routes
    DI.routes = new Routes(
        DI.controllers.achievement,
        DI.controllers.auth,
        DI.controllers.guess,
        DI.controllers.health,
        DI.controllers.leader,
        DI.controllers.participant,
        DI.controllers.room,
        DI.controllers.round,
        DI.controllers.songs,
        DI.controllers.userAchievement,
        DI.controllers.user,
        db,
        DI.services.ssePool
    );

    // Initialize app + server
    DI.app = new App(DI.routes);
    DI.server = new Server(DI.app, ENV);
}
