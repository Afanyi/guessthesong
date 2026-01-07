import { eq } from "drizzle-orm";
import { CreateRoom, DbRoom } from "@guessthesong/dto";
import { db } from "../database";
import { room } from "../database/schema/rooms.schema";
import { user } from "../database/schema/user.schema";

function generateRoomCode(): number {
    return Math.floor(100000 + Math.random() * 900000);
}

// Optional dev helper (keep if you really need it)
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

export async function createRoom(request: CreateRoom, hostUserId: string): Promise<DbRoom> {
    console.log("Creating room:", request);

    await ensureTestUserExists(hostUserId);

    const roomCode = generateRoomCode();

    // Insert into DB (source of truth)
    const [newRoom] = await db
        .insert(room)
        .values({
            hostUserId,
            name: request.name,
            roomCode,
            pin: request.pin ?? null,
            roomStatus: "open",
            roundCount: request.roundCount,
            roundDurationSeconds: request.roundDurationSeconds ?? 60, // IMPORTANT
            category: request.category as any,
        })
        .returning();

    if (!newRoom) {
        throw new Error("Failed to create room");
    }

    console.log("Room created in database:", newRoom);

    // IMPORTANT: DO NOT create RoomFlow here anymore.
    // RoomFlowManager will create it lazily when users connect via WS.

    // Return DB room DTO directly
    return newRoom as unknown as DbRoom;
}
