import { useEffect, useMemo, useRef } from "react";

type Variant = "bar" | "circle";

export type GameVisualizerStatus = "idle" | "playing" | "paused";

type Props = {
    status: GameVisualizerStatus;
    variant?: Variant; // default: "bar"
    className?: string;
    density?: number; // bars count-ish
};

/** Deterministic PRNG (no Math.random in render) */
function mulberry32(seed: number) {
    return () => {
        let t = (seed += 0x6d2b79f5);
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

export function GameVisualizer({
                                   status,
                                   variant = "bar",
                                   className,
                                   density = 64,
                               }: Props) {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const rafRef = useRef<number | null>(null);
    const t0Ref = useRef<number>(0);
    const lastFrameRef = useRef<number>(0);

    const params = useMemo(() => {
        const rand = mulberry32(1337);
        const n = Math.max(24, Math.min(128, density));

        const phase = Array.from({ length: n }, () => rand() * Math.PI * 2);
        const speed = Array.from({ length: n }, () => 0.8 + rand() * 2.2);
        const base = Array.from({ length: n }, () => 0.18 + rand() * 0.18);
        const amp = Array.from({ length: n }, () => 0.35 + rand() * 0.55);

        return { n, phase, speed, base, amp };
    }, [density]);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const dpr = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
        const resize = () => {
            const rect = canvas.getBoundingClientRect();
            canvas.width = Math.floor(rect.width * dpr);
            canvas.height = Math.floor(rect.height * dpr);
        };

        resize();
        const ro = new ResizeObserver(resize);
        ro.observe(canvas);

        return () => ro.disconnect();
    }, []);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        const draw = (now: number) => {
            if (!t0Ref.current) t0Ref.current = now;
            const dt = Math.min(
                0.05,
                (now - (lastFrameRef.current || now)) / 1000,
            );
            lastFrameRef.current = now;

            const w = canvas.width;
            const h = canvas.height;

            // time only advances when playing (paused freezes)
            const playing = status === "playing";
            if (playing) {
                // keep origin fixed; time advances naturally
            } else if (status === "paused") {
                // freeze by shifting origin forward
                t0Ref.current += dt * 1000;
            } else {
                // idle: keep a gentle motion but slower
                t0Ref.current += dt * 600;
            }

            const t = (now - t0Ref.current) / 1000;

            // background
            ctx.clearRect(0, 0, w, h);
            ctx.fillStyle = "#0b1220";
            ctx.fillRect(0, 0, w, h);

            // subtle glow gradient
            const bg = ctx.createRadialGradient(
                w * 0.5,
                h * 0.5,
                10,
                w * 0.5,
                h * 0.5,
                Math.max(w, h),
            );
            bg.addColorStop(0, "rgba(59,130,246,0.18)");
            bg.addColorStop(0.5, "rgba(168,85,247,0.10)");
            bg.addColorStop(1, "rgba(0,0,0,0)");
            ctx.fillStyle = bg;
            ctx.fillRect(0, 0, w, h);

            // main
            if (variant === "bar") {
                drawBar(ctx, w, h, t, params, status);
            } else {
                drawCircle(ctx, w, h, t, params, status);
            }

            rafRef.current = requestAnimationFrame(draw);
        };

        rafRef.current = requestAnimationFrame(draw);

        return () => {
            if (rafRef.current) cancelAnimationFrame(rafRef.current);
            rafRef.current = null;
        };
    }, [params, status, variant]);

    return (
        <div className={className}>
            <canvas
                ref={canvasRef}
                className="w-full aspect-square rounded-xl border border-slate-700 bg-slate-950"
                aria-label="Audio visualizer"
            />
        </div>
    );
}

function clamp01(x: number) {
    return Math.max(0, Math.min(1, x));
}

/**
 * ✅ One single bar per column (NOT split) that grows from the middle upward & downward.
 */
