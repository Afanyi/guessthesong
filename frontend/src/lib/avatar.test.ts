import { describe, it, expect } from "vitest";
import { dicebearUrl } from "./avatar";

describe("dicebearUrl function", () => {
    it("generates a valid URL", () => {
        const url = dicebearUrl("avataaars", "test-seed");
        expect(url).toContain("https://api.dicebear.com");
    });

    it("includes the style in the URL", () => {
        const url = dicebearUrl("avataaars", "seed");
        expect(url).toContain("avataaars");
    });

    it("includes the seed as a parameter", () => {
        const url = dicebearUrl("avataaars", "test-seed");
        expect(url).toContain("seed=test-seed");
    });

    it("includes svg format", () => {
        const url = dicebearUrl("avataaars", "seed");
        expect(url).toContain("svg");
    });

    it("includes default parameters", () => {
        const url = dicebearUrl("avataaars", "seed");
        expect(url).toContain("backgroundType=solid");
        expect(url).toContain("radius=50");
        expect(url).toContain("scale=110");
    });

    it("handles special characters in seed", () => {
        const url = dicebearUrl("avataaars", "test@#$%seed");
        expect(url).toBeTruthy();
        expect(url).toContain("seed=test%40%23%24%25seed");
    });

    it("encodes style with special characters", () => {
        const url = dicebearUrl("avatar-ars", "seed");
        expect(url).toBeTruthy();
    });
});
