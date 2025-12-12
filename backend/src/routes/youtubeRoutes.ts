// backend/src/routes/youtubeRoutes.ts

import express, { Request, Response } from "express";
import type { Auth } from "googleapis";

import {
    createOAuthClient,
    fetchUserPlaylists,
    fetchPlaylistAudioTracks,
} from "../services/youtubeService";
import { importSongsFromPlaylists } from "../services/youtubeIngestService";

import type {
    YoutubePlaylistDto,
    YoutubeAudioTrackDto,
} from "@guessthesong/dto";

const router = express.Router();

type YoutubeSession = {
    youtubeTokens?: Auth.Credentials;
};

type SessionRequest = Request & {
    session?: YoutubeSession;
};

const YOUTUBE_OAUTH_SUCCESS_REDIRECT =
    process.env.YOUTUBE_OAUTH_SUCCESS_REDIRECT ?? "/";
const YOUTUBE_OAUTH_ERROR_REDIRECT =
    process.env.YOUTUBE_OAUTH_ERROR_REDIRECT ?? "/";

/**
 * GET /api/music/youtube/login
 * Redirects user to Google OAuth consent screen.
 */
router.get("/login", (req: Request, res: Response) => {
    const oauth2Client = createOAuthClient();

    const authUrl = oauth2Client.generateAuthUrl({
        access_type: "offline",
        scope: ["https://www.googleapis.com/auth/youtube.readonly"],
        prompt: "consent",
    });

    res.redirect(authUrl);
});

/**
 * GET /api/music/youtube/callback
 * Handles Google OAuth callback and stores tokens in session.
 */
router.get("/callback", async (req: SessionRequest, res: Response) => {
    const code = req.query.code as string | undefined;

    if (!code) {
        return res.redirect(
            `${YOUTUBE_OAUTH_ERROR_REDIRECT}?error=missing_code`,
        );
    }

    try {
        const oauth2Client = createOAuthClient();
        const { tokens } = await oauth2Client.getToken(code);
        oauth2Client.setCredentials(tokens);

        if (!req.session) {
            return res.redirect(
                `${YOUTUBE_OAUTH_ERROR_REDIRECT}?error=no_session`,
            );
        }

        req.session.youtubeTokens = tokens;

        res.redirect(YOUTUBE_OAUTH_SUCCESS_REDIRECT);
    } catch (error) {
        // eslint-disable-next-line no-console
        console.error("[YouTube OAuth callback] Error:", error);
        res.redirect(`${YOUTUBE_OAUTH_ERROR_REDIRECT}?error=oauth_error`);
    }
});

/**
 * GET /api/music/youtube/playlists
 * Returns user's playlists as YoutubePlaylistDto[].
 */
router.get(
    "/playlists",
    async (
        req: SessionRequest,
        res: Response<YoutubePlaylistDto[] | { message: string }>,
    ) => {
        if (!req.session?.youtubeTokens) {
            return res
                .status(401)
                .json({ message: "Not authenticated with YouTube" });
        }

        try {
            const oauth2Client = createOAuthClient();
            oauth2Client.setCredentials(req.session.youtubeTokens);

            const playlists = await fetchUserPlaylists(oauth2Client);
            res.json(playlists);
        } catch (error: unknown) {
            // eslint-disable-next-line no-console
            console.error("[YouTube] Error fetching playlists:", error);
            res.status(500).json({ message: "Error fetching playlists" });
        }
    },
);

/**
 * GET /api/music/youtube/playlist/:id
 * Returns tracks in one playlist as YoutubeAudioTrackDto[].
 * (Optional: useful for UI to preview songs before import)
 */
router.get(
    "/playlist/:id",
    async (
        req: SessionRequest,
        res: Response<YoutubeAudioTrackDto[] | { message: string }>,
    ) => {
        if (!req.session?.youtubeTokens) {
            return res
                .status(401)
                .json({ message: "Not authenticated with YouTube" });
        }

        const playlistId = req.params.id;

        try {
            const oauth2Client = createOAuthClient();
            oauth2Client.setCredentials(req.session.youtubeTokens);

            const tracks = await fetchPlaylistAudioTracks(
                oauth2Client,
                playlistId,
            );
            res.json(tracks);
        } catch (error: unknown) {
            // eslint-disable-next-line no-console
            console.error("[YouTube] Error fetching playlist tracks:", error);
            res
                .status(500)
                .json({ message: "Error fetching playlist tracks" });
        }
    },
);

/**
 * POST /api/music/youtube/import
 * Body: { playlistIds: string[] }
 * Imports songs from selected playlists into the songs table (metadata only).
 */
router.post(
    "/import",
    async (
        req: SessionRequest,
        res: Response<
            | {
            importedPlaylists: number;
            importedSongs: number;
            skippedDuplicates: number;
        }
            | { message: string; error?: string }
        >,
    ) => {
        if (!req.session?.youtubeTokens) {
            return res
                .status(401)
                .json({ message: "Not authenticated with YouTube" });
        }

        const playlistIds = req.body?.playlistIds as string[] | undefined;

        if (!Array.isArray(playlistIds) || playlistIds.length === 0) {
            return res.status(400).json({
                message: "playlistIds must be a non-empty array",
            });
        }

        try {
            const oauth2Client = createOAuthClient();
            oauth2Client.setCredentials(req.session.youtubeTokens);

            const result = await importSongsFromPlaylists(
                oauth2Client,
                playlistIds,
            );

            res.status(201).json(result);
        } catch (error: unknown) {
            // eslint-disable-next-line no-console
            console.error("[YouTube] Error importing songs:", error);

            let message = "Internal error importing songs from YouTube";

            if (error instanceof Error) {
                return res.status(500).json({
                    message,
                    error: error.message, // 👈 jetzt siehst du z.B. Spaltenfehler, DB-Fehler etc.
                });
            }

            res.status(500).json({
                message,
                error: String(error),
            });
        }
    },
);

export default router;
