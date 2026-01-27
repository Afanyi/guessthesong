import axios from "axios";
import type { YoutubePlaylistDto, YoutubeAudioTrackDto } from "@guessthesong/dto";
import type { YoutubeImportResult } from "../types/youtube";

const BACKEND_ORIGIN = import.meta.env.VITE_API_URL ?? "";

const api = axios.create({
    baseURL: `${BACKEND_ORIGIN}/api/music/youtube`,
    withCredentials: true, // wichtig für Session
});

export const youtubeLogin = () => {
    window.location.assign(`${BACKEND_ORIGIN}/api/music/youtube/login`);
};

export const fetchPlaylists = async (): Promise<YoutubePlaylistDto[]> => {
    const res = await api.get("/playlists");

    // Schutz gegen "map is not a function"
    if (!Array.isArray(res.data)) {
        throw new Error("Invalid playlist response");
    }

    return res.data;
};

export const fetchPlaylistTracks = async (playlistId: string): Promise<YoutubeAudioTrackDto[]> => {
    const res = await api.get(`/playlist/${playlistId}`);
    return res.data;
};

export const importPlaylists = async (playlistIds: string[]): Promise<YoutubeImportResult> => {
    const res = await api.post<YoutubeImportResult>("/import", { playlistIds });
    return res.data;
};

export const downloadPlaylistFromUrl = async (url: string): Promise<YoutubePlaylistDto[]> => {
    const res = await api.post("/download", { url });

    // Schutz gegen "map is not a function"
    if (!Array.isArray(res.data)) {
        throw new Error("Invalid download response");
    }

    return res.data;
};
