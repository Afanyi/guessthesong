import { z } from "zod";

import { AuthService } from "./services/auth.service";
import { AuthMiddleware } from "./services/auth.middleware";
import { RoomService } from "./services/room.service";
import { UserService } from "./services/user.service";
import {
    CreateUserRequest,
    LoginRequest,
    JoinRoomRequest,
    DownloadYoutubePlaylistRequest,
    ListPlaylistsResponse,
    GetRoomsResponse,
    CreateRoomRequest,
    LeaderboardQuery,
    LeaderboardResponse,
    GetAchievementsResponse,
    GetUserAchievementsResponse,
    NormalizeSongTitleRequest,
    NormalizeSongTitleResponse,
} from "@guessthesong/dto";
import { startDownloadPlaylistFromUrl } from "./services/playlist-downloader";
import { GeminiService } from "./services/gemini.service";
import { Database } from "./database";
import { SsePool } from "./services/sse-pool";
import { WsPool } from "./services/ws-pool";
import { Router as WsRouter } from "express-ws";
import { userAchievement } from "./database/schema/user_achievement.schema";
import { desc, sql } from "drizzle-orm";
import { user as userDb } from "src/database/schema";

export class Routes {
    constructor(
        private readonly authService: AuthService,
        private readonly roomService: RoomService,
        private readonly userService: UserService,
        private readonly db: Database,
        private readonly ssePool: SsePool,
        private readonly wsPool: WsPool,
        private readonly authMiddleware: AuthMiddleware,
        private readonly geminiService: GeminiService
    ) {}

