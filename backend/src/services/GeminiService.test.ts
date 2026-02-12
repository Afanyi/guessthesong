import { describe, it, expect, vi, beforeEach } from "vitest";
import { GeminiService } from "./GeminiService";

describe("GeminiService", () => {
    let geminiService: GeminiService;

    beforeEach(() => {
        // Mock the GoogleGenAI constructor by overriding the private client
        geminiService = new GeminiService("test-api-key");
        
        // Replace the private client with a mock
        (geminiService as any).client = {
            models: {
                generateContent: vi.fn(),
            },
        };
    });

    describe("normalizeSongTitles", () => {
        it("should return empty array for empty input", async () => {
            const result = await geminiService.normalizeSongTitles([]);
            expect(result).toEqual([]);
        });

        it("should normalize song titles using Gemini API", async () => {
            const titles = ["Song Title [Official Video]", "Another Song - Full Version"];
            const expectedNormalized = ["Song Title", "Another Song"];

            const mockClient = (geminiService as any).client;
            mockClient.models.generateContent.mockResolvedValue({
                text: expectedNormalized.join("\n"),
            });

            const result = await geminiService.normalizeSongTitles(titles);

            expect(result).toEqual(expectedNormalized);
            expect(mockClient.models.generateContent).toHaveBeenCalledWith(
                expect.objectContaining({
                    model: "gemini-2.5-flash-lite",
                })
            );
        });

        it("should trim and filter empty lines from response", async () => {
            const titles = ["Title 1"];
            const mockClient = (geminiService as any).client;
            mockClient.models.generateContent.mockResolvedValue({
                text: "Normalized Title\n\n  Another Title  \n",
            });

            const result = await geminiService.normalizeSongTitles(titles);

            expect(result).toEqual(["Normalized Title", "Another Title"]);
        });

        it("should throw error when API returns empty response", async () => {
            const mockClient = (geminiService as any).client;
            mockClient.models.generateContent.mockResolvedValue({
                text: "",
            });

            await expect(geminiService.normalizeSongTitles(["Title"])).rejects.toThrow(
                "Empty response from Gemini API"
            );
        });

        it("should throw error when API returns null text", async () => {
            const mockClient = (geminiService as any).client;
            mockClient.models.generateContent.mockResolvedValue({
                text: null,
            });

            await expect(geminiService.normalizeSongTitles(["Title"])).rejects.toThrow(
                "Empty response from Gemini API"
            );
        });
    });
});
