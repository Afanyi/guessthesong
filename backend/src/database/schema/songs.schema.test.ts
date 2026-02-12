import { describe, it, expect } from "vitest";
import { playlist, song, playlistRelations, songsRelations } from "./songs.schema";

describe("Songs Schema", () => {
    it("should have playlist table defined", () => {
        expect(playlist).toBeDefined();
    });

    it("should have song table defined", () => {
        expect(song).toBeDefined();
    });

    it("should have playlistRelations defined", () => {
        expect(playlistRelations).toBeDefined();
    });

    it("should have songsRelations defined", () => {
        expect(songsRelations).toBeDefined();
    });

    it("should export all schema entities", () => {
        expect(typeof playlist).toBe("object");
        expect(typeof song).toBe("object");
        expect(typeof playlistRelations).toBe("object");
        expect(typeof songsRelations).toBe("object");
    });
});
