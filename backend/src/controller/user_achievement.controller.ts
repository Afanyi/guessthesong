import { Request, Response } from "express";
import { z } from "zod";

import { UserAchievementRepository } from "../database/repository/user_achievement.repository";
import { createUserAchievementSchema } from "@guessthesong/dto";

const userIdSchema = z.string().uuid({
    message: "Invalid user id format. Please provide a valid UUID.",
});

const achievementIdSchema = z.string().uuid({
    message: "Invalid achievement id format. Please provide a valid UUID.",
});

export class UserAchievementController {
    constructor(private readonly userAchievementRepository: UserAchievementRepository) {}

    // GET /users/:userId/achievements
    async getAchievementsForUser(req: Request, res: Response): Promise<void> {
        const userId = userIdSchema.parse(req.params.userId);
        await this.userAchievementRepository.syncForUser(userId);

        const userAchievements =
            await this.userAchievementRepository.getAchievementsForUser(userId);
        res.status(200).send({ userAchievements });
    }

    // POST /user-achievements
    async createUserAchievement(req: Request, res: Response): Promise<void> {
        const payload = createUserAchievementSchema.parse(req.body);

        const existing = await this.userAchievementRepository.getUserAchievement(
            payload.userId,
            payload.achievementId
        );
        if (existing) {
            res.status(409).json({ errors: ["Achievement already unlocked for this user"] });
            return;
        }

        const created = await this.userAchievementRepository.createUserAchievement(payload);
        res.status(201).send({ userAchievement: created });
    }

    // DELETE /users/:userId/achievements/:achievementId
    async deleteUserAchievement(req: Request, res: Response): Promise<void> {
        const userId = userIdSchema.parse(req.params.userId);
        const achievementId = achievementIdSchema.parse(req.params.achievementId);

        const existing = await this.userAchievementRepository.getUserAchievement(
            userId,
            achievementId
        );
        if (!existing) {
            res.status(404).json({ errors: ["UserAchievement not found"] });
            return;
        }

        await this.userAchievementRepository.deleteUserAchievement(userId, achievementId);
        res.sendStatus(204);
    }
}
