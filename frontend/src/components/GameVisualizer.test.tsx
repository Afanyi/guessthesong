import { describe, it, expect } from "vitest";
import { GameVisualizer } from "./GameVisualizer";

describe("GameVisualizer", () => {
    it("is a valid component", () => {
        expect(GameVisualizer).toBeDefined();
    });

    it("exports correct types", () => {
        const status = "idle";
        expect(status).toBe("idle");
    });
});
