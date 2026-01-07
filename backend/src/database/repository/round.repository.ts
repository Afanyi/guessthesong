import { eq } from "drizzle-orm";

import type { Database } from "../index";
import { CreateRound } from "@guessthesong/dto";
import { round } from "../schema/round.schema";

export class RoundRepository {
    constructor(private readonly database: Database) {}

    async createRound(data: CreateRound) {
        const [created] = await this.database
            .insert(round)
            .values({
                roomId: data.roomId,
                songId: data.songId,
                roundNumber: data.roundNumber,
            })
            .returning({
                id: round.id,
                roomId: round.roomId,
                songId: round.songId,
                roundNumber: round.roundNumber,
            });
        return created;
    }

    async deleteRoundsByRoomId(roomId: string) {
        await this.database.delete(round).where(eq(round.roomId, roomId));
    }

    async getRoundById(id: string) {
        return this.database.query.round.findFirst({
            where: (round, { eq }) => eq(round.id, id),
        });
    }
    async getAllRoundsOfRoom(roomId: string) {
        return this.database.query.round.findMany({
            where: (round, { eq }) => eq(round.roomId, roomId),
        });
    }
}
