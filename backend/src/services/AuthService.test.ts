import { describe, it, expect, vi, beforeEach } from "vitest";
import { AuthService } from "./AuthService";
import type { Database } from "../database";
import { PasswordHasher } from "../utils/password-hasher";
import { Jwt } from "../utils/jwt";
import type { CreateUserRequest, LoginRequest } from "@guessthesong/dto";

describe("AuthService", () => {
    let mockDb: any;
    let mockPasswordHasher: any;
    let mockJwt: any;
    let authService: AuthService;

    beforeEach(() => {
        mockDb = {
            query: {
                user: {
                    findFirst: vi.fn(),
                },
            },
            insert: vi.fn(),
        };

        mockPasswordHasher = {
            hashPassword: vi.fn(),
            comparePasswordWithHash: vi.fn(),
        };

        mockJwt = {
            generateToken: vi.fn(),
        };

        authService = new AuthService(
            mockDb as unknown as Database,
            mockPasswordHasher as unknown as PasswordHasher,
            mockJwt as unknown as Jwt
        );
    });

    describe("registerUser", () => {
        it("should throw error when user already exists", async () => {
            const data: CreateUserRequest = {
                email: "existing@example.com",
                username: "existinguser",
                password: "password123",
            };

            mockDb.query.user.findFirst.mockResolvedValue({
                id: "user-1",
                email: data.email,
            });

            await expect(authService.registerUser(data)).rejects.toThrow("User already exists");
        });

        it("should register new user with hashed password", async () => {
            const data: CreateUserRequest = {
                email: "new@example.com",
                username: "newuser",
                password: "password123",
            };

            const hashedPassword = "$2b$10$hashedpassword";

            mockDb.query.user.findFirst.mockResolvedValue(null);
            mockPasswordHasher.hashPassword.mockResolvedValue(hashedPassword);

            const mockChain = {
                values: vi.fn().mockResolvedValue(undefined),
            };
            mockDb.insert.mockReturnValue(mockChain);

            await authService.registerUser(data);

            expect(mockPasswordHasher.hashPassword).toHaveBeenCalledWith(data.password);
            expect(mockDb.insert).toHaveBeenCalled();
            expect(mockChain.values).toHaveBeenCalledWith({
                ...data,
                password: hashedPassword,
            });
        });
    });

    describe("loginUser", () => {
        it("should throw error when user not found", async () => {
            const data: LoginRequest = {
                email: "nonexistent@example.com",
                password: "password123",
            };

            mockDb.query.user.findFirst.mockResolvedValue(null);

            await expect(authService.loginUser(data)).rejects.toThrow("Invalid credentials");
        });

        it("should throw error when password is incorrect", async () => {
            const data: LoginRequest = {
                email: "test@example.com",
                password: "wrongpassword",
            };

            const user = {
                id: "user-1",
                email: data.email,
                username: "testuser",
                password: "$2b$10$hashedpassword",
            };

            mockDb.query.user.findFirst.mockResolvedValue(user);
            mockPasswordHasher.comparePasswordWithHash.mockResolvedValue(false);

            await expect(authService.loginUser(data)).rejects.toThrow("Invalid credentials");
        });

        it("should return token when credentials are correct", async () => {
            const data: LoginRequest = {
                email: "test@example.com",
                password: "correctpassword",
            };

            const user = {
                id: "user-1",
                email: data.email,
                username: "testuser",
                password: "$2b$10$hashedpassword",
            };

            const token = "jwt-token";

            mockDb.query.user.findFirst.mockResolvedValue(user);
            mockPasswordHasher.comparePasswordWithHash.mockResolvedValue(true);
            mockJwt.generateToken.mockReturnValue(token);

            const result = await authService.loginUser(data);

            expect(result.accessToken).toBe(token);
            expect(mockJwt.generateToken).toHaveBeenCalledWith({
                email: user.email,
                id: user.id,
                username: user.username,
            });
        });
    });
});
