import { describe, it, expect } from "vitest";
import { cn } from "./utils";

describe("cn utility function", () => {
    it("combines multiple class names", () => {
        const result = cn("px-2", "py-1");
        expect(result).toContain("px-2");
        expect(result).toContain("py-1");
    });

    it("handles empty inputs", () => {
        const result = cn();
        expect(typeof result).toBe("string");
    });

    it("merges conflicting tailwind classes", () => {
        const result = cn("px-2", "px-4");
        expect(result).toContain("px-4");
        expect(result).not.toContain("px-2");
    });

    it("handles conditional classes", () => {
        const isActive = true;
        const result = cn("base", isActive && "active");
        expect(result).toContain("base");
        expect(result).toContain("active");
    });

    it("filters out false values", () => {
        const shouldIncludeInvalid = false;
        const result = cn("valid", shouldIncludeInvalid && "invalid", undefined, null);
        expect(result).toContain("valid");
        expect(result).not.toContain("invalid");
    });

    it("handles complex class combinations", () => {
        const result = cn("m-0 p-0", "px-4", ["py-2", "bg-white"], {
            "text-black": true,
            "text-white": false,
        });
        expect(result).toBeTruthy();
    });
});
