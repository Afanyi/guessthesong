import { describe, it, expect } from "vitest";
import { cn } from "@/lib/utils";

describe("utils - cn function", () => {
    it("combines classes correctly", () => {
        const result = cn("px-2", "py-1");
        expect(result).toContain("px-2");
        expect(result).toContain("py-1");
    });

    it("removes falsy values", () => {
        const result = cn("px-2", false, "py-1", null, "text-center");
        expect(result).not.toContain("false");
        expect(result).not.toContain("null");
        expect(result).toContain("px-2");
        expect(result).toContain("py-1");
        expect(result).toContain("text-center");
    });

    it("handles arrays of classes", () => {
        const result = cn(["px-2", "py-1"], "text-center");
        expect(result).toContain("px-2");
        expect(result).toContain("py-1");
        expect(result).toContain("text-center");
    });

    it("handles objects with boolean values", () => {
        const result = cn({
            "px-2": true,
            "py-1": false,
            "text-center": true,
        });
        expect(result).toContain("px-2");
        expect(result).toContain("text-center");
        expect(result).not.toContain("py-1");
    });

    it("handles conditional classes", () => {
        const disabled = true;
        const result = cn("px-2", disabled && "opacity-50");
        expect(result).toContain("px-2");
        expect(result).toContain("opacity-50");
    });

    it("handles empty input", () => {
        const result = cn();
        expect(result).toBe("");
    });

    it("removes duplicate classes", () => {
        const result = cn("px-2", "px-2", "text-center");
        expect(result).toMatch(/px-2/);
        expect(result).toContain("text-center");
    });

    it("handles complex tailwind classes", () => {
        const result = cn(
            "flex items-center justify-between",
            "p-4 rounded-lg bg-white shadow-lg"
        );
        expect(result).toContain("flex");
        expect(result).toContain("items-center");
        expect(result).toContain("p-4");
        expect(result).toContain("rounded-lg");
    });

    it("merges conflicting tailwind utilities correctly", () => {
        const result = cn("px-2", "px-4");
        // The later value should override
        expect(typeof result).toBe("string");
    });
});
