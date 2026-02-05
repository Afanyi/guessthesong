import { eq, and } from "drizzle-orm";

import type { Database } from "../database";
import { room } from "../database/schema/rooms.schema";
import { Room } from "@guessthesong/dto";

export class RoomService {
    constructor(private readonly db: Database) {}

    async getRooms(): Promise<Room[]> {
        return await this.db.query.room.findMany({ with: { playlist: true } });
    }

    async getRoomById(roomId: string): Promise<Room | undefined> {
        return await this.db.query.room.findFirst({
            where: (room, { eq }) => eq(room.id, roomId),
            with: { playlist: true },
        });
    }

    async deleteRoom(
        roomId: string,
        userId: string
    ): Promise<{ ok: true } | { ok: false; msg: string }> {
        const existingRoom = await this.db.query.room.findFirst({
            where: (room, { eq }) => eq(room.id, roomId),
        });

        if (!existingRoom) {
            return { ok: false, msg: "Room not found" };
        }

        if (existingRoom.hostUserId !== userId) {
            return { ok: false, msg: "Unauthorized" };
        }

        await this.db
            .delete(room)
            .where(and(eq(room.id, roomId), eq(room.hostUserId, userId)))
            .returning();
        return { ok: true };
    }

    async getRoomsByUser(userId: string): Promise<Room[]> {
        return await this.db.query.room.findMany({
            where: (room, { eq }) => eq(room.hostUserId, userId),
            with: { playlist: true },
        });
    }
}
