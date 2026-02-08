import { useEffect, useRef } from "react";
import { Howler } from "howler";

type Props = {
    soundRef?: React.RefObject<any>; // Howl reference
};

export function Visualizer({ soundRef }: Props) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const animationIdRef = useRef<number | null>(null);
    const analyserRef = useRef<AnalyserNode | null>(null);
    const dataArrayRef = useRef<Uint8Array<ArrayBuffer> | null>(null);
    const audioContextRef = useRef<AudioContext | null>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const resizeCanvas = () => {
            const rect = canvas.getBoundingClientRect();
            const dpr = window.devicePixelRatio || 1;
            canvas.width = Math.floor(rect.width * dpr);
            canvas.height = Math.floor(rect.height * dpr);

            const ctx = canvas.getContext("2d");
            if (ctx) {
                ctx.scale(dpr, dpr);
            }
        };

        resizeCanvas();
        window.addEventListener("resize", resizeCanvas);
        return () => window.removeEventListener("resize", resizeCanvas);
    }, []);

    useEffect(() => {
        if (!soundRef?.current) return;

        const initAudioContext = () => {
            if (audioContextRef.current) return;

            const audioContext = Howler.ctx as AudioContext | undefined;
            if (!audioContext) return;

            const analyser = audioContext.createAnalyser();
            analyser.fftSize = 256;
            analyser.smoothingTimeConstant = 0.8;

            const bufferLength = analyser.frequencyBinCount;
            const dataArray = new Uint8Array(bufferLength) as Uint8Array<ArrayBuffer>;

            Howler.masterGain.connect(analyser);
            analyser.connect(audioContext.destination);

            audioContextRef.current = audioContext;
            analyserRef.current = analyser;
            dataArrayRef.current = dataArray;
        };

        const handlePlayback = () => {
            if (Howler.ctx && Howler.ctx.state === "suspended") {
                void Howler.ctx.resume();
            }
            initAudioContext();
        };

        initAudioContext();

        const audio = document.querySelector("audio") as HTMLAudioElement | null;
        if (audio) {
            audio.addEventListener("play", handlePlayback);
            return () => audio.removeEventListener("play", handlePlayback);
        }
    }, [soundRef]);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        const animate = () => {
            animationIdRef.current = requestAnimationFrame(animate);

            if (!analyserRef.current || !dataArrayRef.current) {
                drawIdleVisualizer(ctx, canvas);
                return;
            }

            analyserRef.current.getByteFrequencyData(dataArrayRef.current);

            const data = dataArrayRef.current;
            const bufferLength = data.length;

            ctx.fillStyle = "rgba(11, 18, 32, 0.2)";
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            const barWidth = canvas.width / bufferLength;
            const centerY = canvas.height / 2;

            for (let i = 0; i < bufferLength; i++) {
                const value = data[i] / 255;

                const hue = (i / bufferLength) * 360;
                const color = `hsl(${hue}, 100%, 50%)`;
                ctx.fillStyle = color;

                const barHeight = value * canvas.height * 0.8;
                const x = i * barWidth;

                ctx.fillRect(x, centerY - barHeight / 2, barWidth - 1, barHeight);
            }

            ctx.strokeStyle = "rgba(255, 255, 255, 0.1)";
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(0, centerY);
            ctx.lineTo(canvas.width, centerY);
            ctx.stroke();
        };

        animate();

        return () => {
            if (animationIdRef.current) {
                cancelAnimationFrame(animationIdRef.current);
            }
        };
    }, []);

    const drawIdleVisualizer = (ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement) => {
        ctx.fillStyle = "rgba(11, 18, 32, 0.1)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        const time = Date.now() / 1000;
        const centerY = canvas.height / 2;
        const barCount = 32;
        const barWidth = canvas.width / barCount;

        for (let i = 0; i < barCount; i++) {
            const phase = (i / barCount) * Math.PI * 2;
            const wave = Math.sin(time * 2 + phase) * 0.5 + 0.5;
            const barHeight = wave * canvas.height * 0.4;

            const hue = (i / barCount) * 360;
            ctx.fillStyle = `hsl(${hue}, 100%, 50%)`;

            const x = i * barWidth;
            ctx.fillRect(x, centerY - barHeight / 2, barWidth - 1, barHeight);
        }
    };

    return (
        <canvas
            ref={canvasRef}
            className="w-full h-full rounded-lg shadow-lg"
            aria-label="Audio frequency visualizer"
        />
    );
}
