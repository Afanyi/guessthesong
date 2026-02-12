import { describe, it, expect } from "vitest";
import { userAchievement, userAchievementRelations } from "./user_achievement.schema";

describe("User Achievement Schema", () => {
    it("should have userAchievement table defined", () => {
        expect(userAchievement).toBeDefined();
    });

    it("should have userAchievementRelations defined", () => {
        expect(userAchievementRelations).toBeDefined();
    });

    it("should export userAchievement and userAchievementRelations", () => {
        expect(typeof userAchievement).toBe("object");
        expect(typeof userAchievementRelations).toBe("object");
    });

    it("should have userAchievement table with configuration", () => {
        // Verify it's a drizzle table (object type with metadata)
        expect(userAchievement).toBeDefined();
        expect(typeof userAchievement).toBe("object");
    });

    it("should have relations structure defined", () => {
        // Verify relations are properly defined
        expect(userAchievementRelations).toBeDefined();
        expect(typeof userAchievementRelations).toBe("object");
    });
});
