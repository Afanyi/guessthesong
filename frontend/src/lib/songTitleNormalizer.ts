// Chrome AI API is experimental so upstream TS doesn't have these yet
import { EXAMPLE_TITLE_NORMALIZATIONS } from "@guessthesong/dto";

interface LanguageModel {
    prompt(prompt: string): Promise<string>;
    clone(): Promise<LanguageModel>;
}

declare global {
    interface Window {
        LanguageModel?: {
            create(options?: {
                initialPrompts?: Array<{ role: string; content: string }>;
            }): Promise<LanguageModel>;
        };
    }
}

let session: LanguageModel | null = null;
let sessionPromise: Promise<LanguageModel> | null = null;

export function resetSession() {
    session = null;
    sessionPromise = null;
}

export async function normalize(title: string): Promise<string> {
    if (!session) {
        if (!sessionPromise) {
            if (!window.LanguageModel) {
                throw new Error("Chrome Prompt API not available");
            }
            sessionPromise = window.LanguageModel.create({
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
