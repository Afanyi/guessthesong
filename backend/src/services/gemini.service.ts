import { GoogleGenAI } from "@google/genai";
import { EXAMPLE_TITLE_NORMALIZATIONS } from "@guessthesong/dto";

export class GeminiService {
    private client: GoogleGenAI;

    constructor(apiKey: string) {
        this.client = new GoogleGenAI({ apiKey });
    }

    async normalizeSongTitles(titles: string[]): Promise<string[]> {
        if (titles.length === 0) return [];

        const response = await this.client.models.generateContent({
            model: "gemini-2.5-flash-lite",
            config: {
                systemInstruction: "Normalize YouTube music titles to just the song names",
            },
            contents: [
                {
                    role: "user" as const,
                    parts: [
                        {
                            text: EXAMPLE_TITLE_NORMALIZATIONS.map((x) => x.raw).join("\n"),
                        },
                    ],
                },
                {
                    role: "model" as const,
                    parts: [
                        {
                            text: EXAMPLE_TITLE_NORMALIZATIONS.map((x) => x.normalized).join("\n"),
                        },
                    ],
                },
                {
                    role: "user" as const,
                    parts: [{ text: titles.join("\n") }],
                },
            ],
        });

        if (!response.text) {
            throw new Error("Empty response from Gemini API");
        }

        return response.text
            .split("\n")
            .map((line) => line.trim())
            .filter((line) => line.length > 0);
    }
}
