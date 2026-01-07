import type { Database } from "../index";
import { eq, and } from "drizzle-orm";

import { guess } from "../schema/guesses.schema";
import { CreateGuess, UpdateGuess } from "@guessthesong/dto";

export class GuessRepository {
    constructor(private readonly database: Database) {}

    async getGuessById(id: string) {
        return this.database.query.guess.findFirst({
            where: (guess, { eq }) => eq(guess.id, id),
        });
    }

    // one guess per (roundId + userId)
    async getGuessByRoundUser(roundId: string, userId: string) {
        return this.database.query.guess.findFirst({
            where: (guess, { and, eq }) =>
                and(eq(guess.roundId, roundId), eq(guess.userId, userId)),
        });
    }

    async getGuessesByRound(roundId: string) {
        return this.database.query.guess.findMany({
            where: (guess, { eq }) => eq(guess.roundId, roundId),
        });
    }

    async getGuessesByUser(userId: string) {
        return this.database.query.guess.findMany({
            where: (guess, { eq }) => eq(guess.userId, userId),
        });
    }

    async createGuess(data: CreateGuess) {
        const [created] = await this.database.insert(guess).values(data).returning({
            id: guess.id,
            roundId: guess.roundId,
            userId: guess.userId,
            guessText: guess.guessText,
            normalizedGuessText: guess.normalizedGuessText,
            isCorrect: guess.isCorrect,
            guessedAt: guess.guessedAt,
            timeMs: guess.timeMs,
            points: guess.points,
        });

        return created;
    }

    async updateGuess(id: string, data: UpdateGuess) {
        const [updated] = await this.database
            .update(guess)
            .set(data)
            .where(eq(guess.id, id))
            .returning({
                id: guess.id,
                roundId: guess.roundId,
                userId: guess.userId,
                guessText: guess.guessText,
                normalizedGuessText: guess.normalizedGuessText,
                isCorrect: guess.isCorrect,
                guessedAt: guess.guessedAt,
                timeMs: guess.timeMs,
                points: guess.points,
            });

        return updated;
    }

    async deleteGuess(id: string) {
        const [deleted] = await this.database.delete(guess).where(eq(guess.id, id)).returning();

        return deleted;
    }

    async deleteGuessByRoundUser(roundId: string, userId: string) {
        const [deleted] = await this.database
            .delete(guess)
            .where(and(eq(guess.roundId, roundId), eq(guess.userId, userId)))
            .returning();

        return deleted;
    }
}