    public makeRoutes(router: WsRouter) {
        // SSE Route for progress updates
        router.get("/sse/:id", (req, res) => {
            const { id } = req.params;

            // Set SSE headers
            res.writeHead(200, {
                "Content-Type": "text/event-stream",
                "Cache-Control": "no-cache",
                Connection: "keep-alive",
            });

            // Register the client with the pool
            this.ssePool.register(id, res);

            // Handle client disconnect
            req.on("close", () => {
                this.ssePool.unregister(id);
            });
        });
        router.post("/auth/register", async (req, res) => {
            const data = await CreateUserRequest.parseAsync(req.body);
            const result = await this.authService.registerUser(data);
            res.status(201).send(result);
        });
        router.post("/auth/login", async (req, res) => {
            const data = LoginRequest.parse(req.body);
            const result = await this.authService.loginUser(data);
            res.status(200).send(result);
        });
        // minimal “who am I” endpoint for frontend
        router.get("/auth/me", this.authMiddleware.verifyAccess, (req, res) => {
            res.status(200).send({ user: req.user });
        });

        // User Routes
        router.put("/users", this.authMiddleware.verifyAccess, async (req, res) => {
            if (!req.user) {
                return res.status(401).json({ errors: ["No or invalid authorization provided"] });
            }
            const result = await this.userService.updateUser(req.user.id, req.body);
            res.status(200).send(result);
        });
        router.delete("/users", this.authMiddleware.verifyAccess, async (req, res) => {
            if (!req.user) {
                return res.status(401).json({ errors: ["No or invalid authorization provided"] });
            }
            await this.userService.deleteUser(req.user.id);
            res.sendStatus(204);
        });
        router.get("/users/rooms", this.authMiddleware.verifyAccess, async (req, res) => {
            if (!req.user) {
                return res.status(401).json({ errors: ["No or invalid authorization provided"] });
            }
            const result = await this.roomService.getRoomsByUser(req.user.id);
            res.status(200).send(result);
        });

        // Room Routes
        router.get("/rooms", async (req, res) => {
            const rooms = await this.db.query.room.findMany({
                with: {
                    playlist: true,
                },
            });
            res.status(200).json(rooms satisfies GetRoomsResponse);
        });
        router.post("/rooms", this.authMiddleware.verifyAccess, async (req, res) => {
            const validation = CreateRoomRequest.safeParse(req.body);
            if (!validation.success) {
                return res
                    .status(400)
                    .json({ error: "Invalid request body", details: validation.error });
            }

            res.status(201).json(this.roomService.createRoom(validation.data));
        });
        router.delete("/rooms/:id", this.authMiddleware.verifyAccess, async (req, res) => {
            if (!req.user) {
                return res.status(401).json({ errors: ["No or invalid authorization provided"] });
            }
            await this.roomService.deleteRoom(String(req.params.id), req.user.id);
            res.sendStatus(204);
        });

        // Participant Routes
        router.post("/rooms/:roomId/join", this.authMiddleware.verifyAccess, async (req, res) => {
            console.log("[POST /rooms/:roomId/join] Joining room with id:", req.params.roomId);
            const roomId = z.string().parse(req.params.roomId);

            const joinReq = JoinRoomRequest.parse({
                ...(req.body ?? {}),
                userId: req.user!.id,
            });

            // NOTE: If authenticated, userId must match the auth identity (prevents spoofing).
            if (req.user && joinReq.userId !== req.user.id) {
                res.status(403).json({ error: "userId does not match authenticated user" });
                return;
            }

            const out = await this.roomService.joinRoom(joinReq, roomId); // returns { wsToken }
            res.status(200).json(out);
        });

        // Leaderboard Route
        router.get("/leaderboard", async (req, res) => {
            const { limit, offset } = LeaderboardQuery.parse(req.query);
            const data = await this.db
                .select({
                    position: sql<number>`
          CAST(
            dense_rank() over (order by ${userDb.totalScore} desc)
            AS INTEGER
          )
        `.as("position"),

                    id: userDb.id,
                    username: userDb.username,
                    gamesWon: userDb.gamesWon,
                    gamesPlayed: userDb.gamesPlayed,
                    totalScore: userDb.totalScore,

                    avatarStyle: userDb.avatarStyle,
                    avatarSeed: userDb.avatarSeed,
                })
                .from(userDb)
                .orderBy(desc(userDb.totalScore))
                .limit(limit)
                .offset(offset);
            return res.json(data satisfies LeaderboardResponse);
        });

        // Achievement Routes
        router.get("/achievements", async (_req, res) => {
            const achievements = await this.db.query.achievement.findMany();
            res.status(200).send(achievements satisfies GetAchievementsResponse);
        });

        // UserAchievement Routes
        router.get("/users/:userId/achievements", async (req, res) => {
            console.log(
                "[GET /users/:userId/achievements] Fetching achievements for user:",
                req.params.userId
            );
            const userId = z.string().uuid().parse(req.params.userId);

            // Sync achievements for this user based on their stats
            const user = await this.db.query.user.findFirst({
                where: (u, { eq }) => eq(u.id, userId),
                columns: { id: true, gamesWon: true, gamesPlayed: true, totalScore: true },
            });

            if (user) {
                const achievements = await this.db.query.achievement.findMany({
                    columns: { id: true, code: true },
                });
                const byCode = Object.fromEntries(achievements.map((a) => [a.code, a.id]));
                const toUnlock: string[] = [];

                if (user.gamesWon >= 1 && byCode["FIRST_WIN"]) toUnlock.push(byCode["FIRST_WIN"]);
                if (user.gamesPlayed >= 10 && byCode["VETERAN"]) toUnlock.push(byCode["VETERAN"]);
                if (user.totalScore >= 200 && byCode["HIGH_SCORE"])
                    toUnlock.push(byCode["HIGH_SCORE"]);

                if (toUnlock.length > 0) {
                    await this.db
                        .insert(userAchievement)
                        .values(toUnlock.map((achievementId) => ({ userId, achievementId })))
                        .onConflictDoNothing();
                }
            }

            const userAchievements = await this.db.query.userAchievement.findMany({
                where: (ua, { eq }) => eq(ua.userId, userId),
            });
            res.status(200).send(userAchievements satisfies GetUserAchievementsResponse);
        });

        router.get("/playlists", async (req, res) => {
            res.status(200).send({
                playlists: (await this.db.query.playlist.findMany()).map((p) => ({
                    name: p.name,
                    id: p.id,
                })),
            } satisfies ListPlaylistsResponse);
        });

        // Normalize Song Titles Route
        router.post("/normalize-song-title", async (req, res) => {
            const validation = NormalizeSongTitleRequest.safeParse(req.body);
            if (!validation.success) {
                return res
                    .status(400)
                    .json({ message: "Invalid request body", details: validation.error });
            }

            const normalizedTitles = await this.geminiService.normalizeSongTitles(
                validation.data.titles
            );
            return res.status(200).json({ normalizedTitles } satisfies NormalizeSongTitleResponse);
        });

        // Download YouTube Playlist Route
        router.post("/download-youtube-playlist", async (req, res) => {
            const validation = DownloadYoutubePlaylistRequest.safeParse(req.body);
            if (!validation.success) {
                return res
                    .status(400)
                    .json({ message: "Invalid request body", details: validation.error });
            }

            const result = await startDownloadPlaylistFromUrl(
                validation.data.url,
                this.wsPool,
                this.db
            );
            return res.status(200).json(result);
        });

        router.ws("/rooms/:roomId/ws", (ws, req) => {
            const roomId = z.string().parse(req.params.roomId);

            this.roomService.acceptConnection(ws, roomId, req.query.token).catch((err) => {
                console.error("[WS] acceptConnection failed:", err);
                try {
                    ws.close(1008, "WS auth failed");
                } catch {
                    //
                }
            });
        });

        router.ws("/ws/:id", (ws, req) => {
            const id = z.string().parse(req.params.id);
            this.wsPool.incoming(id, ws);
        });
    }
}
