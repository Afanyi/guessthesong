import { Router } from "express";
import { z } from "zod";

import { AchievementController } from "../controller/achievement.controller";
import { AuthController } from "../controller/auth.controller";
import { GuessController } from "../controller/guesses.controller";
import { HealthController } from "../controller/health.controller";
import {
    JoinRoomRequest,
    DownloadYoutubePlaylistRequest,
    ListPlaylistsResponse,
    ListRoomsResponse,
    CreateRoomRequest,
} from "@guessthesong/dto";
import { LeaderboardController } from "../controller/leaderboard.controller";
import { ParticipantController } from "../controller/room_players.controller";
import { RoomController } from "../controller/room.controller";
import { RoundController } from "../controller/round.controller";
import { SongsController } from "../controller/songs.controller";
import { UserAchievementController } from "../controller/user_achievement.controller";
import { UserController } from "../controller/user.controller";
import { joinRoom, JoinRoomError } from "./join-room";
import { startDownloadPlaylistFromUrl } from "./download-youtube-playlist";
import { verifyAccess } from "../middleware/auth.middleware";
import { Database } from "../database";
import { SsePool } from "../services/sse-pool";
import { room } from "../database/schema/rooms.schema";

export class Routes {
    private router: Router;

    constructor(
        private readonly achievementController: AchievementController,
        private readonly authController: AuthController,
        private readonly guessController: GuessController,
        private readonly healthController: HealthController,
        private readonly leaderboardController: LeaderboardController,
        private readonly participantController: ParticipantController,
        private readonly roomController: RoomController,
        private readonly roundController: RoundController,
        private readonly songsController: SongsController,
        private readonly userAchievementController: UserAchievementController,
        private readonly userController: UserController,
        private readonly db: Database,
        private readonly ssePool: SsePool
    ) {
        this.router = Router();
        this.initializeRoutes();
    }

