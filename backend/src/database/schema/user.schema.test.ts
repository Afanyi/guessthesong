import { describe, it, expect } from "vitest";
import { user, userRelations } from "./user.schema";

describe("User Schema", () => {
    it("should have user table defined", () => {
        expect(user).toBeDefined();
    });

    it("should have userRelations defined", () => {
        expect(userRelations).toBeDefined();
    });

    it("should export user and userRelations", () => {
        expect(typeof user).toBe("object");
        expect(typeof userRelations).toBe("object");
    });
});
