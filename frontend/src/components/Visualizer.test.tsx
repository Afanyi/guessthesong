import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render } from "@testing-library/react";
import { Visualizer } from "./Visualizer";
import { Howler } from "howler";

vi.mock("howler", () => ({
    Howler: {
        ctx: {},
        masterGain: {
            connect: vi.fn(),
            disconnect: vi.fn(),
        },
    },
}));

describe("Visualizer", () => {
    let mockAnalyser: any;
    let analyserNodeSpy: any;
    let animationFrameCallback: any = null;

    beforeEach(() => {
        mockAnalyser = {
            frequencyBinCount: 128,
            getByteFrequencyData: vi.fn((array) => {
                for (let i = 0; i < array.length; i++) {
                    array[i] = Math.floor(Math.random() * 256);
                }
            }),
        };

        analyserNodeSpy = vi.fn().mockImplementation(function () {
            return mockAnalyser;
        });
        vi.stubGlobal("AnalyserNode", analyserNodeSpy);

        vi.stubGlobal(
            "requestAnimationFrame",
            vi.fn((cb) => {
                animationFrameCallback = cb;
                return 123;
            })
        );
        vi.stubGlobal("cancelAnimationFrame", vi.fn());

        HTMLCanvasElement.prototype.getContext = vi.fn().mockReturnValue({
            clearRect: vi.fn(),
            fillRect: vi.fn(),
            beginPath: vi.fn(),
            moveTo: vi.fn(),
            lineTo: vi.fn(),
            stroke: vi.fn(),
            scale: vi.fn(),
        });

        HTMLCanvasElement.prototype.getBoundingClientRect = vi.fn().mockReturnValue({
            width: 800,
            height: 600,
        });
    });

    afterEach(() => {
        vi.unstubAllGlobals();
        animationFrameCallback = null;
    });

    const triggerFrame = () => {
        if (animationFrameCallback) {
            animationFrameCallback();
        }
    };

    it("renders and starts animation", () => {
        const mockHowl = {
            on: vi.fn(),
            off: vi.fn(),
        } as any;

        const { unmount } = render(<Visualizer howl={mockHowl} />);

        triggerFrame();

        expect(analyserNodeSpy).toHaveBeenCalled();
        expect(Howler.masterGain.connect).toHaveBeenCalledWith(mockAnalyser);

        unmount();
        expect(Howler.masterGain.disconnect).toHaveBeenCalledWith(mockAnalyser);
    });

    it("renders idle visualizer when howl is null", () => {
        render(<Visualizer howl={null} />);
        triggerFrame();
        expect(analyserNodeSpy).not.toHaveBeenCalled();
    });

    it("handles canvas resizing", () => {
        const { unmount } = render(<Visualizer howl={null} />);

        window.dispatchEvent(new Event("resize"));
        unmount();
    });

    it("handles devicePixelRatio", () => {
        vi.stubGlobal("devicePixelRatio", 2);
        render(<Visualizer howl={null} />);
    });
});
