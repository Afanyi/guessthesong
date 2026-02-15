import { eq, and } from "drizzle-orm";
import WebSocket from "ws";
import jws from "jws";

import type { Database } from "../database";
import { room } from "../database/schema/rooms.schema";
import {
    CreateRoomRequest,
    CreateRoomResponse,
    Room,
    JoinRoomRequest,
    JoinRoomResponse,
    ClientToServerMessage,
} from "@guessthesong/dto";
import { RoomFlowManager } from "src/services/RoomFlowManager";
import { EnvService } from "src/services/EnvService";
import { DEFAULT_AVATAR_STYLE } from "src/utils/avatar";

export class JoinRoomError extends Error {
    constructor(
        message: string,
        public statusCode: number = 400
    ) {
        super(message);
        this.name = "JoinRoomError";
    }
}

export class RoomService {
    constructor(
        private readonly db: Database,
        private readonly roomFlowManager: RoomFlowManager,
        private readonly envService: EnvService
    ) {}

    private parseWsToken(tokenRaw: unknown): { roomId: string; userId: string } {
        if (typeof tokenRaw !== "string") throw new Error("missing token");

        const ok = jws.verify(tokenRaw, "HS256", this.envService.config.JWT_SECRET);
        if (!ok) throw new Error("invalid token signature");

        const decoded = jws.decode(tokenRaw);
        if (!decoded || typeof decoded.payload !== "string")
            throw new Error("invalid token payload");

        const payload = JSON.parse(decoded.payload) as { roomId: string; userId: string };
        if (!payload.roomId || !payload.userId) throw new Error("token missing roomId/userId");

        return payload;
    }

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
            with: { playlist: { with: { songs: true } } },
        });

        if (!roomWithPlaylist) {
            throw new Error("Failed to fetch created room");
        }

        console.log("Stored room flow", roomWithPlaylist.id);
        this.roomFlowManager.startRoomFlow(this.db, roomWithPlaylist);

        return roomWithPlaylist;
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

    async joinRoom(request: JoinRoomRequest, roomId: string): Promise<JoinRoomResponse> {
        // 1) Fetch room from database
        const dbRoom = await this.db.select().from(room).where(eq(room.id, roomId)).limit(1);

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

        // 3) Ensure participant exists in DB
        const userId = (request as Record<string, unknown>).userId as string | undefined;
        if (!userId) {
            throw new JoinRoomError("Missing userId in join request", 400);
        }

        // 4) Return WS token that contains ONLY trusted identity references
        const wsToken = jws.sign({
            header: { alg: "HS256" },
            payload: JSON.stringify({
                roomId,
                userId,
            }),
            secret: this.envService.config.JWT_SECRET,
        });

        const flow = this.roomFlowManager.getRoomFlow(roomId);
        const avatarSeed = userId; // Deterministic RNG seed for the avatar
        flow.ensurePlayerInLobby(userId, request.playerName, DEFAULT_AVATAR_STYLE, avatarSeed);

        return { wsToken };
    }

    async acceptConnection(
        ws: WebSocket.WebSocket,
        roomIdFromPath: string,
        tokenRaw: unknown
    ): Promise<void> {
        // 1) resolve identity (token required)
        if (typeof tokenRaw !== "string" || tokenRaw.length === 0) {
            throw new Error("missing token");
        }
        const token = this.parseWsToken(tokenRaw);
        if (token.roomId !== roomIdFromPath) {
            throw new Error("token roomId mismatch");
        }
        const userId = token.userId;

        // 2) fetch user (source of truth for username + avatar)
        const user = await this.db.query.user.findFirst({
            where: (user, { eq }) => eq(user.id, userId),
        });
        if (!user) throw new Error("user not found");

        const playerName = user.username;

        // 4) attach socket so broadcastState works
        const flow = this.roomFlowManager.getRoomFlow(roomIdFromPath);
        await flow.setPlayerWebsocket(userId, async (msg) => {
            // Do not crash the server if the client disconnects mid-broadcast
            if (ws.readyState !== WebSocket.OPEN) return;

            await new Promise<void>((resolve) => {
                try {
                    ws.send(JSON.stringify(msg), () => {
                        resolve();
                    });
                } catch {
                    resolve();
                }
            });
        });

        // 6) handle messages
        ws.onmessage = (rawMsg) => {
            if (typeof rawMsg.data !== "string") return;
            let msg: ClientToServerMessage;
            try {
                msg = ClientToServerMessage.parse(JSON.parse(rawMsg.data));
            } catch (error) {
                console.error(`Invalid WS message for room ${roomIdFromPath}:`, error);
                return;
            }

            if (msg.type === "chat") flow.processChatMessage(user.id, playerName, msg.text);
            else if (msg.type === "reaction") flow.processReactionClicked(user.id, msg.emoji);
            else if (msg.type === "start")
                void Promise.resolve(flow.processStartClicked()).catch((err: unknown) => {
                    console.error("processStartClicked failed", err);
                });
            else if (msg.type === "stop") flow.processStopClicked();
            // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
            else if (msg.type === "skip") flow.processSkipClicked();
            else msg satisfies never;
        };

        // 7) cleanup on close
        ws.on("close", () => {
            flow.detachPlayerWebsocket(userId);
        });
    }
}
