import {
    forwardRef,
    useEffect,
    useId,
    useImperativeHandle,
    useRef,
    useState,
} from "react";
import type { YoutubeAudioTrackDto } from "@guessthesong/dto";
import { fetchPlaylistTracks } from "../api/youtubeApi";

type YouTubePlayerState = { ENDED: number; PLAYING: number; PAUSED: number };
type YouTubePlayerEvent = { data: number };
type YouTubePlayer = {
    loadVideoById: (videoId: string) => void;
    playVideo: () => void;
    pauseVideo: () => void;
    stopVideo: () => void;
    destroy: () => void;
};
type YouTubePlayerOptions = {
    videoId?: string;
    playerVars?: Record<string, string | number>;
    events?: {
        onReady?: () => void;
        onStateChange?: (event: YouTubePlayerEvent) => void;
        onError?: (event: YouTubePlayerEvent) => void;
    };
};
type YouTubeIframeApi = {
    Player: new (elementId: string, options: YouTubePlayerOptions) => YouTubePlayer;
    PlayerState: YouTubePlayerState;
};

declare global {
    interface Window {
        YT?: YouTubeIframeApi;
        onYouTubeIframeAPIReady?: () => void;
    }
}

let ytApiPromise: Promise<YouTubeIframeApi> | null = null;

function ensureYouTubeIframeApi(): Promise<YouTubeIframeApi> {
    if (ytApiPromise) return ytApiPromise;

    ytApiPromise = new Promise<YouTubeIframeApi>((resolve, reject) => {
        if (window.YT?.Player) {
            resolve(window.YT);
            return;
        }

        const existing = document.querySelector(
            'script[data-yt-iframe-api="true"]',
        ) as HTMLScriptElement | null;

        if (!existing) {
            const script = document.createElement("script");
            script.src = "https://www.youtube.com/iframe_api";
            script.async = true;
            script.dataset.ytIframeApi = "true";
            document.body.appendChild(script);
        }

        const timeoutId = window.setTimeout(() => {
            reject(new Error("YouTube IFrame API load timeout"));
        }, 10000);

        const prev = window.onYouTubeIframeAPIReady;
        window.onYouTubeIframeAPIReady = () => {
            prev?.();
            window.clearTimeout(timeoutId);

            if (!window.YT?.Player) {
                reject(new Error("YouTube IFrame API loaded but YT.Player missing"));
                return;
            }

            resolve(window.YT);
        };
    });

    return ytApiPromise;
}

export type YouTubeStreamerStatus = {
    hasTracks: boolean;
    isPlaying: boolean;
    isFinished: boolean;
    canPrev: boolean;
    canNext: boolean;
};

export type YouTubeStreamerHandle = {
    playPlaylist: (playlistId: string) => Promise<void>;
    pause: () => void;
    resume: () => void; // ✅ NEW
    stop: () => void;
    next: () => void;
    prev: () => void;
};

type Props = {
    onStatusChange?: (status: YouTubeStreamerStatus) => void;
    onError?: (message: string) => void;
};

