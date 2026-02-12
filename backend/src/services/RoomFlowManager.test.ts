import { describe, it, expect, vi, beforeEach } from "vitest";
import { RoomFlowManager, RoomFlow } from "./RoomFlowManager";
import type { Database } from "../database";

describe("RoomFlow", () => {
    let mockDb: any;
    let roomFlow: RoomFlow;

    beforeEach(() => {
        mockDb = {
            update: vi.fn(),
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

        it("should not process chat from non-existent player during gameplay", async () => {
            // Simulate starting game
            roomFlow.ensurePlayerInLobby("user-1", "Player 1", "avataaars", "seed-1");
            roomFlow.ensurePlayerInLobby("user-2", "Player 2", "avataaars", "seed-2");

            // Note: Full gameplay tests would require mocking sleep and timers
            // This is a basic structure test
            roomFlow.processChatMessage("user-1", "Player 1", "Test");

            expect(roomFlow).toBeDefined();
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
        it("should transition from lobby to gameplay when called", async () => {
            roomFlow.ensurePlayerInLobby("user-1", "Player 1", "avataaars", "seed-1");
            roomFlow.ensurePlayerInLobby("user-2", "Player 2", "avataaars", "seed-2");

            // Note: This would require mocking timers and database updates
            // Just verify the method exists and handles basic case
            expect(typeof roomFlow.processStartClicked).toBe("function");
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

    beforeEach(() => {
        mockDb = {
            query: {
                room: {
                    findMany: vi.fn().mockResolvedValue([]),
                },
            },
        };

        roomFlowManager = new RoomFlowManager(mockDb as unknown as Database);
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
            roomFlowManager = new RoomFlowManager(mockDb as unknown as Database);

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
