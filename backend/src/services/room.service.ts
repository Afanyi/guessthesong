import { eq, and } from "drizzle-orm";

import type { Database } from "../database";
import { room } from "../database/schema/rooms.schema";
import { CreateRoomRequest, CreateRoomResponse, Room } from "@guessthesong/dto";
import { RoomFlow, RoomFlowManager } from "src/gameplay/room-flow";
import { song } from "src/database/schema";

export class RoomService {
    constructor(
        private readonly db: Database,
        private readonly roomFlowManager: RoomFlowManager
    ) {}

    async getRooms(): Promise<Room[]> {
        return await this.db.query.room.findMany({ with: { playlist: true } });
    }

    async getRoomById(roomId: string): Promise<Room | undefined> {
        return await this.db.query.room.findFirst({
            where: (room, { eq }) => eq(room.id, roomId),
            with: { playlist: true },
        });
    }

    async createRoom(request: CreateRoomRequest): Promise<CreateRoomResponse> {
        const [newRoom] = await this.db
            .insert(room)
            .values({
                ...request,
                roomStatus: "open",
            })
            .returning();

        const roomWithPlaylist = await this.db.query.room.findFirst({
            where: eq(room.id, newRoom.id),
            with: { playlist: true },
        });

        console.log("Stored room flow", roomWithPlaylist!.id);
        this.roomFlowManager.roomFlows[roomWithPlaylist!.id] = new RoomFlow({
            db: this.db,
            room: roomWithPlaylist!,
            songs: (
                await this.db.select().from(song).where(eq(song.playlistId, newRoom.playlistId))
            ).map((song) => ({
                title: song.title,
                url: "http://127.0.0.1:3000/songs/" + song.filename, // TODO
            })),
        });

        return roomWithPlaylist!;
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
