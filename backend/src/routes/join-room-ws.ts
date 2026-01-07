import WebSocket from "ws";
import jws from "jws";
import { ClientToServerMessage } from "@guessthesong/dto";
import { DI } from "../dependency-injection";

type WsTokenPayload = { roomId: string; userId: string };

function getServerSecret(): string {
    // Use the same secret you use when you sign tokens in join-room.ts
    return process.env.JWT_SECRET ?? "dev-secret";
}

function parseToken(tokenRaw: unknown): WsTokenPayload {
    if (typeof tokenRaw !== "string") throw new Error("missing token");

    const secret = getServerSecret();
    const ok = jws.verify(tokenRaw, "HS256", secret);
    if (!ok) throw new Error("invalid token signature");

    const decoded = jws.decode(tokenRaw);
    if (!decoded || typeof decoded.payload !== "string") throw new Error("invalid token payload");

    const payload = JSON.parse(decoded.payload) as WsTokenPayload;
    if (!payload.roomId || !payload.userId) throw new Error("token missing roomId/userId");

    return payload;
}

async function ensureParticipant(roomId: string, userId: string) {
    const existing = await DI.repositories.participant.getParticipant(roomId, userId);
    if (existing) return existing;

    // your schema seems to require score - default to 0
    return await DI.repositories.participant.createParticipant({
        roomId,
        userId,
        score: 0,
    } as any);
}

export async function acceptConnection(
    ws: WebSocket.WebSocket,
    roomIdFromPath: string,
    tokenRaw: unknown,
    userIdRaw?: unknown
) {
    // 1) resolve identity
    let userId: string;
    let roomIdFromToken: string | null = null;

    if (typeof tokenRaw === "string" && tokenRaw.length > 0) {
        const token = parseToken(tokenRaw);
        roomIdFromToken = token.roomId;
        userId = token.userId;
    } else {
        // fallback support (optional)
        if (typeof userIdRaw !== "string" || userIdRaw.length === 0) {
            throw new Error("missing token (or userId fallback)");
        }
        userId = userIdRaw;
    }

    if (roomIdFromToken && roomIdFromToken !== roomIdFromPath) {
        throw new Error("token roomId mismatch");
    }

    // 2) fetch user (source of truth for username + avatar)
    const user = await DI.repositories.user.getUserById(userId);
    if (!user) throw new Error("user not found");

    const playerName = user.username;

    // 3) ensure participant exists in DB
    await ensureParticipant(roomIdFromPath, userId);

    // 4) get or create gameplay flow (RAM state)
    const flow = await DI.gameplay.roomFlowManager.getOrCreate(roomIdFromPath);

    // 5) attach socket so broadcastState works
    await DI.gameplay.roomFlowManager.attachUserSocket({
        roomId: roomIdFromPath,
        userId,
        send: async (msg) => {
            // Do not crash the server if the client disconnects mid-broadcast
            if (ws.readyState !== WebSocket.OPEN) return;

            await new Promise<void>((resolve) => {
                try {
                    ws.send(JSON.stringify(msg), () => resolve());
                } catch {
                    resolve();
                }
            });
        },
    });

    // 6) handle messages
    ws.onmessage = (data) => {
        let msg: ClientToServerMessage;
        try {
            msg = ClientToServerMessage.parse(JSON.parse(data.data.toString()));
        } catch (error) {
            console.error(`Invalid WS message for room ${roomIdFromPath}:`, error);
            return;
        }

        if (msg.type === "chat") flow.processChatMessage(playerName, msg.text);
        else if (msg.type === "reaction") flow.processReactionClicked(playerName, msg.emoji);
        else if (msg.type === "start") flow.processStartClicked(playerName);
        else if (msg.type === "stop") flow.processStopClicked(playerName);
        else if (msg.type === "skip") flow.processSkipClicked(playerName);
        else if (msg.type === "configure") flow.processConfigureRoom(playerName);
        else msg satisfies never;
    };

    // 7) cleanup on close
    ws.on("close", () => {
        DI.gameplay.roomFlowManager
            .detachUserSocket({ roomId: roomIdFromPath, userId })
            .catch((err) => console.error("detachUserSocket error:", err));
    });
}
