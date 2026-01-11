import { eq, desc, sql } from "drizzle-orm";

import { CreateUser, UpdateUser, type DbUser } from "@guessthesong/dto";

import type { Database } from "../index";
import { user } from "../schema/user.schema";

const DEFAULT_STYLE = "adventurer";
export class UserRepository {
    constructor(private readonly database: Database) {}

    async getUserById(id: string) {
        return this.database.query.user.findFirst({
            where: (user, { eq }) => eq(user.id, id),
        });
    }

    async getPublicUserById(id: string): Promise<DbUser | undefined> {
        const row = await this.database.query.user.findFirst({
            where: eq(user.id, id),
            columns: {
                id: true,
                username: true,
                email: true,
                gamesWon: true,
                gamesPlayed: true,
                totalScore: true,
                avatarStyle: true,
                avatarSeed: true,
                // NOTE: omit createdAt/updatedAt (DbUser has them optional)
                // NOTE: omit password
            },
        });
        return row ?? undefined;
    }

    async getUserByEmail(email: string) {
        return this.database.query.user.findFirst({
            where: (user, { eq }) => eq(user.email, email),
        });
    }

    async getUserIdByUsername(username: string): Promise<string | null> {
        const result = await this.database.query.user.findFirst({
            columns: { id: true },
            where: (user, { eq }) => eq(user.username, username),
        });

        return result?.id ?? null;
    }

    async getAllUsers() {
        return this.database.query.user.findMany();
    }

    async createUser(data: CreateUser) {
        const avatarStyle = data.avatarStyle ?? DEFAULT_STYLE;
        const avatarSeed = data.avatarSeed ?? data.username;
        return this.database
            .insert(user)
            .values({
                username: data.username,
                email: data.email,
                password: data.password,
                avatarStyle,
                avatarSeed,
            })
            .returning({
                id: user.id,
                username: user.username,
                email: user.email,
                avatarStyle: user.avatarStyle,
                avatarSeed: user.avatarSeed,
            });
    }

    async updateUser(id: string, data: UpdateUser) {
        const [updated] = await this.database
            .update(user)
            .set(data)
            .where(eq(user.id, id))
            .returning();

        return updated;
    }

    async deleteUser(id: string) {
        const [deleted] = await this.database.delete(user).where(eq(user.id, id)).returning();

        return deleted;
    }

    //Leaderboard
    async getLeaderboard(limit = 20, offset = 0) {
        return this.database
            .select({
                position: sql<number>`
          CAST(
            dense_rank() over (order by ${user.totalScore} desc)
            AS INTEGER
          )
        `.as("position"),

                id: user.id,
                username: user.username,
                gamesWon: user.gamesWon,
                gamesPlayed: user.gamesPlayed,
                totalScore: user.totalScore,

                avatarStyle: user.avatarStyle,
                avatarSeed: user.avatarSeed,
            })
            .from(user)
            .orderBy(desc(user.totalScore))
            .limit(limit)
            .offset(offset);
    }

    // Apply game result to user stats
    async applyGameResult(userId: string, args: { scoreDelta: number; won: boolean }) {
        const set: any = {
            totalScore: sql`${user.totalScore} + ${args.scoreDelta}`,
            gamesPlayed: sql`${user.gamesPlayed} + 1`,
        };
        if (args.won) set.gamesWon = sql`${user.gamesWon} + 1`;

        const [updated] = await this.database
            .update(user)
            .set(set)
            .where(eq(user.id, userId))
            .returning();
        return updated;
    }
}
