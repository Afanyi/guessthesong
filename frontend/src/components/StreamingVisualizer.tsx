type Props = {
    isActive: boolean; // true = playing
    isPaused: boolean; // paused but has tracks
    className?: string;
};

const BARS = [2, 5, 3, 7, 4, 6, 3, 8, 4, 7, 3, 6]; // deterministic (no Math.random)

export function StreamingVisualizer({ isActive, isPaused, className }: Props) {
    const label = isActive ? "Listening…" : isPaused ? "Paused" : "Ready";

    return (
        <div
            className={[
                "rounded-xl border border-slate-700 bg-slate-900/40 p-4",
                className ?? "",
            ].join(" ")}
        >
            <div className="flex items-center justify-between gap-4">
                <div className="text-sm text-slate-200 font-medium">{label}</div>

                {/* subtle glow */}
                <div
                    className={[
                        "h-2 w-2 rounded-full",
                        isActive ? "bg-green-400 animate-pulse" : isPaused ? "bg-yellow-300" : "bg-slate-500",
                    ].join(" ")}
                    aria-label={label}
                />
            </div>

            {/* Equalizer */}
            <div className="mt-4 flex items-end gap-1 h-16">
                {BARS.map((base, i) => {
                    const active = isActive;
                    const paused = isPaused && !isActive;

                    return (
                        <div
                            key={i}
                            className={[
                                "w-2 rounded-sm bg-slate-200/80",
                                active ? "animate-[eq_900ms_ease-in-out_infinite]" : "",
                                paused ? "opacity-60" : "",
                                !active && !paused ? "opacity-30" : "",
                            ].join(" ")}
                            style={{
                                height: `${base * 6}px`,
                                animationDelay: `${i * 80}ms`,
                            }}
                        />
                    );
                })}
            </div>

            {/* keyframes (tailwind arbitrary animation needs the keyframes in CSS)
                If you already have a global CSS file, add these there.
                If not, add this to your global CSS (e.g. src/index.css):

                @keyframes eq {
                  0%, 100% { transform: scaleY(0.35); }
                  50%      { transform: scaleY(1.25); }
                }
            */}
            <p className="mt-3 text-xs text-slate-400">
                (“Guess The Song”.)
            </p>
        </div>
    );
}
