// Chrome AI API is experimental so upstream TS doesn't have these yet
import { EXAMPLE_TITLE_NORMALIZATIONS } from "@guessthesong/dto";

interface LanguageModel {
    prompt(prompt: string): Promise<string>;
    clone(): Promise<LanguageModel>;
}
interface ChromeAI {
    languageModel: {
        create(options?: {
            initialPrompts?: Array<{ role: string; content: string }>;
        }): Promise<LanguageModel>;
    };
}
declare global {
    interface Window {
        ai?: ChromeAI;
    }
}

let session: LanguageModel | null = null;
let sessionPromise: Promise<LanguageModel> | null = null;

export async function normalize(title: string): Promise<string> {
    if (!session) {
        if (!sessionPromise) {
            if (!window.ai) {
                throw new Error("Chrome Prompt API not available");
            }
            sessionPromise = window.ai.languageModel.create({
                initialPrompts: [
                    {
                        role: "system",
                        content: "Normalize YouTube music titles to just the song names",
                    },
                    ...EXAMPLE_TITLE_NORMALIZATIONS.flatMap((example) => [
                        { role: "user", content: example.raw },
                        { role: "assistant", content: example.normalized },
                    ]),
                ],
            });
        }
        session = await sessionPromise;
    }

    return await (await session.clone()).prompt(title);
}
