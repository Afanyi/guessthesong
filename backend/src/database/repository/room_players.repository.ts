import type { Database } from "../index";
import { eq, and } from "drizzle-orm";

import { participant } from "../schema/room_players.schema";
import { CreateParticipant, UpdateParticipant } from "@guessthesong/dto";

export class ParticipantRepository {
    constructor(private readonly database: Database) {}

    // single participant row by (roomId + userId)
    async getParticipant(roomId: string, userId: string) {
        return this.database.query.participant.findFirst({
            where: (participant, { and, eq }) =>
                and(eq(participant.roomId, roomId), eq(participant.userId, userId)),
        });
    }

    // all players in a room
    async getParticipantsByRoom(roomId: string) {
        return this.database.query.participant.findMany({
            where: (participant, { eq }) => eq(participant.roomId, roomId),
        });
    }

    // all rooms a user is participating in
    async getParticipantsByUser(userId: string) {
        return this.database.query.participant.findMany({
            where: (participant, { eq }) => eq(participant.userId, userId),
        });
    }

    async createParticipant(data: CreateParticipant) {
        const [created] = await this.database.insert(participant).values(data).returning({
            roomId: participant.roomId,
            userId: participant.userId,
            score: participant.score,
        });

        return created;
    }

    async updateParticipant(roomId: string, userId: string, data: UpdateParticipant) {
        const [updated] = await this.database
            .update(participant)
            .set(data)
            .where(and(eq(participant.roomId, roomId), eq(participant.userId, userId)))
            .returning({
                roomId: participant.roomId,
                userId: participant.userId,
                score: participant.score,
            });

        return updated;
    }

    async deleteParticipant(roomId: string, userId: string) {
        const [deleted] = await this.database
            .delete(participant)
            .where(and(eq(participant.roomId, roomId), eq(participant.userId, userId)))
            .returning();

        return deleted;
    }
}
