function levenshtein(a: string, b: string): number {
    const m = a.length;
    const n = b.length;

    // IMPORTANT: ensure dp is number[][] (not any[][])
    const dp: number[][] = Array.from({ length: m + 1 }, () => Array<number>(n + 1).fill(0));

    for (let i = 0; i <= m; i++) dp[i]![0] = i;
    for (let j = 0; j <= n; j++) dp[0]![j] = j;

    for (let i = 1; i <= m; i++) {
        for (let j = 1; j <= n; j++) {
            const cost = a[i - 1] === b[j - 1] ? 0 : 1;
            dp[i]![j] = Math.min(dp[i - 1]![j]! + 1, dp[i]![j - 1]! + 1, dp[i - 1]![j - 1]! + cost);
        }
    }

    return dp[m]![n]!;
}

function similarityRatio(a: string, b: string): number {
    if (!a.length && !b.length) return 1;

    const dist = levenshtein(a, b);
    const maxLen = Math.max(a.length, b.length);

    return 1 - dist / maxLen;
}

export function clamp(n: number, min: number, max: number): number {
    return Math.max(min, Math.min(max, n));
}

function normalizeGuess(s: string): string {
    return s.trim().toLowerCase().replace(/\s+/g, " ");
}

export function computeGuessScore(args: {
    correctTitle: string;
    guessText: string;
    elapsedMs: number;
    roundDurationMs: number;
}): {
    isCorrect: boolean;
    totalPoints: number;
    similarity: number;
    accuracyPoints: number;
    speedPoints: number;
} {
    const correct = normalizeGuess(args.correctTitle);
    const guess = normalizeGuess(args.guessText);

    const sim = similarityRatio(guess, correct);

    // -------------------------
    // 1) Accuracy points (0–6)
    // -------------------------
    let accuracyPoints = 0;

    if (sim >= 0.9) accuracyPoints = 6;
    else if (sim >= 0.75) accuracyPoints = 4;
    else if (sim >= 0.6) accuracyPoints = 2;

    const isCorrect = sim >= 0.9;

    // -------------------------
    // 2) Speed bonus (0–4)
    // Only if correct
    // -------------------------
    let speedPoints = 0;

    if (isCorrect) {
        const clampedElapsed = clamp(args.elapsedMs, 0, args.roundDurationMs);
        const ratio = args.roundDurationMs === 0 ? 1 : clampedElapsed / args.roundDurationMs;

        if (ratio <= 0.25) speedPoints = 4;
        else if (ratio <= 0.5) speedPoints = 3;
        else if (ratio <= 0.75) speedPoints = 2;
        else speedPoints = 1;
    }

    const totalPoints = accuracyPoints + speedPoints; // max 10

    return {
        isCorrect,
        totalPoints,
        similarity: sim,
        accuracyPoints,
        speedPoints,
    };
}
