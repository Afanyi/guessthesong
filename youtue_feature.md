**Goal:**  
Import songs from a user’s YouTube playlists into our central **`songs`** database table, so that they can be used  songs for the game.

Key points:

- User logs in with **YouTube (Google OAuth2)**.
- We fetch the user’s **playlists** and their **videos** via the **YouTube Data API**.
- For one or more selected playlists, we:
    - Read all videos and or audios,
    - Convert them to **song records**,
    - Insert them into the `songs` table (only metadata + links, no downloads).
- Duplicates (same externalId + source) are skipped.


# 2.4 Routes / Endpoints

All routes are under `/api/music/youtube`:

1. `GET /api/music/youtube/login`

    * Starts Google OAuth2 flow.
    * Redirects user to Google consent screen.

2. `GET /api/music/youtube/callback`

    * Handles `code` from Google.
    * Exchanges it for tokens.
    * Saves tokens in `req.session.youtubeTokens`.
    * Redirects to success / error URLs from env:

        * `YOUTUBE_OAUTH_SUCCESS_REDIRECT`
        * `YOUTUBE_OAUTH_ERROR_REDIRECT`

3. `GET /api/music/youtube/playlists`

    * Requires YouTube session (`youtubeTokens` in session).
    * Returns `YoutubePlaylistDto[]` for the logged-in user.

4. `GET /api/music/youtube/playlist/:id` (helper)

    * Returns `YoutubeAudioTrackDto[]` for one playlist.
    * Useful for debugging or a simple UI preview.

5. `POST /api/music/youtube/import`

    * **Main ingestion endpoint.**

    * Body:

      ```json
      {
        "playlistIds": ["<PLAYLIST_ID_1>", "<PLAYLIST_ID_2>"]
      }
      ```

    * Uses `importSongsFromPlaylists` to insert songs into `songs`.

    * Response:

      ```json
      {
        "importedPlaylists": 1,
        "importedSongs": 25,
        "skippedDuplicates": 3
      }
      ```

---