export const YouTubeStreamer = forwardRef<YouTubeStreamerHandle, Props>(
    function YouTubeStreamer({ onStatusChange, onError }: Props, ref) {
        const [tracks, setTracks] = useState<YoutubeAudioTrackDto[]>([]);
        const [currentIndex, setCurrentIndex] = useState(0);
        const [isPlaying, setIsPlaying] = useState(false);
        const [isFinished, setIsFinished] = useState(false);

        const playerRef = useRef<YouTubePlayer | null>(null);
        const tracksRef = useRef<YoutubeAudioTrackDto[]>([]);
        const indexRef = useRef<number>(0);

        useEffect(() => {
            tracksRef.current = tracks;
        }, [tracks]);

        useEffect(() => {
            indexRef.current = currentIndex;
        }, [currentIndex]);

        useEffect(() => {
            const hasTracks = tracks.length > 0;
            const canPrev = hasTracks && currentIndex > 0;
            const canNext = hasTracks && currentIndex < tracks.length - 1;

            onStatusChange?.({
                hasTracks,
                isPlaying,
                isFinished,
                canPrev,
                canNext,
            });
        }, [tracks.length, currentIndex, isPlaying, isFinished, onStatusChange]);

        const reactId = useId();
        const playerElementId = `yt-audio-${reactId.replace(/:/g, "")}`;

        useEffect(() => {
            return () => {
                playerRef.current?.destroy();
                playerRef.current = null;
            };
        }, []);

        const stopInternal = () => {
            playerRef.current?.stopVideo();
            setIsPlaying(false);
            setIsFinished(true);
            setCurrentIndex(0);
        };

        const playTrackAt = (idx: number) => {
            const list = tracksRef.current;
            const track = list[idx];

            if (!track || !playerRef.current) {
                stopInternal();
                return;
            }

            setCurrentIndex(idx);
            setIsFinished(false);

            playerRef.current.loadVideoById(track.videoId);
            playerRef.current.playVideo();
            setIsPlaying(true);
        };

        const playNext = () => {
            const nextIdx = indexRef.current + 1;
            if (nextIdx >= tracksRef.current.length) {
                stopInternal();
                return;
            }
            playTrackAt(nextIdx);
        };

        const playPrev = () => {
            const prevIdx = indexRef.current - 1;
            if (prevIdx < 0) return;
            playTrackAt(prevIdx);
        };

        const createOrReusePlayer = async (firstVideoId: string) => {
            const yt = await ensureYouTubeIframeApi();

            if (!playerRef.current) {
                playerRef.current = new yt.Player(playerElementId, {
                    videoId: firstVideoId,
                    playerVars: {
                        autoplay: 1,
                        controls: 0,
                        rel: 0,
                        fs: 0,
                        disablekb: 1,
                        modestbranding: 1,
                        playsinline: 1,
                        iv_load_policy: 3,
                    },
                    events: {
                        onReady: () => {
                            playerRef.current?.playVideo();
                            setIsPlaying(true);
                        },
                        onStateChange: (event) => {
                            if (event.data === yt.PlayerState.ENDED) playNext();
                            if (event.data === yt.PlayerState.PAUSED) setIsPlaying(false);
                            if (event.data === yt.PlayerState.PLAYING) setIsPlaying(true);
                        },
                        onError: () => {
                            // skip unavailable videos
                            playNext();
                        },
                    },
                });
            } else {
                playerRef.current.loadVideoById(firstVideoId);
                playerRef.current.playVideo();
                setIsPlaying(true);
            }
        };

        const playPlaylist = async (playlistId: string) => {
            try {
                setIsFinished(false);

                const list = await fetchPlaylistTracks(playlistId);
                if (!Array.isArray(list) || list.length === 0) {
                    setTracks([]);
                    setCurrentIndex(0);
                    setIsPlaying(false);
                    setIsFinished(true);
                    onError?.("No playable tracks found in this playlist.");
                    return;
                }

                setTracks(list);
                setCurrentIndex(0);
                await createOrReusePlayer(list[0].videoId);
            } catch {
                onError?.("Failed to load tracks for playback. Please login and try again.");
            }
        };

        const pause = () => {
            playerRef.current?.pauseVideo();
            setIsPlaying(false);
            // ✅ keep tracks + index so Continue works
            setIsFinished(false);
        };

        // ✅ NEW: Continue / Resume
        const resume = () => {
            if (!playerRef.current) return;

            // If playlist ended or nothing loaded, do nothing here.
            // The page can fallback to playPlaylist(...)
            if (tracksRef.current.length === 0 || isFinished) return;

            playerRef.current.playVideo();
            setIsPlaying(true);
            setIsFinished(false);
        };

        const stop = () => stopInternal();
        const next = () => playNext();
        const prev = () => playPrev();

        useImperativeHandle(
            ref,
            () => ({ playPlaylist, pause, resume, stop, next, prev }),
            [],
        );

        return (
            <div
                className="absolute -left-[10000px] -top-[10000px] w-px h-px overflow-hidden opacity-0 pointer-events-none"
                aria-hidden="true"
            >
                <div id={playerElementId} />
            </div>
        );
    },
);
