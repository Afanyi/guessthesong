import { and, eq } from "drizzle-orm";

import type { CreateUserAchievement } from "@guessthesong/dto";
import type { Database } from "../index";
import { userAchievement } from "../schema/user_achievement.schema";

export class UserAchievementRepository {
    constructor(private readonly database: Database) {}

    async getAchievementsForUser(userId: string) {
        return this.database.query.userAchievement.findMany({
            where: (ua, { eq }) => eq(ua.userId, userId),
        });
    }

    async getUserAchievement(userId: string, achievementId: string) {
        return this.database.query.userAchievement.findFirst({
            where: (ua, { and, eq }) =>
                and(eq(ua.userId, userId), eq(ua.achievementId, achievementId)),
        });
    }

    async createUserAchievement(dto: CreateUserAchievement) {
        const [created] = await this.database
            .insert(userAchievement)
            .values({
                userId: dto.userId,
                achievementId: dto.achievementId,
                //  unlockedAt is NOT passed; DB defaultNow() will fill it
            })
            .returning();

        return created;
    }

    async deleteUserAchievement(userId: string, achievementId: string) {
        const [deleted] = await this.database
            .delete(userAchievement)
            .where(
                and(
                    eq(userAchievement.userId, userId),
                    eq(userAchievement.achievementId, achievementId)
                )
            )
            .returning();

        return deleted;
    }

    async syncForUser(userId: string) {
        const u = await this.database.query.user.findFirst({
            where: (u, { eq }) => eq(u.id, userId),
            columns: { id: true, gamesWon: true, gamesPlayed: true, totalScore: true },
        });

        if (!u) return;

        const achievements = await this.database.query.achievement.findMany({
            columns: { id: true, code: true },
        });

        const byCode = Object.fromEntries(achievements.map((a) => [a.code, a.id]));

        const toUnlock: string[] = [];

        // same rules
        if (u.gamesWon >= 1) toUnlock.push(byCode["FIRST_WIN"]);
        if (u.gamesPlayed >= 10) toUnlock.push(byCode["VETERAN"]);
        if (u.totalScore >= 200) toUnlock.push(byCode["HIGH_SCORE"]);

        //  same rules
        if (u.gamesWon >= 1 && byCode["FIRST_WIN"]) toUnlock.push(byCode["FIRST_WIN"]);
        if (u.gamesPlayed >= 10 && byCode["VETERAN"]) toUnlock.push(byCode["VETERAN"]);
        if (u.totalScore >= 200 && byCode["HIGH_SCORE"]) toUnlock.push(byCode["HIGH_SCORE"]);

        //  avoid empty insert (drizzle throws on values([]))
        if (toUnlock.length === 0) return;

        await this.database
            .insert(userAchievement)
            .values(toUnlock.map((achievementId) => ({ userId, achievementId })))
            .onConflictDoNothing();
    }
}
