import { ListRoomsResponse, Room } from "@guessthesong/dto";
import { db } from "../database";
import { room } from "../database/schema/rooms.schema";
import { eq } from "drizzle-orm";

export async function listRooms(): Promise<ListRoomsResponse> {
    // Fetch all rooms from database that are still open or preparing
    const dbRooms = await db
        .select()
        .from(room)
        .where(eq(room.roomStatus, 'open'));
    
    // Transform database rooms to DTO format
    const rooms: ListRoomsResponse = dbRooms.map((dbRoom) => ({
        id: dbRoom.id,
        name: dbRoom.name,
        theme: "default", 
        password: dbRoom.pin?.toString() || null,
        numberOfRounds: dbRoom.roundCount,
        roundTime: 60, 
        players: [], 
    }));
    
    return rooms;
}
