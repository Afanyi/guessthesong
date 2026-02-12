import { describe, it, expect, vi, beforeEach } from "vitest";
import { AuthMiddleware } from "./AuthMiddleware";
import type { Jwt } from "../utils/jwt";
import type { Database } from "../database";

describe("AuthMiddleware", () => {
    let mockJwt: any;
    let mockDb: any;
    let authMiddleware: AuthMiddleware;
    let mockReq: any;
    let mockRes: any;
    let mockNext: any;

    beforeEach(() => {
        mockJwt = {
            verifyToken: vi.fn(),
        };

        mockDb = {
            query: {
                user: {
                    findFirst: vi.fn(),
                },
            },
        };

        authMiddleware = new AuthMiddleware(
            mockJwt as unknown as Jwt,
            mockDb as unknown as Database
        );

        mockReq = {
            get: vi.fn(),
            user: undefined,
            token: undefined,
        };

        mockRes = {};
        mockNext = vi.fn();
    });

    describe("prepareAuthentication", () => {
        it("should call next when no Authorization header", async () => {
            mockReq.get.mockReturnValue(null);

            await authMiddleware.prepareAuthentication(mockReq, mockRes, mockNext);

            expect(mockNext).toHaveBeenCalled();
            expect(mockReq.user).toBeUndefined();
            expect(mockReq.token).toBeUndefined();
        });

        it("should call next when Authorization header is empty", async () => {
            mockReq.get.mockReturnValue("   ");

            await authMiddleware.prepareAuthentication(mockReq, mockRes, mockNext);

            expect(mockNext).toHaveBeenCalled();
        });

        it("should call next when token is invalid", async () => {
            mockReq.get.mockReturnValue("Bearer invalid-token");
            mockJwt.verifyToken.mockImplementation(() => {
                throw new Error("Invalid token");
            });

            await authMiddleware.prepareAuthentication(mockReq, mockRes, mockNext);

            expect(mockNext).toHaveBeenCalled();
            expect(mockReq.user).toBeUndefined();
        });

        it("should extract Bearer token and verify it", async () => {
            const token = { id: "user-1" };
            mockReq.get.mockReturnValue("Bearer valid-token");
            mockJwt.verifyToken.mockReturnValue(token);
            mockDb.query.user.findFirst.mockResolvedValue({
                id: "user-1",
                email: "test@example.com",
            });

            await authMiddleware.prepareAuthentication(mockReq, mockRes, mockNext);

            expect(mockJwt.verifyToken).toHaveBeenCalledWith("valid-token");
            expect(mockDb.query.user.findFirst).toHaveBeenCalled();
            expect(mockReq.user).toBeDefined();
            expect(mockReq.token).toBeDefined();
            expect(mockNext).toHaveBeenCalled();
        });

        it("should handle token without Bearer prefix", async () => {
            const token = { id: "user-1" };
            mockReq.get.mockReturnValue("valid-token");
            mockJwt.verifyToken.mockReturnValue(token);
            mockDb.query.user.findFirst.mockResolvedValue({
                id: "user-1",
                email: "test@example.com",
            });

            await authMiddleware.prepareAuthentication(mockReq, mockRes, mockNext);

            expect(mockJwt.verifyToken).toHaveBeenCalledWith("valid-token");
        });

        it("should not attach user when user not found in database", async () => {
            const token = { id: "user-1" };
            mockReq.get.mockReturnValue("Bearer valid-token");
            mockJwt.verifyToken.mockReturnValue(token);
            mockDb.query.user.findFirst.mockResolvedValue(null);

            await authMiddleware.prepareAuthentication(mockReq, mockRes, mockNext);

            expect(mockReq.user).toBeUndefined();
            expect(mockReq.token).toBeUndefined();
            expect(mockNext).toHaveBeenCalled();
        });

        it("should call next with error on database error", async () => {
            const token = { id: "user-1" };
            const dbError = new Error("Database error");
            mockReq.get.mockReturnValue("Bearer valid-token");
            mockJwt.verifyToken.mockReturnValue(token);
            mockDb.query.user.findFirst.mockRejectedValue(dbError);

            await authMiddleware.prepareAuthentication(mockReq, mockRes, mockNext);

            expect(mockNext).toHaveBeenCalledWith(dbError);
        });
    });

    describe("verifyAccess", () => {
        it("should call next when user is authenticated", () => {
            mockReq.user = { id: "user-1" };
            mockRes.status = vi.fn().mockReturnThis();
            mockRes.json = vi.fn();

            authMiddleware.verifyAccess(mockReq, mockRes, mockNext);

            expect(mockNext).toHaveBeenCalled();
            expect(mockRes.status).not.toHaveBeenCalled();
        });

        it("should return 401 when user is not authenticated", () => {
            mockReq.user = undefined;
            mockRes.status = vi.fn().mockReturnThis();
            mockRes.json = vi.fn();

            authMiddleware.verifyAccess(mockReq, mockRes, mockNext);

            expect(mockRes.status).toHaveBeenCalledWith(401);
            expect(mockRes.json).toHaveBeenCalledWith({
                errors: ["No or invalid authorization provided"],
            });
            expect(mockNext).not.toHaveBeenCalled();
        });
    });
});
