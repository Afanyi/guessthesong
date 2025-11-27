- use `trash` over `rm` for safety

Here is a clean, professional **.md** containing API routes only, including Spotify + YouTube playlist integration.

---

# 📘 **API Routes (Guess The Song App)**

## 🎵 Overview

This document contains all REST API routes for the **Guess The Song** application, including:

* song database
* game sessions
* multiplayer rooms
* Spotify & YouTube playlist integration **to be considered later**

---

# Song Library Routes**

```
GET    /api/songs               # List all songs
GET    /api/songs/random        # Get a random song
GET    /api/songs/:id           # Get song details
POST   /api/songs               # Add new song 
PUT    /api/songs/:id           # Update song 
DELETE /api/songs/:id           # Delete song 
```

---

# Spotify Integration Routes**

```
GET    /api/music/spotify/login             # Redirect to Spotify OAuth
GET    /api/music/spotify/callback          # OAuth callback
GET    /api/music/spotify/playlists         # Fetch user playlists
GET    /api/music/spotify/playlist/:id      # Fetch songs inside playlist
POST   /api/game/start/spotify/:playlistId  # Start game from Spotify playlist
```

---

# YouTube Integration Routes**

```
GET    /api/music/youtube/login             # Redirect to Google OAuth
GET    /api/music/youtube/callback          # OAuth callback
GET    /api/music/youtube/playlists         # Fetch user playlists
GET    /api/music/youtube/playlist/:id      # Fetch videos inside playlist
POST   /api/game/start/youtube/:playlistId  # Start game from YouTube playlist
```

---

# Game Session Routes**

```
POST   /api/game/start/default              # Start game with internal songs
GET    /api/game/:sessionId                 # Get game session data
POST   /api/game/:sessionId/guess           # Submit a guess
POST   /api/game/:sessionId/skip            # Request more audio (hint)
POST   /api/game/:sessionId/end             # End game
```

---

# Multiplayer Room Routes**

```
POST   /api/rooms                            # Create room
GET    /api/rooms/:roomId                    # Get room info
POST   /api/rooms/:roomId/join               # Join room
POST   /api/rooms/:roomId/leave              # Leave room
POST   /api/rooms/:roomId/start              # Start multiplayer match
```

---

# Leaderboard Routes**

```
GET    /api/leaderboard
```

---

# Audio & Assets Routes**

```
GET    /audio/:filename
GET    /covers/:filename
```

---


