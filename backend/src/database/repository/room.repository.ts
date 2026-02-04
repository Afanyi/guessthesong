import type { Database } from "../index";
import { eq, and } from "drizzle-orm";

import { room } from "../schema/rooms.schema";
import { CreateRoom, UpdateRoom } from "@guessthesong/dto";

export class RoomRepository {
    constructor(private readonly database: Database) {}

    // single room by id (no user check)
    async getRoomById(id: string) {
        return this.database.query.room.findFirst({
            where: (room, { eq }) => eq(room.id, id),
        });
    }

    // all rooms for a specific host user
    async getRoomsByUserId(userId: string) {
        return this.database.query.room.findMany({
            where: (room, { eq }) => eq(room.hostUserId, userId),
        });
    }

    // single room that belongs to a specific user (host)
    async getRoomOfUserById(roomId: string, userId: string) {
        return this.database.query.room.findFirst({
            where: (room, { eq, and }) => and(eq(room.id, roomId), eq(room.hostUserId, userId)),
        });
    }

    async getHostUserIdByRoomId(roomId: string): Promise<string | null> {
        const result = await this.database.query.room.findFirst({
            columns: {
                hostUserId: true,
            },
            where: (room, { eq }) => eq(room.id, roomId),
        });

        return result?.hostUserId ?? null;
    }

    async getAllRooms() {
        return this.database.query.room.findMany();
    }

    async createRoom(data: CreateRoom) {
        const [created] = await this.database
            .insert(room)
            .values({
                hostUserId: data.hostUserId,
                name: data.name,
                roomCode: data.roomCode,
                pin: data.pin,
                roomStatus: data.roomStatus,
                numberOfRounds: data.numberOfRounds,
                category: data.category,
                roundDurationSeconds: data.roundDurationSeconds,
            })
            .returning({
                id: room.id,
                hostUserId: room.hostUserId,
                name: room.name,
                roomCode: room.roomCode,
                pin: room.pin,
                roomStatus: room.roomStatus,
                numberOfRounds: room.numberOfRounds,
                category: room.category,
                roundDurationSeconds: room.roundDurationSeconds,
                createdAt: room.createdAt,
                updatedAt: room.updatedAt,
            });

        return created;
    }

    async updateRoom(roomId: string, userId: string, data: UpdateRoom) {
        const [updated] = await this.database
            .update(room)
            .set(data)
            .where(and(eq(room.id, roomId), eq(room.hostUserId, userId)))
            .returning();

        return updated;
    }

    async deleteRoom(roomId: string, userId: string) {
        const [deleted] = await this.database
            .delete(room)
            .where(and(eq(room.id, roomId), eq(room.hostUserId, userId)))
            .returning();

        return deleted;
    }
}