function drawBar(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    t: number,
    params: {
        n: number;
        phase: number[];
        speed: number[];
        base: number[];
        amp: number[];
    },
    status: GameVisualizerStatus,
) {
    const { n, phase, speed, base, amp } = params;

    const padX = Math.floor(w * 0.04);
    const padY = Math.floor(h * 0.12);

    const innerW = w - padX * 2;
    const barW = innerW / n;

    const midY = Math.floor(h * 0.5);
    const maxHalfH = Math.max(8, Math.floor(h * 0.5 - padY));

    // rainbow-ish gradient
    const grad = ctx.createLinearGradient(padX, 0, padX + innerW, 0);
    grad.addColorStop(0.0, "rgba(239,68,68,0.95)");
    grad.addColorStop(0.2, "rgba(245,158,11,0.95)");
    grad.addColorStop(0.4, "rgba(34,197,94,0.95)");
    grad.addColorStop(0.6, "rgba(59,130,246,0.95)");
    grad.addColorStop(0.8, "rgba(168,85,247,0.95)");
    grad.addColorStop(1.0, "rgba(236,72,153,0.95)");

    const activity = status === "playing" ? 1 : status === "paused" ? 0.2 : 0.35;

    // midline
    ctx.strokeStyle = "rgba(148,163,184,0.22)";
    ctx.lineWidth = Math.max(1, Math.floor(w * 0.0015));
    ctx.beginPath();
    ctx.moveTo(padX, midY);
    ctx.lineTo(padX + innerW, midY);
    ctx.stroke();

    for (let i = 0; i < n; i++) {
        // "random-ish" by mixing two waves (still deterministic)
        const s1 = Math.sin(t * speed[i] + phase[i]) * 0.5 + 0.5;
        const s2 =
            Math.sin(t * (speed[i] * 1.13) + phase[i] + 1.7) * 0.5 + 0.5;
        const mix = 0.55 * s1 + 0.45 * s2;

        const v = clamp01(base[i] + mix * amp[i] * activity);

        const halfH = Math.max(2, Math.floor(v * maxHalfH));
        const fullH = Math.max(4, halfH * 2);

        const x = padX + i * barW;
        const bw = Math.max(1, Math.floor(barW * 0.72));
        const bx = Math.floor(x + (barW - bw) / 2);

        const y = Math.floor(midY - fullH / 2);

        ctx.fillStyle = grad;
        ctx.globalAlpha = status === "paused" ? 0.55 : 0.95;

        roundRect(ctx, bx, y, bw, fullH, Math.max(2, Math.floor(bw * 0.35)));
        ctx.fill();
    }

    ctx.globalAlpha = 1;
}

function drawCircle(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    t: number,
    params: { n: number; phase: number[]; speed: number[]; base: number[]; amp: number[] },
    status: GameVisualizerStatus,
) {
    const { n, phase, speed, base, amp } = params;

    const cx = w * 0.5;
    const cy = h * 0.52;

    const minDim = Math.min(w, h);
    const r = minDim * 0.22;
    const maxLen = minDim * 0.20;

    const activity = status === "playing" ? 1 : status === "paused" ? 0.2 : 0.35;

    const ring = ctx.createRadialGradient(cx, cy, r * 0.3, cx, cy, r * 1.6);
    ring.addColorStop(0, "rgba(59,130,246,0.10)");
    ring.addColorStop(0.55, "rgba(168,85,247,0.10)");
    ring.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = ring;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 1.6, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "rgba(226,232,240,0.22)";
    ctx.lineWidth = Math.max(1, Math.floor(minDim * 0.01));
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();

    for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;

        const s = Math.sin(t * speed[i] + phase[i]) * 0.5 + 0.5;
        const v = clamp01(base[i] + s * amp[i] * activity);
        const len = v * maxLen;

        const c = colorAt(i / n, status === "paused" ? 0.6 : 0.95);
        ctx.strokeStyle = c;
        ctx.lineWidth = Math.max(1, Math.floor(minDim * 0.008));
        ctx.lineCap = "round";

        const x1 = cx + Math.cos(a) * (r + 4);
        const y1 = cy + Math.sin(a) * (r + 4);
        const x2 = cx + Math.cos(a) * (r + 4 + len);
        const y2 = cy + Math.sin(a) * (r + 4 + len);

        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
    }
}

function colorAt(p: number, alpha: number) {
    const stops: Array<[number, string]> = [
        [0.0, "239,68,68"],
        [0.2, "245,158,11"],
        [0.4, "34,197,94"],
        [0.6, "59,130,246"],
        [0.8, "168,85,247"],
        [1.0, "236,72,153"],
    ];

    for (let i = 1; i < stops.length; i++) {
        if (p <= stops[i][0]) {
            const [p0, c0] = stops[i - 1];
            const [p1, c1] = stops[i];
            const tt = (p - p0) / (p1 - p0);

            const [r0, g0, b0] = c0.split(",").map(Number);
            const [r1, g1, b1] = c1.split(",").map(Number);

            const r = Math.round(r0 + (r1 - r0) * tt);
            const g = Math.round(g0 + (g1 - g0) * tt);
            const b = Math.round(b0 + (b1 - b0) * tt);

            return `rgba(${r},${g},${b},${alpha})`;
        }
    }
    return `rgba(226,232,240,${alpha})`;
}

function roundRect(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    r: number,
) {
    const rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
}
