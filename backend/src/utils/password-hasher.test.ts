import { describe, it, expect } from "vitest";
import { PasswordHasher } from "./password-hasher";

describe("PasswordHasher", () => {
    const saltRounds = 10;
    const hasher = new PasswordHasher(saltRounds);
    const password = "my-secret-password";

    it("should hash a password", async () => {
        const hash = await hasher.hashPassword(password);
        expect(hash).toBeDefined();
        expect(hash).not.toBe(password);
        expect(hash.startsWith("$2b$")).toBe(true); // bcrypt default prefix
    });

    it("should compare correct password correctly", async () => {
        const hash = await hasher.hashPassword(password);
        const matches = await hasher.comparePasswordWithHash(password, hash);
        expect(matches).toBe(true);
    });

    it("should compare incorrect password correctly", async () => {
        const hash = await hasher.hashPassword(password);
        const matches = await hasher.comparePasswordWithHash("wrong-password", hash);
        expect(matches).toBe(false);
    });

    it("should return false for invalid hashes", async () => {
        const matches = await hasher.comparePasswordWithHash(password, "invalid-hash");
        expect(matches).toBe(false);
    });
});
