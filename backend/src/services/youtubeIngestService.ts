// game-backend/src/services/youtubeIngestService.ts

import type { OAuth2Client } from 'google-auth-library';
import { fetchPlaylistAudioTracks, fetchUserPlaylists } from './youtubeService';
import { db } from '../database'; // ⬅️ Pfad ggf. anpassen
import { songs } from '../database/schema'; // ⬅️ Pfad ggf. anpassen
import type { YoutubePlaylistDto } from '@guessthesong/dto';

export type ImportResult = {
    importedPlaylists: number;
    importedSongs: number;
    skippedDuplicates: number;
};

export async function importSongsFromPlaylists(
    oauth2Client: OAuth2Client,
    playlistIds: string[],
): Promise<ImportResult> {
    let importedPlaylists = 0;
    let importedSongs = 0;
    let skippedDuplicates = 0;

    // 1) Einmal alle Playlists holen, um Titel zu kennen
    const allPlaylists: YoutubePlaylistDto[] = await fetchUserPlaylists(
        oauth2Client,
    );
    const playlistById = new Map<string, YoutubePlaylistDto>();
    for (const p of allPlaylists) {
        playlistById.set(p.id, p);
    }

    // 2) Für jede ausgewählte Playlist Tracks holen und in songs schreiben
    for (const playlistId of playlistIds) {
        const playlistMeta = playlistById.get(playlistId) ?? null;
        const playlistTitle = playlistMeta?.title ?? null;

        const tracks = await fetchPlaylistAudioTracks(
            oauth2Client,
            playlistId,
        );
        importedPlaylists += 1;

        for (let index = 0; index < tracks.length; index++) {
            const track = tracks[index];

            const url = `https://www.youtube.com/watch?v=${track.videoId}`;

            // Insert mit "ON CONFLICT (external_id, source) DO NOTHING"
            const result = await db
                .insert(songs)
                .values({
                    externalId: track.videoId,
                    source: 'youtube',
                    title: track.title,
                    artist: track.channelTitle || 'Unknown',
                    album: null,
                    url,
                    playlistExternalId: playlistId,
                    playlistName: playlistTitle,
                    trackNumber: index,
                    durationSeconds: null,
                })
                .onConflictDoNothing({
                    target: [songs.externalId, songs.source],
                })
                .returning({ externalId: songs.externalId });

            if (result.length > 0) {
                importedSongs += 1;
            } else {
                skippedDuplicates += 1;
            }
        }
    }

    return {
        importedPlaylists,
        importedSongs,
        skippedDuplicates,
    };
}
