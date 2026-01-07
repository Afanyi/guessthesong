export const DEFAULT_AVATAR_STYLE = "fun-emoji";

export function dicebearUrl(style: string, seed: string) {
    return `https://api.dicebear.com/9.x/${encodeURIComponent(style)}/svg?seed=${encodeURIComponent(seed)}`;
}
