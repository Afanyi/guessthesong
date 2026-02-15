import { describe, it, expect, vi, beforeEach } from "vitest";

import type { UpdateUserRequest } from "@guessthesong/dto";

import type { Database } from "../database";
import { Jwt } from "../utils/jwt";
import { PasswordHasher } from "../utils/password-hasher";
import { UserService } from "./UserService";

describe("UserService", () => {
    let mockDb: any;
    let mockJwt: any;
    let mockPasswordHasher: any;
    let userService: UserService;

    beforeEach(() => {
        mockDb = {
            update: vi.fn(),
            query: {
                user: {
                    findFirst: vi.fn(),
                },
            },
            delete: vi.fn(),
        };

        mockJwt = {
            generateToken: vi.fn(),
        };

        mockPasswordHasher = {
            hashPassword: vi.fn(async (p: string) => `hashed:${p}`),
        };

        userService = new UserService(
            mockDb as unknown as Database,
            mockJwt as unknown as Jwt,
            mockPasswordHasher as unknown as PasswordHasher
        );
    });

    describe("updateUser", () => {
        it("should update user and return updated user with new token", async () => {
            const userId = "user-123";
            const updateData: UpdateUserRequest = {
                username: "newusername",
                email: "new@example.com",
            };

            const updatedUser = {
                id: userId,
                email: "new@example.com",
                username: "newusername",
                password: "hash",
                gamesWon: 0,
                gamesPlayed: 0,
                totalScore: 0,
            };

            const mockChain = {
                set: vi.fn().mockReturnThis(),
                where: vi.fn().mockReturnThis(),
                returning: vi.fn().mockResolvedValue([updatedUser]),
            };

            mockDb.update.mockReturnValue(mockChain);
            mockJwt.generateToken.mockReturnValue("new-token");

            const result = await userService.updateUser(userId, updateData);

            expect(result.user).toEqual({
                ...updatedUser,
                password: undefined,
            });
            expect(result.accessToken).toBe("new-token");
            expect(mockJwt.generateToken).toHaveBeenCalledWith({
                email: updatedUser.email,
                id: updatedUser.id,
                username: updatedUser.username,
            });
        });
    });

    describe("deleteUser", () => {
        it("should throw error when user does not exist", async () => {
            const userId = "non-existent";
            mockDb.query.user.findFirst.mockResolvedValue(null);

            await expect(userService.deleteUser(userId)).rejects.toThrow("User not found");
        });

        it("should delete user when user exists", async () => {
            const userId = "user-123";
            const existingUser = {
                id: userId,
                email: "test@example.com",
                username: "testuser",
            };

            mockDb.query.user.findFirst.mockResolvedValue(existingUser);

            const mockChain = {
                where: vi.fn().mockReturnThis(),
                returning: vi.fn().mockResolvedValue([existingUser]),
            };

            mockDb.delete.mockReturnValue(mockChain);

            await userService.deleteUser(userId);

            expect(mockDb.delete).toHaveBeenCalled();
            expect(mockChain.returning).toHaveBeenCalled();
        });
    });
});
