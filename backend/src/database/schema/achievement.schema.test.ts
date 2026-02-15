import { describe, it, expect } from "vitest";
import { achievement, achievementRelations } from "./achievement.schema";

describe("Achievement Schema", () => {
    it("should have achievement table defined", () => {
        expect(achievement).toBeDefined();
    });

    it("should have achievementRelations defined", () => {
        expect(achievementRelations).toBeDefined();
    });

    it("should export achievement and achievementRelations", () => {
        expect(typeof achievement).toBe("object");
        expect(typeof achievementRelations).toBe("object");
    });
});
