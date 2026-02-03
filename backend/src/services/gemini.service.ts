import { GoogleGenAI } from "@google/genai";
import { INITIAL_PROMPTS } from "@guessthesong/dto";

export class GeminiService {
    private client: GoogleGenAI;

    constructor(apiKey: string) {
        this.client = new GoogleGenAI({ apiKey });
    }

    async normalizeSongTitle(title: string): Promise<string> {
        const response = await this.client.models.generateContent({
            model: "gemini-3-flash-preview",
            contents: [
                ...INITIAL_PROMPTS.map((prompt) => ({
                    role: prompt.role,
                    parts: [{ text: prompt.content }],
                })),
                {
                    role: "user",
                    parts: [{ text: title }],
                },
            ],
        });

        if (!response.text) {
            throw new Error("Empty response from Gemini API");
        }
        return response.text;
    }
}
