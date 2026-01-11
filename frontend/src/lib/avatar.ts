export function dicebearUrl(style: string, seed: string) {
    const params = new URLSearchParams({
        seed,

        // good defaults:
        // backgroundType: "transparent", // if you want no background
        backgroundType: "solid",
        radius: "50",
        scale: "110",
    });

    return `https://api.dicebear.com/9.x/${encodeURIComponent(style)}/svg?${params.toString()}`;
}
