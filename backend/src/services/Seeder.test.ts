import { describe, it, expect, vi, beforeEach } from "vitest";
import { Seeder } from "./Seeder";
import type { Database } from "../database";
import type { RoomService } from "./RoomService";
import type { PasswordHasher } from "../utils/password-hasher";

describe("Seeder", () => {
    let mockDb: any;
    let mockRoomService: any;
    let mockPasswordHasher: any;
    let seeder: Seeder;

    beforeEach(() => {
        mockDb = {
            query: {
                user: { findFirst: vi.fn(), findMany: vi.fn() },
                achievement: { findFirst: vi.fn(), findMany: vi.fn() },
                song: { findFirst: vi.fn() },
                room: { findFirst: vi.fn() },
                playlist: { findMany: vi.fn() },
            },
            insert: vi.fn(),
        };

        mockRoomService = {
            createRoom: vi.fn(),
        };

        mockPasswordHasher = {
            hashPassword: vi.fn(),
        };

        seeder = new Seeder(
            mockDb as unknown as Database,
            mockRoomService as unknown as RoomService,
            mockPasswordHasher as unknown as PasswordHasher
        );
    });

    describe("seedUsers", () => {
        it("should not seed if users already exist", async () => {
            mockDb.query.user.findFirst.mockResolvedValue({ id: "user-1" });
            const consoleLogSpy = vi.spyOn(console, "log").mockImplementation(() => {});

            await seeder.seedUsers();

            expect(consoleLogSpy).toHaveBeenCalledWith("🌱 Users already seeded");
            expect(mockDb.insert).not.toHaveBeenCalled();

            consoleLogSpy.mockRestore();
        });

        it("should seed users if none exist", async () => {
            mockDb.query.user.findFirst.mockResolvedValue(null);
            mockPasswordHasher.hashPassword.mockResolvedValue("$2b$10$hashedpassword");

            const insertChain = {
                values: vi.fn().mockResolvedValue([]),
            };
            mockDb.insert.mockReturnValue(insertChain);

            await seeder.seedUsers();

            expect(mockDb.insert).toHaveBeenCalled();
            expect(insertChain.values).toHaveBeenCalled();
        });
    });

    describe("seedAchievements", () => {
        it("should not seed if achievements already exist", async () => {
            mockDb.query.achievement.findFirst.mockResolvedValue({ id: "achievement-1" });
            const consoleLogSpy = vi.spyOn(console, "log").mockImplementation(() => {});

            await seeder.seedAchievements();

            expect(consoleLogSpy).toHaveBeenCalledWith("🌱 Achievements already seeded");
            expect(mockDb.insert).not.toHaveBeenCalled();

            consoleLogSpy.mockRestore();
        });

        it("should seed achievements if none exist", async () => {
            mockDb.query.achievement.findFirst.mockResolvedValue(null);

            const insertChain = {
                values: vi.fn().mockResolvedValue([]),
            };
            mockDb.insert.mockReturnValue(insertChain);

            await seeder.seedAchievements();

            expect(mockDb.insert).toHaveBeenCalled();
            expect(insertChain.values).toHaveBeenCalledWith(
                expect.arrayContaining([
                    expect.objectContaining({
                        code: "FIRST_WIN",
                        name: "First Win",
                    }),
                ])
            );
        });
    });

    describe("seedUserAchievements", () => {
        it("should unlock achievements based on user stats", async () => {
            const users = [{ id: "user-1", gamesWon: 1, gamesPlayed: 10, totalScore: 200 }];
            const achievements = [
                { id: "ach-1", code: "FIRST_WIN" },
                { id: "ach-2", code: "VETERAN" },
                { id: "ach-3", code: "HIGH_SCORE" },
            ];

            mockDb.query.user.findMany.mockResolvedValue(users);
            mockDb.query.achievement.findMany.mockResolvedValue(achievements);

            const insertChain = {
                values: vi.fn().mockReturnThis(),
                onConflictDoNothing: vi.fn().mockResolvedValue([]),
            };
            mockDb.insert.mockReturnValue(insertChain);

            await seeder.seedUserAchievements();

            expect(insertChain.values).toHaveBeenCalledWith(
                expect.arrayContaining([
                    { userId: "user-1", achievementId: "ach-1" },
                    { userId: "user-1", achievementId: "ach-2" },
                    { userId: "user-1", achievementId: "ach-3" },
                ])
            );
        });
    });

    describe("seedRooms", () => {
        it("should not seed if rooms already exist", async () => {
            mockDb.query.room.findFirst.mockResolvedValue({ id: "room-1" });
            const consoleLogSpy = vi.spyOn(console, "log").mockImplementation(() => {});

            await seeder.seedRooms();

            expect(consoleLogSpy).toHaveBeenCalledWith("🌱 Rooms already seeded");
            expect(mockRoomService.createRoom).not.toHaveBeenCalled();

            consoleLogSpy.mockRestore();
        });

        it("should throw error if required users not found", async () => {
            mockDb.query.room.findFirst.mockResolvedValue(null);
            mockDb.query.user.findMany.mockResolvedValue([
                { id: "user-1", username: "Alice", email: "alice@test.com" },
            ]);
            mockDb.query.playlist.findMany.mockResolvedValue([{ id: "playlist-1", name: "Test" }]);

            await expect(seeder.seedRooms()).rejects.toThrow(
                "Cannot seed rooms because seeded users (Alice/Bob/Charlie) were not found."
            );
        });

        it("should throw error if no playlists found", async () => {
            mockDb.query.room.findFirst.mockResolvedValue(null);
            mockDb.query.user.findMany.mockResolvedValue([
                { id: "user-1", username: "Alice", email: "alice@test.com" },
                { id: "user-2", username: "Bob", email: "bob@test.com" },
                { id: "user-3", username: "Charlie", email: "charlie@test.com" },
            ]);
            mockDb.query.playlist.findMany.mockResolvedValue([]);

            await expect(seeder.seedRooms()).rejects.toThrow(
                "Cannot seed rooms because no playlists were found. Seed songs first."
            );
        });

        it("should create rooms when users and playlists exist", async () => {
            mockDb.query.room.findFirst.mockResolvedValue(null);
            mockDb.query.user.findMany.mockResolvedValue([
                { id: "user-1", username: "Alice", email: "alice@test.com" },
                { id: "user-2", username: "Bob", email: "bob@test.com" },
                { id: "user-3", username: "Charlie", email: "charlie@test.com" },
            ]);
            mockDb.query.playlist.findMany.mockResolvedValue([{ id: "playlist-1", name: "Test" }]);

            mockRoomService.createRoom.mockResolvedValue({});

            await seeder.seedRooms();

            expect(mockRoomService.createRoom).toHaveBeenCalledTimes(3);
            expect(mockRoomService.createRoom).toHaveBeenCalledWith(
                expect.objectContaining({
                    name: "Alice's Pop Room",
                    hostUserId: "user-1",
                })
            );
        });
    });

    describe("seedSongs", () => {
        it("should not seed if songs already exist", async () => {
            mockDb.query.song.findFirst.mockResolvedValue({ id: "song-1" });
            const consoleLogSpy = vi.spyOn(console, "log").mockImplementation(() => {});

            await seeder.seedSongs();

            expect(consoleLogSpy).toHaveBeenCalledWith("🌱 Songs already seeded");
            expect(mockDb.insert).not.toHaveBeenCalled();

            consoleLogSpy.mockRestore();
        });

        it("should seed songs when none exist", async () => {
            mockDb.query.song.findFirst.mockResolvedValue(null);
            const consoleLogSpy = vi.spyOn(console, "log").mockImplementation(() => {});

            const mockChain = {
                values: vi.fn().mockReturnThis(),
                returning: vi.fn().mockResolvedValue([{ id: "playlist-1" }]),
            };
            mockDb.insert.mockReturnValue(mockChain);

            await seeder.seedSongs();

            expect(consoleLogSpy).toHaveBeenCalledWith("🌱 Seeding songs...");
            expect(mockDb.insert).toHaveBeenCalled();
            // Songs seeded is called with playlist count
            expect(consoleLogSpy).toHaveBeenCalledWith(expect.stringMatching(/✅ Songs seeded/));

            consoleLogSpy.mockRestore();
        });
    });
});
