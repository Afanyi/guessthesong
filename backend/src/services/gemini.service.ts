import { GoogleGenAI } from "@google/genai";

const INITIAL_PROMPTS = [
    { role: "system", content: "Normalize YouTube music titles to just the song name" },

    { role: "user", content: "Cherry Pop - S3RL feat Gl!tch" },
    { role: "assistant", content: "Cherry Pop" },

    { role: "user", content: "Chime & DanTheMak - That's Good" },
    { role: "assistant", content: "That's Good" },

    { role: "user", content: "Infinite" },
    { role: "assistant", content: "Infinite" },

    { role: "user", content: "Basshunter - I Can Walk On Water (HQ)" },
    { role: "assistant", content: "I Can Walk On Water" },

    { role: "user", content: "Smetana ~ Moldau" },
    { role: "assistant", content: "Moldau" },

    { role: "user", content: "River Flows in You (original ver.) - Yiruma (Piano Tutorial)" },
    { role: "assistant", content: "River Flows in You" },

    {
        role: "user",
        content:
            "[Euphoric Frenchcore] Mystic Covers - Miracle (Sunhiausa Remix) [original by Cascada]",
    },
    { role: "assistant", content: "Miracle" },

    { role: "user", content: "Pegboard Nerds - Resonate [Electro House | Monstercat]" },
    { role: "assistant", content: "Resonate" },

    { role: "user", content: "TOD 💡 LEBEN - Spongebob Remix" },
    { role: "assistant", content: "TOD LEBEN" },

    { role: "user", content: "Justsound | Techno - Techno Storm" },
    { role: "assistant", content: "Techno Storm" },

    { role: "user", content: "Hypoxia (Special Edition)" },
    { role: "assistant", content: "Hypoxia" },

    { role: "user", content: "LUNAX x Isi Glück - Blödsinn (Official Lyric Video)" },
    { role: "assistant", content: "Blödsinn" },

    { role: "user", content: "[238 bpm] Sunhiausa - Jiyū no Kodō 「自由の鼓動」⚔️" },
    { role: "assistant", content: "Jiyū no Kodō" },

    {
        role: "user",
        content: "Non Nobis, Domine (Rosephanye Dunn Powell) - National Taiwan University",
    },
    { role: "assistant", content: "Non Nobis, Domine" },

    { role: "user", content: "Linkin Park - The Emptiness Machine(GPF Remix) [Official AMV]" },
    { role: "assistant", content: "The Emptiness Machine" },
];

export class GeminiService {
    private client: GoogleGenAI;

    constructor(apiKey: string) {
        this.client = new GoogleGenAI({ apiKey });
    }

    async normalizeSongTitle(title: string): Promise<string> {
        try {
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

            const text = response.text;
            if (!text) {
                throw new Error("Empty response from Gemini API");
            }
            return text.trim();
        } catch (error) {
            console.error("Error calling Gemini API:", error);
            throw new Error("Failed to normalize song title with Gemini API");
        }
    }
}
