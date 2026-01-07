import type { Database } from "../index";
import { eq } from "drizzle-orm";

import { achievement } from "../schema/achievment.schema";
import { CreateAchievement, UpdateAchievement } from "@guessthesong/dto";

export class AchievementRepository {
    constructor(private readonly database: Database) {}

    async getAchievementById(id: string) {
        return this.database.query.achievement.findFirst({
            where: (achievement, { eq }) => eq(achievement.id, id),
        });
    }

    async getAchievementByCode(code: string) {
        return this.database.query.achievement.findFirst({
            where: (achievement, { eq }) => eq(achievement.code, code),
        });
    }

    async getAllAchievements() {
        return this.database.query.achievement.findMany();
    }

    async createAchievement(data: CreateAchievement) {
        const [created] = await this.database
            .insert(achievement)
            .values({
                code: data.code,
                name: data.name,
                description: data.description ?? null,
                icon: data.icon ?? null,
                points: data.points ?? 0,
                metric: data.metric,
                threshold: data.threshold,
            })
            .returning();

        return created;
    }

    async updateAchievement(id: string, data: UpdateAchievement) {
        const [updated] = await this.database
            .update(achievement)
            .set({
                ...data,
                // ensure nullable fields are set as null (not undefined) if explicitly missing
                description: data.description ?? undefined,
                icon: data.icon ?? undefined,
            })
            .where(eq(achievement.id, id))
            .returning();

        return updated;
    }

    async deleteAchievement(id: string) {
        const [deleted] = await this.database
            .delete(achievement)
            .where(eq(achievement.id, id))
            .returning();

        return deleted;
    }
}
