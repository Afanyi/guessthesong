import { describe, it, expect } from "vitest";
import { Jwt } from "./jwt";

describe("Jwt", () => {
    const secret = "test-secret";
    const options = { expiresIn: "1h" };
    const jwt = new Jwt(secret, options);

    const payload = {
        id: "1",
        email: "test@example.com",
        username: "testuser",
    };

    it("should generate a token", () => {
        const token = jwt.generateToken(payload);
        expect(token).toBeDefined();
        expect(typeof token).toBe("string");
    });

    it("should verify a valid token", () => {
        const token = jwt.generateToken(payload);
        const decoded = jwt.verifyToken(token);
        expect(decoded).toMatchObject(payload);
    });

    it("should throw for an invalid token", () => {
        expect(() => jwt.verifyToken("invalid-token")).toThrow();
    });

    it("should throw for an expired token", () => {
        const expiredJwt = new Jwt(secret, { expiresIn: "0s" });
        const token = expiredJwt.generateToken(payload);
        expect(() => jwt.verifyToken(token)).toThrow();
    });
});
