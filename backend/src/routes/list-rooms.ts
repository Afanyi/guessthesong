import { eq, or } from "drizzle-orm";

import { ListRoomsResponse } from "@guessthesong/dto";
import { db } from "../database";
import { room } from "../database/schema/rooms.schema";
import { user } from "../database/schema/user.schema";

export async function listRooms(): Promise<ListRoomsResponse> {
    // Fetch all rooms from database that are still open or preparing
    const dbRooms = await db
        .select({
            room,
            hostUsername: user.username,
        })
        .from(room)
        .leftJoin(user, eq(room.hostUserId, user.id))
        .where(or(eq(room.roomStatus, "open"), eq(room.roomStatus, "preparing")));

    // Transform database rooms to DTO format
    const rooms: ListRoomsResponse = dbRooms.map(({ room: dbRoom, hostUsername }) => ({
        id: dbRoom.id,
        name: dbRoom.name,
        password: dbRoom.pin?.toString(),
        numberOfRounds: dbRoom.roundCount,
        roundTime: 60,
        ownerPlayerName: hostUsername ?? "unknown",
        playlistName: dbRoom.playlistName,
        players: [],
    }));

    return rooms;
}
