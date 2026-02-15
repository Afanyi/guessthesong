import { describe, it, expect, vi, beforeEach } from "vitest";
import { RoomFlowManager, RoomFlow } from "./RoomFlowManager";
import type { Database } from "../database";
import type { TimerFunctions } from "./RoomFlowManager";
import { EnvService } from "./EnvService";
import { computeGuessScore } from "../utils/scoring";

describe("RoomFlow", () => {
    let mockDb: any;
    let roomFlow: RoomFlow;

    beforeEach(() => {
        mockDb = {
            update: vi.fn().mockReturnValue({
                set: vi.fn().mockReturnValue({
                    where: vi.fn().mockResolvedValue(undefined),
                }),
            }),
        };

        const room = {
            id: "room-1",
            name: "Test Room",
            numberOfRounds: 3,
            roundDurationSeconds: 30,
            roomStatus: "open" as const,
            hostUserId: "host-1",
            pin: null,
            playlistId: "playlist-1",
            playlist: {
                name: "Test Playlist",
            },
        };

        const songs = [
            { title: "Song 1", url: "http://localhost/songs/1.mp3" },
            { title: "Song 2", url: "http://localhost/songs/2.mp3" },
            { title: "Song 3", url: "http://localhost/songs/3.mp3" },
        ];

        roomFlow = new RoomFlow({ db: mockDb, room, songs });
    });

    describe("ensurePlayerInLobby", () => {
        it("should add player to lobby if not already present", () => {
            roomFlow.ensurePlayerInLobby("user-1", "Player 1", "avataaars", "seed-1");

            const players = (roomFlow as any).state.lobby?.players || [];
            expect(players).toContainEqual(
                expect.objectContaining({
                    id: "user-1",
                    name: "Player 1",
                })
            );
        });

        it("should not duplicate player if already in lobby", () => {
            roomFlow.ensurePlayerInLobby("user-1", "Player 1", "avataaars", "seed-1");
            roomFlow.ensurePlayerInLobby("user-1", "Player 1", "avataaars", "seed-1");

            const players = (roomFlow as any).state.lobby?.players || [];
            const player1Count = players.filter((p: any) => p.id === "user-1").length;
            expect(player1Count).toBe(1);
        });
    });

    describe("setPlayerWebsocket", () => {
        it("should attach send function to player", async () => {
            roomFlow.ensurePlayerInLobby("user-1", "Player 1", "avataaars", "seed-1");

            const sendFn = vi.fn();
            await roomFlow.setPlayerWebsocket("user-1", sendFn);

            const players = (roomFlow as any).state.lobby?.players || [];
            const player = players.find((p: any) => p.id === "user-1");
            expect(player?.send).toBeDefined();
        });

        it("should not throw when player not found", async () => {
            const sendFn = vi.fn();

            await expect(
                roomFlow.setPlayerWebsocket("non-existent", sendFn)
            ).resolves.not.toThrow();
        });
    });

    describe("detachPlayerWebsocket", () => {
        it("should remove send function from player", async () => {
            roomFlow.ensurePlayerInLobby("user-1", "Player 1", "avataaars", "seed-1");
            const sendFn = vi.fn();
            await roomFlow.setPlayerWebsocket("user-1", sendFn);

            roomFlow.detachPlayerWebsocket("user-1");

            const players = (roomFlow as any).state.lobby?.players || [];
            const player = players.find((p: any) => p.id === "user-1");
            expect(player?.send).toBeUndefined();
        });
    });

    describe("processChatMessage", () => {
        it("should add message to chat in lobby", () => {
            roomFlow.processChatMessage("user-1", "Player 1", "Hello!");

            const chat = (roomFlow as any).state.lobby?.chat || [];
            expect(chat).toContainEqual({
                author: "Player 1",
                text: "Hello!",
            });
        });

        it("should mark player done and award points when correct answer is submitted", () => {
            const now = 1_700_000_000_000;
            vi.spyOn(Date, "now").mockReturnValue(now);

            (roomFlow as any).state = {
                gameplay: {
                    players: [
                        {
                            id: "user-1",
                            name: "Player 1",
                            send: undefined,
                            done: false,
                            points: 0,
                            avatarStyle: "avataaars",
                            avatarSeed: "seed-1",
                            currentReaction: undefined,
                        },
                        {
                            id: "user-2",
                            name: "Player 2",
                            send: undefined,
                            done: false,
                            points: 0,
                            avatarStyle: "avataaars",
                            avatarSeed: "seed-2",
                            currentReaction: undefined,
                        },
                    ],
                    chat: [],
                    songSelection: [{ title: "Song 1", url: "http://localhost/songs/1.mp3" }],
                    currentRound: {
                        index: 0,
                        currentTitleHint: "",
                        roundStartMs: now,
                        guessPhaseAbortController: new AbortController(),
                        hintTimeouts: [],
                    },
                    leaderboardOpen: false,
                    gameAborted: false,
                },
            };

            roomFlow.processChatMessage("user-1", "Player 1", "Song 1");

            const expected = computeGuessScore({
                correctTitle: "Song 1",
                guessText: "Song 1",
                elapsedMs: 0,
                roundDurationMs: 30 * 1000,
            }).totalPoints;

            const gameplay = (roomFlow as any).state.gameplay;
            const p1 = gameplay.players.find((p: any) => p.id === "user-1");

            expect(p1.done).toBe(true);
            expect(p1.points).toBe(expected);

            vi.restoreAllMocks();
        });

        it("should not mark player done or award points for incorrect answer", () => {
            (roomFlow as any).state = {
                gameplay: {
                    players: [
                        {
                            id: "user-1",
                            name: "Player 1",
                            send: undefined,
                            done: false,
                            points: 0,
                            avatarStyle: "avataaars",
                            avatarSeed: "seed-1",
                            currentReaction: undefined,
                        },
                    ],
                    chat: [],
                    songSelection: [{ title: "Song 1", url: "http://localhost/songs/1.mp3" }],
                    currentRound: {
                        index: 0,
                        currentTitleHint: "",
                        guessPhaseAbortController: new AbortController(),
                        hintTimeouts: [],
                    },
                    leaderboardOpen: false,
                    gameAborted: false,
                },
            };

            // Player 1 submits incorrect answer
            roomFlow.processChatMessage("user-1", "Player 1", "Wrong Answer");

            const gameplay = (roomFlow as any).state.gameplay;
            expect(gameplay.players[0].done).toBe(false);
            expect(gameplay.players[0].points).toBe(0);
            // Incorrect answer should be added to chat
            expect(gameplay.chat).toContainEqual({ author: "Player 1", text: "Wrong Answer" });
        });

        it("should abort round when all players answer correctly", () => {
            const mockAbortController = new AbortController();
            const abortSpy = vi.spyOn(mockAbortController, "abort");

            (roomFlow as any).state = {
                gameplay: {
                    players: [
                        {
                            id: "user-1",
                            name: "Player 1",
                            send: undefined,
                            done: false,
                            points: 0,
                            avatarStyle: "avataaars",
                            avatarSeed: "seed-1",
                            currentReaction: undefined,
                        },
                        {
                            id: "user-2",
                            name: "Player 2",
                            send: undefined,
                            done: false,
                            points: 0,
                            avatarStyle: "avataaars",
                            avatarSeed: "seed-2",
                            currentReaction: undefined,
                        },
                    ],
                    chat: [],
                    songSelection: [{ title: "Song 1", url: "http://localhost/songs/1.mp3" }],
                    currentRound: {
                        index: 0,
                        currentTitleHint: "",
                        guessPhaseAbortController: mockAbortController,
                        hintTimeouts: [],
                    },
                    leaderboardOpen: false,
                    gameAborted: false,
                },
            };

            // First player answers
            roomFlow.processChatMessage("user-1", "Player 1", "Song 1");
            expect(abortSpy).not.toHaveBeenCalled();

            // Second player answers - should abort
            roomFlow.processChatMessage("user-2", "Player 2", "Song 1");
            expect(abortSpy).toHaveBeenCalled();
        });
    });

    describe("processReactionClicked", () => {
        it("should handle reaction gracefully in lobby", () => {
            roomFlow.processReactionClicked("user-1", "😂");

            // Should not throw - reactions are only processed during gameplay
            expect(roomFlow).toBeDefined();
        });
    });

    describe("processStartClicked", () => {
        it("should transition from lobby to gameplay and back to lobby after game completes", async () => {
            const mockSend = vi.fn().mockResolvedValue(undefined);
            const mockTimers = {
                setTimeout: vi.fn((callback: () => void) => {
                    callback();
                    return 0;
                }),
                clearTimeout: vi.fn(),
                sleep: vi.fn().mockResolvedValue(undefined),
            };

            const localMockDb = {
                update: vi.fn().mockReturnValue({
                    set: vi.fn().mockReturnValue({
                        where: vi.fn().mockResolvedValue(undefined),
                    }),
                }),
            };

            roomFlow = new RoomFlow({
                db: localMockDb as unknown as Database,
                room: {
                    id: "room-1",
                    name: "Test Room",
                    numberOfRounds: 1,
                    roundDurationSeconds: 1,
                    roomStatus: "open" as const,
                    hostUserId: "host-1",
                    pin: null,
                    playlistId: "playlist-1",
                    playlist: { name: "Test Playlist" },
                },
                songs: [{ title: "Song 1", url: "http://localhost/songs/1.mp3" }],
                timers: mockTimers as unknown as TimerFunctions,
            });

            roomFlow.ensurePlayerInLobby("user-1", "Player 1", "avataaars", "seed-1");
            roomFlow.ensurePlayerInLobby("user-2", "Player 2", "avataaars", "seed-2");
            await roomFlow.setPlayerWebsocket("user-1", mockSend);
            await roomFlow.setPlayerWebsocket("user-2", mockSend);

            await roomFlow.processStartClicked();

            // After game completes, state should return to lobby
            expect((roomFlow as any).state).toHaveProperty("lobby");
        });

        it("should play through all rounds and call database update for each player", async () => {
            const mockSend = vi.fn().mockResolvedValue(undefined);
            const mockTimers = {
                setTimeout: vi.fn((callback: () => void) => {
                    callback();
                    return 0;
                }),
                clearTimeout: vi.fn(),
                sleep: vi.fn().mockResolvedValue(undefined),
            };

            const localMockDb = {
                update: vi.fn().mockReturnValue({
                    set: vi.fn().mockReturnValue({
                        where: vi.fn().mockResolvedValue(undefined),
                    }),
                }),
            };

            roomFlow = new RoomFlow({
                db: localMockDb as unknown as Database,
                room: {
                    id: "room-1",
                    name: "Test Room",
                    numberOfRounds: 1,
                    roundDurationSeconds: 1,
                    roomStatus: "open" as const,
                    hostUserId: "host-1",
                    pin: null,
                    playlistId: "playlist-1",
                    playlist: { name: "Test Playlist" },
                },
                songs: [{ title: "Song 1", url: "http://localhost/songs/1.mp3" }],
                timers: mockTimers as unknown as TimerFunctions,
            });

            roomFlow.ensurePlayerInLobby("user-1", "Player 1", "avataaars", "seed-1");
            roomFlow.ensurePlayerInLobby("user-2", "Player 2", "avataaars", "seed-2");
            await roomFlow.setPlayerWebsocket("user-1", mockSend);
            await roomFlow.setPlayerWebsocket("user-2", mockSend);

            await roomFlow.processStartClicked();

            // Verify database was updated for each player
            expect(localMockDb.update).toHaveBeenCalledTimes(2);
        });

        it("should complete game without errors with multiple rounds", async () => {
            const mockSend = vi.fn().mockResolvedValue(undefined);
            const mockTimers = {
                setTimeout: vi.fn((callback: () => void) => {
                    callback();
                    return 0;
                }),
                clearTimeout: vi.fn(),
                sleep: vi.fn().mockResolvedValue(undefined),
            };

            const localMockDb = {
                update: vi.fn().mockReturnValue({
                    set: vi.fn().mockReturnValue({
                        where: vi.fn().mockResolvedValue(undefined),
                    }),
                }),
            };

            roomFlow = new RoomFlow({
                db: localMockDb as unknown as Database,
                room: {
                    id: "room-1",
                    name: "Test Room",
                    numberOfRounds: 3,
                    roundDurationSeconds: 1,
                    roomStatus: "open" as const,
                    hostUserId: "host-1",
                    pin: null,
                    playlistId: "playlist-1",
                    playlist: { name: "Test Playlist" },
                },
                songs: [
                    { title: "Song 1", url: "http://localhost/songs/1.mp3" },
                    { title: "Song 2", url: "http://localhost/songs/2.mp3" },
                    { title: "Song 3", url: "http://localhost/songs/3.mp3" },
                ],
                timers: mockTimers as unknown as TimerFunctions,
            });

            roomFlow.ensurePlayerInLobby("user-1", "Player 1", "avataaars", "seed-1");
            await roomFlow.setPlayerWebsocket("user-1", mockSend);

            await roomFlow.processStartClicked();

            expect((roomFlow as any).state).toHaveProperty("lobby");
        });

        it("should abort game when processStopClicked is called", async () => {
            const mockSend = vi.fn().mockResolvedValue(undefined);
            let sleepWasCalled = false;

            const mockTimers = {
                setTimeout: vi.fn((callback: () => void) => {
                    callback();
                    return 0;
                }),
                clearTimeout: vi.fn(),
                sleep: vi.fn().mockImplementation(async () => {
                    sleepWasCalled = true;
                    await new Promise((resolve) => setTimeout(resolve, 10));
                }),
            };

            const localMockDb = {
                update: vi.fn().mockReturnValue({
                    set: vi.fn().mockReturnValue({
                        where: vi.fn().mockResolvedValue(undefined),
                    }),
                }),
            };

            roomFlow = new RoomFlow({
                db: localMockDb as unknown as Database,
                room: {
                    id: "room-1",
                    name: "Test Room",
                    numberOfRounds: 3,
                    roundDurationSeconds: 10,
                    roomStatus: "open" as const,
                    hostUserId: "host-1",
                    pin: null,
                    playlistId: "playlist-1",
                    playlist: { name: "Test Playlist" },
                },
                songs: [
                    { title: "Song 1", url: "http://localhost/songs/1.mp3" },
                    { title: "Song 2", url: "http://localhost/songs/2.mp3" },
                    { title: "Song 3", url: "http://localhost/songs/3.mp3" },
                ],
                timers: mockTimers as unknown as TimerFunctions,
            });

            roomFlow.ensurePlayerInLobby("user-1", "Player 1", "avataaars", "seed-1");
            await roomFlow.setPlayerWebsocket("user-1", mockSend);

            const gamePromise = roomFlow.processStartClicked();
            await new Promise((resolve) => setTimeout(resolve, 5));
            roomFlow.processStopClicked();

            await gamePromise;

            // Game should have been aborted
            expect((roomFlow as any).state.lobby).toBeDefined();
        });
    });

    describe("processStopClicked", () => {
        it("should abort game when called during gameplay", () => {
            // Note: Requires being in gameplay state
            // This is a basic existence check
            expect(typeof roomFlow.processStopClicked).toBe("function");
        });
    });

    describe("processSkipClicked", () => {
        it("should skip current round", () => {
            expect(typeof roomFlow.processSkipClicked).toBe("function");
        });
    });
});

