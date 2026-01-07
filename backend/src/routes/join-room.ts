import { JoinRoomRequest, JoinRoomResponse } from "@guessthesong/dto";
import { db } from "../database";
import { room } from "../database/schema/rooms.schema";
import { eq } from "drizzle-orm";
import jws from "jws";

// repositories (recommended). If you don't have these constructors here,
// you can keep direct db queries, but repositories are cleaner.
import { ParticipantRepository } from "../database/repository/room_players.repository";

// NOTE: remove ROOMS usage completely
// import { ROOMS } from "src/gameplay/room-flow";

export class JoinRoomError extends Error {
  constructor(message: string, public statusCode: number = 400) {
    super(message);
    this.name = "JoinRoomError";
  }
}

/** Use env secret (NEVER hardcode) */
function getServerSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    // ok in dev, but make sure you set it in prod
    return "dev-secret";
  }
  return secret;
}

/**
 * IMPORTANT:
 * - JoinRoomRequest must include userId (UUID) or you must have auth that provides it.
 * - If you don't have userId yet, add it to DTO. Do NOT use playerName as identity.
 */
export async function joinRoom(
  request: JoinRoomRequest,
  roomId: string
): Promise<JoinRoomResponse> {
  // 1) Fetch room from database
  const dbRoom = await db.select().from(room).where(eq(room.id, roomId)).limit(1);

  if (dbRoom.length === 0) {
    throw new JoinRoomError("Room not found", 404);
  }

  const roomData = dbRoom[0];

  // 2) Validate PIN if room has one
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

  // 3) Ensure participant exists in DB (source of truth)
  // We need a stable identity. This should be request.userId.
  const userId = (request as any).userId as string | undefined;
  if (!userId) {
    throw new JoinRoomError("Missing userId in join request", 400);
  }

  const participantRepo = new ParticipantRepository(db);

  const existing = await participantRepo.getParticipant(roomId, userId);
  if (!existing) {
        await participantRepo.createParticipant({
        roomId,
        userId,
        score: 0, // server-initialized
        });
  }

  // 4) Return WS token that contains ONLY trusted identity references
  // (NEVER put playerName/avatar in token payload as identity)
  const secret = getServerSecret();

  const wsToken = jws.sign({
    header: { alg: "HS256" },
    payload: JSON.stringify({
      roomId,
      userId,
    }),
    secret,
  });

  return { wsToken };
}
