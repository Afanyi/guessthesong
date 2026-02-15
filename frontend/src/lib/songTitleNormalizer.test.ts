import { describe, it, expect, vi, beforeEach } from "vitest";
import { normalize, resetSession } from "./songTitleNormalizer";

describe("songTitleNormalizer", () => {
    beforeEach(() => {
        vi.stubGlobal("window", {
            LanguageModel: undefined,
        });
        resetSession();
    });

    it("throws error when Chrome AI API not available", async () => {
        await expect(normalize("test")).rejects.toThrow("Chrome Prompt API not available");
    });

    it("normalizes song titles using Chrome AI API", async () => {
        const mockPrompt = vi.fn().mockResolvedValue("Normalized Title");
        const mockClone = vi.fn().mockResolvedValue({ prompt: mockPrompt });
        const mockCreate = vi.fn().mockResolvedValue({
            clone: mockClone,
        });

        vi.stubGlobal("window", {
            LanguageModel: {
                create: mockCreate,
            },
        });

        const result = await normalize("Raw Title");

        expect(result).toBe("Normalized Title");
        expect(mockCreate).toHaveBeenCalled();
        expect(mockClone).toHaveBeenCalled();
        expect(mockPrompt).toHaveBeenCalledWith("Raw Title");
    });

    it("reuses session for subsequent calls", async () => {
        const mockPrompt = vi.fn().mockResolvedValue("Normalized Title");
        const mockClone = vi.fn().mockResolvedValue({ prompt: mockPrompt });
        const mockCreate = vi.fn().mockResolvedValue({
            clone: mockClone,
        });

        vi.stubGlobal("window", {
            LanguageModel: {
                create: mockCreate,
            },
        });

        await normalize("Raw Title 1");
        await normalize("Raw Title 2");

        expect(mockCreate).toHaveBeenCalledTimes(1);
        expect(mockClone).toHaveBeenCalledTimes(2);
    });
});