    private initializeRoutes(): void {
        // Health Route
        this.router.get(
            "/health",
            this.healthController.getHealthStatus.bind(this.healthController)
        );

        // SSE Route for progress updates
        this.router.get("/sse/:id", (req, res) => {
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
        this.router.post(
            "/auth/register",
            this.authController.registerUser.bind(this.authController)
        );
        this.router.post("/auth/login", this.authController.loginUser.bind(this.authController));
        // minimal “who am I” endpoint for frontend
        this.router.get("/auth/me", verifyAccess, (req, res) => {
            res.status(200).send({ user: req.user });
        });

        // User Routes
        this.router.get("/users", this.userController.getUsers.bind(this.userController));
        this.router.post("/users", this.userController.createUser.bind(this.userController));
        this.router.put(
            "/users",
            verifyAccess,
            this.userController.updateUser.bind(this.userController)
        );
        this.router.delete(
            "/users",
            verifyAccess,
            this.userController.deleteUser.bind(this.userController)
        );
        // Rooms by creator (self-only)
        this.router.get(
            "/users/rooms",
            verifyAccess,
            this.roomController.getRoomsByUser.bind(this.roomController)
        );
        this.router.get(
            "/users/username/:username/id",
            this.userController.getUserIdByUsername.bind(this.userController)
        );
        this.router.get("/users/:id", this.userController.getUserById.bind(this.userController));

        // Room Routes
        this.router.get("/rooms", async (req, res) => {
            const rooms = await this.db.query.room.findMany({
                with: {
                    playlist: true,
                },
            });
            res.status(200).json(
                rooms.map((r) => ({
                    name: r.name,
                    id: r.id,
                    numberOfRounds: r.roundCount,
                    roundTime: r.roundDurationSeconds,
                    playlistName: r.playlist.name,
                    ownerPlayerName: r.hostUserId,
                    pin: r.pin,
                    players: [],
                    roomStatus: "TODO",
                })) satisfies ListRoomsResponse
            );
        });
        this.router.get("/rooms/:id", this.roomController.getRoomById.bind(this.roomController));
        this.router.post("/rooms", verifyAccess, async (req, res) => {
            const validation = CreateRoomRequest.safeParse(req.body);
            if (!validation.success) {
                return res.status(400).json({ error: "Invalid request body" });
            }

            const data = validation.data;
            const [createdRoom] = await this.db
                .insert(room)
                .values({
                    hostUserId: req.user!.id,
                    name: data.name,
                    roomCode: Math.floor(Math.random() * 1000000),
                    pin: data.pin,
                    roundCount: data.numberOfRounds,
                    roundDurationSeconds: data.roundTime,
                    playlistId: data.playlistName,
                    roomStatus: "open",
                })
                .returning();

            res.status(201).json(createdRoom);
        });
        this.router.put(
            "/rooms/:id",
            verifyAccess,
            this.roomController.updateRoom.bind(this.roomController)
        );
        this.router.delete(
            "/rooms/:id",
            verifyAccess,
            this.roomController.deleteRoom.bind(this.roomController)
        );
        // GET /rooms/:roomId/songs/random?category=Pop
        this.router.get(
            "/rooms/:roomId/songs/random",
            this.songsController.getRandomUnusedSongForRoom.bind(this.songsController)
        );

        // Participant Routes
        this.router.post("/rooms/:roomId/join", verifyAccess, async (req, res) => {
            try {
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

                const out = await joinRoom(joinReq, roomId); // returns { wsToken }
                res.status(200).json(out);
            } catch (err) {
                if (err instanceof JoinRoomError) {
                    res.status(err.statusCode).json({ error: err.message });
                    return;
                }
                if (err instanceof z.ZodError) {
                    res.status(400).json({ error: "Invalid request body", details: err.issues });
                    return;
                }
                console.error("Join failed:", err);
                res.status(500).json({ error: "Failed to join room" });
            }
        });

        this.router.get(
            "/rooms/:roomId/participants",
            this.participantController.getParticipantsByRoom.bind(this.participantController)
        );
        this.router.get(
            "/rooms/:roomId/participants/:userId",
            this.participantController.getParticipant.bind(this.participantController)
        );
        this.router.patch(
            "/rooms/:roomId/participants/:userId",
            this.participantController.updateParticipant.bind(this.participantController)
        );
        this.router.delete(
            "/rooms/:roomId/participants/:userId",
            this.participantController.deleteParticipant.bind(this.participantController)
        );

        // Leaderboard Route
        this.router.get(
            "/leaderboard",
            this.leaderboardController.getLeaderboard.bind(this.leaderboardController)
        );

        // Achievement Routes
        this.router.get(
            "/achievements",
            this.achievementController.getAchievements.bind(this.achievementController)
        );
        this.router.get(
            "/achievements/:id",
            this.achievementController.getAchievementById.bind(this.achievementController)
        );
        this.router.post(
            "/achievements",
            this.achievementController.createAchievement.bind(this.achievementController)
        );
        this.router.put(
            "/achievements/:id",
            this.achievementController.updateAchievement.bind(this.achievementController)
        );
        this.router.delete(
            "/achievements/:id",
            this.achievementController.deleteAchievement.bind(this.achievementController)
        );

        // UserAchievement Routes
        this.router.get(
            "/users/:userId/achievements",
            this.userAchievementController.getAchievementsForUser.bind(
                this.userAchievementController
            )
        );
        this.router.post(
            "/user-achievements",
            this.userAchievementController.createUserAchievement.bind(
                this.userAchievementController
            )
        );
        this.router.delete(
            "/users/:userId/achievements/:achievementId",
            this.userAchievementController.deleteUserAchievement.bind(
                this.userAchievementController
            )
        );

        // Songs Routes
        this.router.post("/songs", this.songsController.createSong.bind(this.songsController));
        this.router.get("/songs/:id", this.songsController.getSongById.bind(this.songsController));
        this.router.post(
            "/normalize-song-title",
            this.songsController.normalizeSongTitle.bind(this.songsController)
        );
        this.router.get("/playlists", async (req, res) => {
            res.status(200).send({
                playlists: (await this.db.query.playlist.findMany()).map((p) => ({
                    name: p.name,
                    id: p.id,
                })),
            } satisfies ListPlaylistsResponse);
        });

        // Download YouTube Playlist Route
        this.router.post("/download-youtube-playlist", async (req, res) => {
            const validation = DownloadYoutubePlaylistRequest.safeParse(req.body);
            if (!validation.success) {
                return res.status(400).json({ message: "Invalid request body" });
            }

            const result = await startDownloadPlaylistFromUrl(
                validation.data,
                this.db,
                this.ssePool
            );
            return res.status(200).json(result);
        });

        // Guess Routes
        this.router.post("/guesses", this.guessController.createGuess.bind(this.guessController));
        this.router.get(
            "/guesses/:id",
            this.guessController.getGuessById.bind(this.guessController)
        );
        this.router.patch(
            "/guesses/:id",
            this.guessController.updateGuess.bind(this.guessController)
        );
        this.router.delete(
            "/guesses/:id",
            this.guessController.deleteGuess.bind(this.guessController)
        );

        // Round Routes
        this.router.post("/rounds", this.roundController.createRound.bind(this.roundController));
        this.router.get("/round/:id", this.roundController.getRoundById.bind(this.roundController));
        this.router.get(
            "/rounds/:roomId/room",
            this.roundController.getRoundsOfRoomId.bind(this.roundController)
        );
        this.router.get(
            "/rounds/:roundId/guesses",
            this.guessController.getGuessesByRound.bind(this.guessController)
        );
        this.router.get(
            "/rounds/:roundId/guesses/:userId",
            this.guessController.getGuessByRoundUser.bind(this.guessController)
        );
        this.router.delete(
            "/rounds/:roundId/guesses/:userId",
            this.guessController.deleteGuessByRoundUser.bind(this.guessController)
        );
    }

    public getRouter(): Router {
        return this.router;
    }
}
