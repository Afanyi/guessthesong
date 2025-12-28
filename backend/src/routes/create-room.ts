import { eq } from "drizzle-orm";

import { CreateRoomRequest } from "@guessthesong/dto";
import { Room } from "@guessthesong/dto";
import { RoomFlow, ROOMS } from "../gameplay/room-flow";
import { db } from "../database";
import { room } from "../database/schema/rooms.schema";
import { user } from "../database/schema/user.schema";

function generateRoomCode(): number {
    return Math.floor(100000 + Math.random() * 900000);
}

async function ensureTestUserExists(userId: string): Promise<void> {
    const existingUser = await db.select().from(user).where(eq(user.id, userId)).limit(1);

    if (existingUser.length === 0) {
        await db.insert(user).values({
            id: userId,
            username: "test_user",
            email: "test@example.com",
            password: "dummy_password_hash",
        });
        console.log("Test user created with ID:", userId);
    }
}

export async function createRoom(request: CreateRoomRequest, hostUserId: string): Promise<Room> {
    console.log("Creating room: ", request);

    // Ensure test user exists (for development purposes)
    await ensureTestUserExists(hostUserId);

    const roomCode = generateRoomCode();

    // Save room to database
    const [newRoom] = await db
        .insert(room)
        .values({
            hostUserId: hostUserId,
            name: request.name,
            roomCode: roomCode,
            pin: request.password ? parseInt(request.password) : null,
            roomStatus: "open",
            roundCount: request.numberOfRounds,
            playlistName: request.playlistName,
        })
        .returning();

    console.log("Room created in database: ", newRoom);

    ROOMS[newRoom.id] = new RoomFlow(request);

    return {
        id: newRoom.id,
        name: newRoom.name,
        players: [],
        password: newRoom.pin?.toString() || null,
        numberOfRounds: newRoom.roundCount,
        roundTime: request.roundTime,
        ownerPlayerName: request.ownerPlayerName, // FIXME: add and set ownerPlayerName properly in database entry
        playlistName: newRoom.playlistName,
    };
}
