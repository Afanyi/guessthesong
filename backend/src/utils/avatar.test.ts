import { describe, it, expect } from "vitest";
import { dicebearUrl } from "./avatar";

describe("avatar", () => {
    it("should generate a correct Dicebear URL", () => {
        const style = "fun-emoji";
        const seed = "test-seed";
        const url = dicebearUrl(style, seed);
        expect(url).toBe("https://api.dicebear.com/9.x/fun-emoji/svg?seed=test-seed");
    });

    it("should encode style and seed", () => {
        const style = "style with spaces";
        const seed = "seed/with/slashes";
        const url = dicebearUrl(style, seed);
        expect(url).toBe(
            "https://api.dicebear.com/9.x/style%20with%20spaces/svg?seed=seed%2Fwith%2Fslashes"
        );
    });
});
