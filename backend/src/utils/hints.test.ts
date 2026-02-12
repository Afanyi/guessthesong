import { describe, it, expect } from "vitest";
import { generateHints } from "./hints";

describe("generateHints", () => {
    it("should generate the correct number of hints", () => {
        const hints = generateHints("Hello World", 5, 0.5);
        expect(hints.length).toBe(6); // 1 fully blanked + 5 steps
    });

    it("should preserve non-alphanumeric characters", () => {
        const title = "Hello, World!";
        const hints = generateHints(title, 2, 1);
        expect(hints[0]).toBe("_____, _____!");
    });

    it("should reveal characters progressively", () => {
        const hints = generateHints("Progressive", 5, 1);
        
        // Count underscores in each step
        const underscoreCounts = hints.map(h => (h.match(/_/g) || []).length);
        
        for (let i = 0; i < underscoreCounts.length - 1; i++) {
            expect(underscoreCounts[i]).toBeGreaterThanOrEqual(underscoreCounts[i + 1]);
        }
        
        // At the end, it should be fully revealed if proportionRevealedAtEnd is 1
        expect(underscoreCounts[underscoreCounts.length - 1]).toBe(0);
    });

    it("should respect proportionRevealedAtEnd", () => {
        const title = "ABCDEFGHIJ"; // 10 alphanumeric chars
        const numSteps = 1;
        const proportion = 0.5;
        const hints = generateHints(title, numSteps, proportion);
        
        const lastHint = hints[hints.length - 1];
        const revealedCount = (lastHint.match(/[A-Z]/g) || []).length;
        
        // 10 * 0.5 = 5 revealed
        expect(revealedCount).toBe(5);
    });
});