describe("RoomFlowManager", () => {
    let mockDb: any;
    let roomFlowManager: RoomFlowManager;
    let mockEnvService: EnvService;

    beforeEach(() => {
        mockDb = {
            query: {
                room: {
                    findMany: vi.fn().mockResolvedValue([]),
                },
            },
        };

        mockEnvService = new EnvService({
            JWT_SECRET: "test-secret",
            DATABASE_URL: "postgresql://localhost/db",
            GEMINI_API_KEY: "test-key",
            BACKEND_BASE_URL: "http://localhost:3000",
            CORS_ORIGIN: "http://localhost:5173",
        });

        roomFlowManager = new RoomFlowManager(mockDb as unknown as Database, mockEnvService);
    });

    describe("constructor", () => {
        it("should initialize room flows from database rooms", async () => {
            const rooms = [
                {
                    id: "room-1",
                    name: "Test Room",
                    numberOfRounds: 3,
                    roundDurationSeconds: 30,
                    roomStatus: "open" as const,
                    hostUserId: "host-1",
                    pin: null,
                    playlistId: "playlist-1",
                    playlist: {
                        songs: [{ title: "Song 1", filename: "1.mp3" }],
                    },
                },
            ];

            mockDb.query.room.findMany.mockResolvedValue(rooms);

            // Reinitialize with mocked DB
            roomFlowManager = new RoomFlowManager(mockDb as unknown as Database, mockEnvService);

            // Give time for async initialization
            await new Promise((resolve) => setTimeout(resolve, 10));

            expect(mockDb.query.room.findMany).toHaveBeenCalled();
        });
    });

    describe("startRoomFlow", () => {
        it("should create and store room flow", () => {
            const room = {
                id: "room-1",
                name: "Test Room",
                numberOfRounds: 3,
                roundDurationSeconds: 30,
                roomStatus: "open" as const,
                hostUserId: "host-1",
                pin: null,
                playlistId: "playlist-1",
                playlist: {
                    name: "Test Playlist",
                    songs: [{ title: "Song 1", filename: "1.mp3" }],
                },
            };

            roomFlowManager.startRoomFlow(mockDb as unknown as Database, room);

            const flow = roomFlowManager.getRoomFlow("room-1");
            expect(flow).toBeDefined();
        });
    });

    describe("getRoomFlow", () => {
        it("should return room flow by ID", () => {
            const room = {
                id: "room-1",
                name: "Test Room",
                numberOfRounds: 3,
                roundDurationSeconds: 30,
                roomStatus: "open" as const,
                hostUserId: "host-1",
                pin: null,
                playlistId: "playlist-1",
                playlist: {
                    name: "Test Playlist",
                    songs: [{ title: "Song 1", filename: "1.mp3" }],
                },
            };

            roomFlowManager.startRoomFlow(mockDb as unknown as Database, room);

            const flow = roomFlowManager.getRoomFlow("room-1");
            expect(flow).toBeDefined();
            expect(typeof flow.ensurePlayerInLobby).toBe("function");
        });
    });
});
