// backend/src/routes/routes.ts
import { Router } from 'express';

import { HealthController } from '../controller/health.controller';
import { UserController } from '../controller/user.controller';
import { RoomController } from '../controller/room.controller';
import { LeaderboardController } from '../controller/leaderboard.controller';
export class Routes {
  private router: Router;

  constructor(
    private readonly healthController: HealthController,
    private readonly userController: UserController,
    private readonly roomController: RoomController,
    private readonly leaderboardController: LeaderboardController,
  ) {
    this.router = Router();
    this.initializeRoutes();
  }

  private initializeRoutes(): void {
  
    // Health Route
    this.router.get(
      '/health',
      this.healthController.getHealthStatus.bind(this.healthController),
    );

    // User Routes
    this.router.get(
      '/users',
      this.userController.getUsers.bind(this.userController),
    );
    this.router.get(
      '/users/:id',
      this.userController.getUserById.bind(this.userController),
    );
    this.router.post(
      '/users',
      this.userController.createUser.bind(this.userController),
    );
    this.router.put(
      '/users/:id',
      this.userController.updateUser.bind(this.userController),
    );
    this.router.delete(
      '/users/:id',
      this.userController.deleteUser.bind(this.userController),
    );

    // Room Routes
    this.router.get(
      '/rooms',
      this.roomController.getRooms.bind(this.roomController),
    );
    this.router.get(
      '/rooms/:id',
      this.roomController.getRoomById.bind(this.roomController),
    );
    this.router.post(
      '/rooms',
      this.roomController.createRoom.bind(this.roomController),
    );
    this.router.put(
      '/rooms/:id',
      this.roomController.updateRoom.bind(this.roomController),
    );
    this.router.delete(
      '/rooms/:id',
      this.roomController.deleteRoom.bind(this.roomController),
    );
    
    // Leaderboard Route
    this.router.get(
      '/leaderboard',
      this.leaderboardController.getLeaderboard.bind(this.leaderboardController),
    );

  
  }

  public getRouter(): Router {
    return this.router;
  }
}
