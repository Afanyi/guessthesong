import { describe, it, expect, vi, beforeEach } from "vitest";
import { RoomService, JoinRoomError } from "./RoomService";
import type { Database } from "../database";
import { RoomFlowManager } from "./RoomFlowManager";

describe("RoomService", () => {
    let mockDb: any;
    let mockRoomFlowManager: any;
    let roomService: RoomService;

    beforeEach(() => {
        mockDb = {
            query: {
                room: {
                    findFirst: vi.fn(),
                    findMany: vi.fn(),
                },
                user: {
                    findFirst: vi.fn(),
                },
            },
            select: vi.fn(),
            insert: vi.fn(),
            update: vi.fn(),
            delete: vi.fn(),
        };

        mockRoomFlowManager = {
            startRoomFlow: vi.fn(),
            getRoomFlow: vi.fn(),
        };

        roomService = new RoomService(
            mockDb as unknown as Database,
            mockRoomFlowManager as unknown as RoomFlowManager
        );
    });

    describe("getRooms", () => {
        it("should return all rooms with playlists", async () => {
            const rooms = [
                {
                    id: "room-1",
                    name: "Room 1",
                    playlist: { id: "playlist-1" },
                },
            ];

            mockDb.query.room.findMany.mockResolvedValue(rooms);

            const result = await roomService.getRooms();

            expect(result).toEqual(rooms);
            expect(mockDb.query.room.findMany).toHaveBeenCalledWith({
                with: { playlist: true },
            });
        });
    });

    describe("getRoomById", () => {
        it("should return room with matching ID", async () => {
            const room = {
                id: "room-1",
                name: "Room 1",
                playlist: { id: "playlist-1" },
            };

            mockDb.query.room.findFirst.mockResolvedValue(room);

            const result = await roomService.getRoomById("room-1");

            expect(result).toEqual(room);
        });

        it("should return undefined when room not found", async () => {
            mockDb.query.room.findFirst.mockResolvedValue(undefined);

            const result = await roomService.getRoomById("non-existent");

            expect(result).toBeUndefined();
        });
    });

    describe("createRoom", () => {
        it("should create room and start room flow", async () => {
            const request = {
                name: "New Room",
                hostUserId: "user-1",
                pin: 1234,
                numberOfRounds: 10,
                roundDurationSeconds: 90,
                playlistId: "playlist-1",
            };

            const newRoom = {
                id: "room-1",
                ...request,
                roomStatus: "open",
            };

            const roomWithPlaylist = {
                ...newRoom,
                playlist: {
                    id: "playlist-1",
                    songs: [{ id: "song-1", title: "Song 1" }],
                },
            };

            const insertChain = {
                values: vi.fn().mockReturnThis(),
                returning: vi.fn().mockResolvedValue([newRoom]),
            };

            mockDb.insert.mockReturnValue(insertChain);
            mockDb.query.room.findFirst.mockResolvedValue(roomWithPlaylist);

            const result = await roomService.createRoom(request);

            expect(result).toEqual(roomWithPlaylist);
            expect(mockRoomFlowManager.startRoomFlow).toHaveBeenCalledWith(
                mockDb,
                roomWithPlaylist
            );
        });

        it("should throw error if room not found after creation", async () => {
            const request = {
                name: "New Room",
                hostUserId: "user-1",
                pin: 1234,
                numberOfRounds: 10,
                roundDurationSeconds: 90,
                playlistId: "playlist-1",
            };

            const newRoom = {
                id: "room-1",
                ...request,
                roomStatus: "open",
            };

            const insertChain = {
                values: vi.fn().mockReturnThis(),
                returning: vi.fn().mockResolvedValue([newRoom]),
            };

            mockDb.insert.mockReturnValue(insertChain);
            mockDb.query.room.findFirst.mockResolvedValue(null);

            await expect(roomService.createRoom(request)).rejects.toThrow(
                "Failed to fetch created room"
            );
        });
    });

    describe("deleteRoom", () => {
        it("should return error when room does not exist", async () => {
            mockDb.query.room.findFirst.mockResolvedValue(null);

            const result = await roomService.deleteRoom("room-id", "user-id");

            expect(result).toEqual({ ok: false, msg: "Room not found" });
        });

        it("should return error when user is not room host", async () => {
            const room = {
                id: "room-1",
                hostUserId: "other-user",
            };

            mockDb.query.room.findFirst.mockResolvedValue(room);

            const result = await roomService.deleteRoom("room-1", "user-id");

            expect(result).toEqual({ ok: false, msg: "Unauthorized" });
        });

        it("should delete room when user is host", async () => {
            const room = {
                id: "room-1",
                hostUserId: "user-id",
            };

            mockDb.query.room.findFirst.mockResolvedValue(room);

            const deleteChain = {
                where: vi.fn().mockReturnThis(),
                returning: vi.fn().mockResolvedValue([room]),
            };

            mockDb.delete.mockReturnValue(deleteChain);

            const result = await roomService.deleteRoom("room-1", "user-id");

            expect(result).toEqual({ ok: true });
            expect(mockDb.delete).toHaveBeenCalled();
        });
    });

    describe("getRoomsByUser", () => {
        it("should return rooms hosted by user", async () => {
            const rooms = [
                {
                    id: "room-1",
                    hostUserId: "user-1",
                    name: "Room 1",
                    playlist: { id: "playlist-1" },
                },
            ];

            mockDb.query.room.findMany.mockResolvedValue(rooms);

            const result = await roomService.getRoomsByUser("user-1");

            expect(result).toEqual(rooms);
            expect(mockDb.query.room.findMany).toHaveBeenCalledWith(
                expect.objectContaining({
                    where: expect.any(Function),
                    with: { playlist: true },
                })
            );
        });
    });

    describe("joinRoom", () => {
        it("should throw error when room not found", async () => {
            const selectChain = {
                from: vi.fn().mockReturnThis(),
                where: vi.fn().mockReturnThis(),
                limit: vi.fn().mockResolvedValue([]),
            };

            mockDb.select.mockReturnValue(selectChain);

            const request = { password: "", playerName: "Player" };

            await expect(roomService.joinRoom(request as any, "room-1")).rejects.toThrow(
                new JoinRoomError("Room not found", 404)
            );
        });

        it("should throw error when room requires password but none provided", async () => {
            const room = {
                id: "room-1",
                pin: 1234,
            };

            const selectChain = {
                from: vi.fn().mockReturnThis(),
                where: vi.fn().mockReturnThis(),
                limit: vi.fn().mockResolvedValue([room]),
            };

            mockDb.select.mockReturnValue(selectChain);

            const request = { playerName: "Player" };

            await expect(roomService.joinRoom(request as any, "room-1")).rejects.toThrow(
                new JoinRoomError("This room requires a password", 401)
            );
        });

        it("should throw error when password is incorrect", async () => {
            const room = {
                id: "room-1",
                pin: 1234,
            };

            const selectChain = {
                from: vi.fn().mockReturnThis(),
                where: vi.fn().mockReturnThis(),
                limit: vi.fn().mockResolvedValue([room]),
            };

            mockDb.select.mockReturnValue(selectChain);

            const request = { password: "9999", playerName: "Player", userId: "user-1" };

            await expect(roomService.joinRoom(request as any, "room-1")).rejects.toThrow(
                new JoinRoomError("Incorrect password", 401)
            );
        });

        it("should return wsToken when joining room", async () => {
            const room = {
                id: "room-1",
                pin: null,
            };

            const selectChain = {
                from: vi.fn().mockReturnThis(),
                where: vi.fn().mockReturnThis(),
                limit: vi.fn().mockResolvedValue([room]),
            };

            mockDb.select.mockReturnValue(selectChain);

            const mockFlow = {
                ensurePlayerInLobby: vi.fn(),
            };
            mockRoomFlowManager.getRoomFlow.mockReturnValue(mockFlow);

            const request = { playerName: "Player", userId: "user-1" };

            const result = await roomService.joinRoom(request as any, "room-1");

            expect(result.wsToken).toBeDefined();
            expect(mockFlow.ensurePlayerInLobby).toHaveBeenCalledWith(
                "user-1",
                "Player",
                expect.any(String),
                "user-1"
            );
        });

        it("should throw error when userId is missing in request", async () => {
            const room = {
                id: "room-1",
                pin: null,
            };

            const selectChain = {
                from: vi.fn().mockReturnThis(),
                where: vi.fn().mockReturnThis(),
                limit: vi.fn().mockResolvedValue([room]),
            };

            mockDb.select.mockReturnValue(selectChain);

            const request = { playerName: "Player" };

            await expect(roomService.joinRoom(request as any, "room-1")).rejects.toThrow(
                new JoinRoomError("Missing userId in join request", 400)
            );
        });
    });

    describe("acceptConnection", () => {
        it("should throw error when token is missing", async () => {
            const mockWs = { readyState: 1, on: vi.fn() };

            await expect(
                roomService.acceptConnection(mockWs as any, "room-1", null)
            ).rejects.toThrow("missing token");
        });

        it("should throw error when token roomId does not match", async () => {
            const mockWs = { readyState: 1, on: vi.fn() };

            // Create a valid JWT but for different room
            const jws = require("jws");
            const token = jws.sign({
                header: { alg: "HS256" },
                payload: JSON.stringify({
                    roomId: "other-room",
                    userId: "user-1",
                }),
                secret: process.env.JWT_SECRET || "secret",
            });

            await expect(
                roomService.acceptConnection(mockWs as any, "room-1", token)
            ).rejects.toThrow("token roomId mismatch");
        });

        it("should throw error when user not found in database", async () => {
            const mockWs = { readyState: 1, on: vi.fn() };
            mockDb.query.user.findFirst.mockResolvedValue(null);

            // Create a valid JWT
            const jws = require("jws");
            const token = jws.sign({
                header: { alg: "HS256" },
                payload: JSON.stringify({
                    roomId: "room-1",
                    userId: "user-1",
                }),
                secret: process.env.JWT_SECRET || "secret",
            });

            await expect(
                roomService.acceptConnection(mockWs as any, "room-1", token)
            ).rejects.toThrow("user not found");
        });
    });
});
