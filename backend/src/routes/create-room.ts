import { CreateRoomRequest, CreateRoomResponse } from "@guessthesong/dto";
import { db } from "../database";
import { room } from "../database/schema/rooms.schema";
import { RoomFlow } from "src/gameplay/room-flow";
import { song } from "src/database/schema";
import { eq } from "drizzle-orm";
import { DI } from "src/dependency-injection";

export async function createRoom(request: CreateRoomRequest): Promise<CreateRoomResponse> {
    const [newRoom] = await db
        .insert(room)
        .values({
            hostUserId: request.hostUserId,
            name: request.name,
            pin: request.pin,
            roomStatus: "open",
            numberOfRounds: request.numberOfRounds,
            roundDurationSeconds: request.roundDurationSeconds,
            playlistId: request.playlistId,
        })
        .returning();

    console.log("Stored room flow", newRoom.id);
    DI.roomFlowManager.roomFlows[newRoom.id] = new RoomFlow({
        room: newRoom,
        songs: (await db.select().from(song).where(eq(song.playlistId, newRoom.playlistId))).map(
            (song) => ({
                title: song.title,
                url: "http://localhost:3000/songs/" + song.filename, // TODO
            })
        ),
    });

    return newRoom;
}
