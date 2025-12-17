import { App } from './app';
import { ENV } from './config/env.config';       
import { HealthController } from './controller/health.controller';
import { UserController } from './controller/user.controller';
import { RoomController } from './controller/room.controller';
import { LeaderboardController } from './controller/leaderboard.controller';

import { Database, db } from './database';        
import { UserRepository } from './database/repository/user.repository';
import { RoomRepository } from './database/repository/room.repository';

import { Routes } from './routes/routes';
import { Server } from './server';

import { seedUsers } from './database/seed';

export const DI = {} as {
  app: App;
  db: Database;
  server: Server;
  routes: Routes;
  repositories: {
    user: UserRepository;
    room: RoomRepository;
  };
  controllers: {
    health: HealthController;
    user: UserController;
    room: RoomController;
    leader: LeaderboardController;
  };
};

export async function initializeDependencyInjection() {
  // Initialize Database
  DI.db = db;

  // 🌱 RUN SEEDS HERE
  await seedUsers(DI.db);

  // Initialize Repositories
  DI.repositories = {
    user: new UserRepository(DI.db),
    room: new RoomRepository(DI.db),
  };

  // Initialize Controllers
  DI.controllers = {
    health: new HealthController(),
    user: new UserController(DI.repositories.user),
    room: new RoomController(DI.repositories.room),
    leader: new LeaderboardController(DI.repositories.user)
  };

  // Initialize Routes
  DI.routes = new Routes(
    DI.controllers.health,
    DI.controllers.user,
    DI.controllers.room,
    DI.controllers.leader,
  );

  // Initialize app
  DI.app = new App(DI.routes);
  DI.server = new Server(DI.app, ENV);
}
