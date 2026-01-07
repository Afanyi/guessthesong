// backend/src/controller/achievement.controller.ts
import { Request, Response } from "express";
import { z } from "zod";

import { AchievementRepository } from "../database/repository/achievement.repository";
import { createAchievementSchema, updateAchievementSchema } from "@guessthesong/dto";

const idSchema = z.string().uuid({
    message: "Invalid achievement id format. Please provide a valid UUID.",
});

export class AchievementController {
    constructor(private readonly achievementRepository: AchievementRepository) {}

    // GET /achievements
    async getAchievements(_req: Request, res: Response): Promise<void> {
        const achievements = await this.achievementRepository.getAllAchievements();
        res.status(200).send({ achievements });
    }

    // GET /achievements/:id
    async getAchievementById(req: Request, res: Response): Promise<void> {
        const achievementId = idSchema.parse(req.params.id);

        const achievement = await this.achievementRepository.getAchievementById(achievementId);
        if (!achievement) {
            res.status(404).json({ errors: ["Achievement not found"] });
            return;
        }

        res.status(200).send({ achievement });
    }

    // POST /achievements
    async createAchievement(req: Request, res: Response): Promise<void> {
        const payload = createAchievementSchema.parse(req.body);

        const created = await this.achievementRepository.createAchievement(payload);
        res.status(201).send({ achievement: created });
    }

    // PATCH /achievements/:id
    async updateAchievement(req: Request, res: Response): Promise<void> {
        const achievementId = idSchema.parse(req.params.id);
        const updates = updateAchievementSchema.parse(req.body);

        const existing = await this.achievementRepository.getAchievementById(achievementId);
        if (!existing) {
            res.status(404).json({ errors: ["Achievement not found"] });
            return;
        }

        const updated = await this.achievementRepository.updateAchievement(achievementId, updates);
        res.status(200).send({ achievement: updated });
    }

    // DELETE /achievements/:id
    async deleteAchievement(req: Request, res: Response): Promise<void> {
        const achievementId = idSchema.parse(req.params.id);

        const existing = await this.achievementRepository.getAchievementById(achievementId);
        if (!existing) {
            res.status(404).json({ errors: ["Achievement not found"] });
            return;
        }

        await this.achievementRepository.deleteAchievement(achievementId);
        res.status(204).send({});
    }
}
