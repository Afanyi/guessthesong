export function generateHints(
    title: string,
    numSteps: number,
    proportionRevealedAtEnd: number
): string[] {
    function blankOutIndices(s: string, indices: number[]): string {
        return Array.from(s)
            .map((c, i) => (indices.includes(i) ? "_" : c))
            .join("");
    }

    const indicesHidden: number[] = [];
    Array.from(title).forEach((c, i) => {
        const alphanumericRegex = /^[\p{L}\p{N}]$/iu;
        if (alphanumericRegex.test(c)) {
            indicesHidden.push(i);
        }
    });

    const allBlankedOut = blankOutIndices(title, indicesHidden);

    const hints: string[] = [];

    let numHidden = indicesHidden.length;
    const numRevealedPerStep = (numHidden * proportionRevealedAtEnd) / numSteps;
    for (let _ = 0; _ < numSteps; _++) {
        numHidden -= numRevealedPerStep;
        while (indicesHidden.length > numHidden) {
            indicesHidden.splice(Math.floor(Math.random() * indicesHidden.length), 1);
        }

        hints.push(blankOutIndices(title, indicesHidden));
    }

    // return { allBlankedOut, hints };
    return [allBlankedOut, ...hints];
}

/* export class Hints {
  currentHint: string;
  hintsAt: Map<number, string>;

  constructor(songTitle: string, roundTime: number) {
    const hintsAtKeys: number[] = [];
    for (let i = 10; i < Math.min(roundTime, 70); i += 10) {
      hintsAtKeys.push(i);
    }
    hintsAtKeys.reverse();

    const generated = generateHints(songTitle, hintsAtKeys.length);
    const currentHint = generated[0];
    const hints = generated[1];

    const hintsAt = new Map<number, string>();
    hintsAtKeys.forEach((k, i) => hintsAt.set(k, hints[i]));

    this.currentHint = currentHint;
    this.hintsAt = hintsAt;
  }

  hintAt(timer: number): string {
    if (this.hintsAt.has(timer)) {
      this.currentHint = this.hintsAt.get(timer)!;
      this.hintsAt.delete(timer);
    }
    return this.currentHint;
  }
} */
