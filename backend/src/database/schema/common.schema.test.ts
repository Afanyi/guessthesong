import { describe, it, expect } from "vitest";
import { commonSchema } from "./common.schema";

describe("commonSchema", () => {
    it("should have id field", () => {
        expect(commonSchema.id).toBeDefined();
    });

    it("should have createdAt field", () => {
        expect(commonSchema.createdAt).toBeDefined();
    });

    it("should have updatedAt field", () => {
        expect(commonSchema.updatedAt).toBeDefined();
    });

    it("should export all required schema fields", () => {
        expect(Object.keys(commonSchema)).toContain("id");
        expect(Object.keys(commonSchema)).toContain("createdAt");
        expect(Object.keys(commonSchema)).toContain("updatedAt");
        expect(Object.keys(commonSchema).length).toBe(3);
    });
});
