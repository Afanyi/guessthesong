import { App } from './app';
import { ENV } from './config/env.config';       
import { HealthController } from './controller/health.controller';
import { UserController } from './controller/user.controller';
import { RoomController } from './controller/room.controller';
import { LeaderboardController } from './controller/leaderboard.controller';
import { AchievementController } from './controller/achievement.controller';
import { UserAchievementController } from './controller/user_achievement.controller';
import { SongsController } from './controller/songs.controller';
import { GuessController } from './controller/guesses.controller';
import { RoundController } from './controller/round.controller';
import { ParticipantController } from './controller/room_players.controller';

import { Database, db } from './database';        
import { UserRepository } from './database/repository/user.repository';
import { RoomRepository } from './database/repository/room.repository';
import { AchievementRepository } from './database/repository/achievement.repository';
import { UserAchievementRepository } from './database/repository/user_achievement.repository';
import { SongsRepository } from './database/repository/songs.repository';
import { GuessRepository } from './database/repository/guesses.repository';
import { RoundRepository } from './database/repository/round.repository';
import { ParticipantRepository } from './database/repository/room_players.repository';

import { Routes } from './routes/routes';
import { Server } from './server';

import { seedUsers, seedAchievements, seedUserAchievements , seedRooms} from './database/seed';

export const DI = {} as {
  app: App;
  db: Database;
  server: Server;
  routes: Routes;
  repositories: {
    user: UserRepository;
    room: RoomRepository;
    achievement: AchievementRepository,
    userAchievement: UserAchievementRepository,
    songs: SongsRepository;
    guess: GuessRepository;
    round: RoundRepository;
    participant: ParticipantRepository;
  };
  controllers: {
    health: HealthController;
    user: UserController;
    room: RoomController;
    leader: LeaderboardController;
    achievement: AchievementController,
    userAchievement: UserAchievementController,
    songs: SongsController;
    guess: GuessController;
    round: RoundController;
    participant: ParticipantController;
  };
};

export async function initializeDependencyInjection() {
  // Initialize Database
  DI.db = db;

  // 🌱 RUN SEEDS HERE
  await seedUsers(DI.db);
  await seedAchievements(DI.db);
  await seedUserAchievements(DI.db);
  await seedRooms(DI.db);
  // Initialize Repositories
  DI.repositories = {
    user: new UserRepository(DI.db),
    room: new RoomRepository(DI.db),
    achievement: new AchievementRepository(DI.db),
    userAchievement: new UserAchievementRepository(DI.db),
    songs: new SongsRepository(DI.db),
    guess: new GuessRepository(DI.db),
    round: new RoundRepository(DI.db),
    participant: new ParticipantRepository(DI.db),
  };

  // Initialize Controllers
  DI.controllers = {
    health: new HealthController(),
    user: new UserController(DI.repositories.user),
    room: new RoomController(DI.repositories.room),
    leader: new LeaderboardController(DI.repositories.user),
    achievement: new AchievementController(DI.repositories.achievement),
    userAchievement: new UserAchievementController(DI.repositories.userAchievement),
    songs: new SongsController(DI.repositories.songs),
    guess: new GuessController(DI.repositories.guess),
    round: new RoundController(DI.repositories.round),
    participant: new ParticipantController(DI.repositories.participant),
  };

  // Initialize Routes
  DI.routes = new Routes(
    DI.controllers.health,
    DI.controllers.user,
    DI.controllers.room,
    DI.controllers.leader,
    DI.controllers.achievement,
    DI.controllers.userAchievement,
    DI.controllers.songs,
    DI.controllers.guess,
    DI.controllers.round,
    DI.controllers.participant,
  );

  // Initialize app
  DI.app = new App(DI.routes);
  DI.server = new Server(DI.app, ENV);
}
