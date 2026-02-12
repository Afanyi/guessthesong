import { describe, it, expect } from "vitest";
import { room, roomRelations, statusEnum } from "./rooms.schema";

describe("Room Schema", () => {
    it("should have room table defined", () => {
        expect(room).toBeDefined();
    });

    it("should have roomRelations defined", () => {
        expect(roomRelations).toBeDefined();
    });

    it("should have statusEnum defined", () => {
        expect(statusEnum).toBeDefined();
    });

    it("should export room, roomRelations, and statusEnum", () => {
        expect(typeof room).toBe("object");
        expect(typeof roomRelations).toBe("object");
        expect(statusEnum).toBeDefined();
    });
});
