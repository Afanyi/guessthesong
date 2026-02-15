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
