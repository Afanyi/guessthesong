import { App } from './app';
import { ENV } from './config/env.config';       
import { HealthController } from './controller/health.controller';
import { UserController } from './controller/user.controller';
import { RoomController } from './controller/room.controller';

import { Database, db } from './database';        
import { UserRepository } from './database/repository/user.repository';
import { RoomRepository } from './database/repository/room.repository';

import { Routes } from './routes/routes';
import { Server } from './server';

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
  };
};

export function initializeDependencyInjection() {
  // Initialize Database
  DI.db = db;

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
  };

  // Initialize Routes
  DI.routes = new Routes(
    DI.controllers.health,
    DI.controllers.user,
    DI.controllers.room,
  );

  // Initialize app
  DI.app = new App(DI.routes);
  DI.server = new Server(DI.app, ENV);
}
