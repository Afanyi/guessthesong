import { JoinRoomRequest, JoinRoomResponse } from "@guessthesong/dto";
import { db } from "../database";
import { room } from "../database/schema/rooms.schema";
import { eq } from "drizzle-orm";
import jws from "jws";
import { ROOMS } from "src/gameplay/room-flow";

export class JoinRoomError extends Error {
    constructor(message: string, public statusCode: number = 400) {
        super(message);
        this.name = "JoinRoomError";
    }
}

// TODO: put into env variable
export const SERVER_SECRET = "your mom";

export async function joinRoom(
    request: JoinRoomRequest,
    roomId: string
): Promise<JoinRoomResponse> {
    // Fetch room from database
    const dbRoom = await db.select().from(room).where(eq(room.id, roomId)).limit(1);

    if (dbRoom.length === 0) {
        throw new JoinRoomError("Room not found", 404);
    }

    const roomData = dbRoom[0];

    // Validate password if room has one
    if (roomData.pin !== null) {
        const providedPassword = request.password;
        const roomPin = roomData.pin.toString();

        if (!providedPassword) {
            throw new JoinRoomError("This room requires a password", 401);
        }

        if (providedPassword !== roomPin) {
            throw new JoinRoomError("Incorrect password", 401);
        }
    }

    ROOMS[roomId]?.addPlayer(request.playerName, request.avatarEmoji);

    return {
        wsToken: jws.sign({
            header: { alg: "HS256" },
            payload: JSON.stringify(request),
            secret: SERVER_SECRET,
        }),
    };
}
