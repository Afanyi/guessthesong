# Guess The Song

A real-time, multiplayer music trivia game where players compete to identify songs from short audio clips. Featuring an account system, leaderboard + achievements, room management, real-time gameplay synchronization using WebSockets, a audio spectrum visualizer, custom YouTube playlist support and AI-based song title normalization.

# Gallery

<details>
<summary>Open screenshots</summary>

## Room list

![room list](readme-assets/image-0.png)

## Create room

![create room](readme-assets/image-1.png)

## Join room

![join room](readme-assets/image-2.png)

## Lobby

![lobby](readme-assets/image-3.png)

## Gameplay

![gameplay](readme-assets/image-4.png)

## Game leaderboard

![game leaderboard](readme-assets/image-5.png)

## Global leaderboard

![global leaderboard](readme-assets/image-6.png)

## Gameplay explanation

![gameplay explanation](readme-assets/image-7.png)

## Account page 1

![account page 1](readme-assets/image-8.png)

## Account page 2

![account page 2](readme-assets/image-9.png)

## Settings page

![settings page](readme-assets/image-10.png)

## Login page

![login page](readme-assets/image-11.png)

## Register page

![register page](readme-assets/image-12.png)

</details>

# REST API

Endpoints:

| method | path                            | description                                                  |
| ------ | ------------------------------- | ------------------------------------------------------------ |
| GET    | `/achievements`                 | List all possible achievements that exist                    |
| POST   | `/auth/login`                   | Login with e-mail and password                               |
| POST   | `/auth/register`                | Register with e-mail and password                            |
| GET    | `/auth/me`                      | Retrieves account information                                |
| POST   | `/download-youtube-playlist`    | Downloads and stores a YouTube playlist for use in new games |
| GET    | `/leaderboard`                  | Lists users and their points on the leaderboard              |
| POST   | `/normalize-song-title`         | Normalizes a set of song titles via the Gemini API           |
| GET    | `/playlists`                    | Lists all playlists that can be used for a new game          |
| GET    | `/rooms`                        | Lists all currently existing game rooms                      |
| POST   | `/rooms`                        | Creates a new game room                                      |
| POST   | `/rooms/${roomId}/join`         | Joins a player to a game room                                |
| DELETE | `/rooms/${roomId}`              | Deletes a game room                                          |
| DELETE | `/users`                        | Deletes a user's own account                                 |
| PUT    | `/users`                        | Edits account information                                    |
| GET    | `/users/${userId}/achievements` | Retrieves the user's unlocked achievements                   |
| GET    | `/users/rooms`                  | Lists all rooms the user has opened                          |

# Setup

## Prerequisites

- Node.js v20+
- Yarn Classic
- Docker & Docker Compose
- [yt-dlp](https://github.com/yt-dlp/yt-dlp/wiki/Installation)

## Local Development

Create the .env files:

- copy `.env.docker.example` to `.env.docker`
- in frontend, copy `.env.example` to `.env`
- in backend, copy `.env.example` to `.env`

In all .env files, set the missing values according to the contained instructions

Run the database via Docker while keeping the application code on your host for hot-reloading. You can view the database with e.g. `pgAdmin 4` on current port `5435` (make sure the database exists before initializing if you update the port in .env files).

```bash
yarn install
yarn docker:db # start the database
yarn workspace @guessthesong/backend db:push # initialize the database
yarn dev # start backend and frontend

#dowload yt-dlb for Ubuntu user
sudo curl -L https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp -o /usr/local/bin/yt-dlp
sudo chmod a+rx /usr/local/bin/yt-dlp
yt-dlp -U

```

Download the local test songs to run with the seeded meta-data in the database as described in `backend/public/.gitignore` and place them in `backend/public/songs`.

In the default configuration, the application is reachable at http://localhost:5173 (with the backend at http://localhost:3000).

## Deployment

```bash
docker compose up --build
```

The docker compose setup builds production ready containers for backend and frontend. It includes a reverse proxy (Caddy) to dispatch incoming requests onto frontend or backend correctly.

# Architecture

This project uses a standard modern Node.js React tech stack:

- General:
    - TypeScript
    - Node
    - Yarn
    - ESLint
    - tsx
    - Vitest
    - Vite
    - Zod
- Frontend:
    - React
    - TailwindCSS
    - Shadcn
    - Testing Library
- Backend:
    - DrizzleORM
    - PostgreSQL

This project uses a monorepo structure with the three workspaces:

```mermaid
graph
    frontend --> dto
    backend --> dto
```

- `backend/src/`:
    - `database/`: contains all database schemas (tabe definitions)
    - `services/`: contains all core logic, modularized as services
        - `AuthMiddleware.ts`: Express middleware to check authentication for privileged endpoints
        - `AuthService.ts`: handles `/register` and `/login` routes
        - `EnvService.ts`: reads and parses environment variables to configure other services
        - `GeminiService.ts`: implements the `normalizeSongTitles` method using the Gemini API
        - `RoomFlowManager.ts`: implements the core gameplay loop, see [Core gameplay](#core-gameplay) for specifics
        - `RoomService.ts`: implements the GET/POST/DELETE `/rooms` routes
        - `Seeder.ts`: generates initial dummy data for the database
        - `SsePool.ts`: a service for callers to open temporary SSE connections without having to manage the statefulness themselves
        - `UserService.ts`: implements the GET/DELETE `/user` routes
        - `WsPool.ts`: like SsePool.ts but for WebSockets instead of Server-Sent-Events
        - `YoutubePlaylistDownloader.ts`: implements the `/download-youtube-playlist` endpoint
        - `Ytdlp.ts`: a TypeScript wrapper around the system `yt-dlp` binary
    - `types/`: contains a TypeScript .d.ts file for the fields that are injected into every `Request` by the authentication middleware
    - `utils/`: free-standing functions that didn't need a service class
        - `avatar.ts`: generates an avatar image URL using [DiceBear](https://www.dicebear.com/)
        - `hints.ts`: generates a list of progressively easier song title hints
        - `jwt.ts`: implements JSON Web Tokens for use in authentication
        - `password-hasher.ts`: implements password hashing for use in authentication
    - `controller.ts`: defines all HTTP endpoints and dispatches them onto the responsible service, see [controller.ts](#controllerts)
    - `app.ts`: creates the express server app
    - `server.ts`: wraps the express server app to handle unexpected errors and OS signals
    - `dependency-injection.ts`: the main entrypoint that constructs all services, wires them up and starts the server
    - `index.ts`: only calls dependency-injection.ts
- `frontend/src/`:
    - `pages/`: contains one component per navigable page in the web application
    - `components/`: reusable or utility components used within the pages
        - `ui/`: ShadCN components
    - `hooks/`:
        - `useApiRequest.ts`: used for all API requests in the frontend, see [`useApiRequest`](#useapirequest)
        - `useLocalStorage.ts`: small utility hook used in authentication
    - `lib/`: small reusable functions
    - `providers/`: React provider components
    - `test/`: Test initialization
- `dto/src/`:
    - `requests-and-responses.ts`: all REST API request and response Zod types
    - `websocket-types.ts`: all Websocket message Zod types
    - `shared-types.ts`: common entities used in the above
    - `song-normalization-prompts.ts`: few-shot AI examples for title normalization, see [Local AI](#local-ai)
    - `index.ts`: re-exports all of the above

# Core gameplay

The soul of this game lives in `RoomFlowManager.ts`. The contained `class RoomFlow` manages the entire lifecycle of a game room including all interactions that happen within.

A game room is extremely stateful:

- is the game in the lobby, in gameplay or in the leaderboard?
- players may join, leave, reconnect or hang-up anytime
- players have points, have an already-guessed state
- the game room itself has a queue of songs that plays on a fixed schedule, but also needs to be interruptable by user actions

After iterating on multiple different ideas, an insight emerged: a fundamental tension between player-triggered events and server-triggered events:

- Player triggered: starting the game, chat messages, reactions, title guesses, skipping a round, stopping the game
- Server triggered: advancing the countdown, showing and hiding the leaderboard, triggering the next song, skipping the round if everyone guessed, progressively updating the title hint

These two categories of events lend themselves to fundamentally different implementations:

- Player triggered: since game actions happens "in response" to player action, a callback is obvious:
    ```ts
    onPlayerMessage((msg) => {
        if (msg.type === "chat") chat.append(msg.text);
        if (msg.type === "react") showReaction(msg.reaction);
    });
    ```
- Server triggered: since game flow is "conducted" by the server, an async procedure is obvious:
    ```ts
    for (const song of selectedSongs) {
        play(song);
        await sleep(120);
        showLeaderboard();
        await sleep(3);
        hideLeaderboard();
    }
    ```

Sticking with one approach while ignoring the other gets you surprisingly far, but you reach a limit. Hence, the final code uses a hybrid approach, acknowledging that a game with both server-conducted game flow as well as player triggered events, both approaches are needed.

To mediate between the server-conducted linear flow and played-triggered spontaneous events, every RoomFlow contains a deeply typed `state` object which both server flow and player actions use as the source of truth and can use to interact with another.

For example, the player callback needs to be able to interrupt the `sleep()` in the server flow when all users have successfully guessed the song and the current round should stop early to start the next song. Therefore, the linear flow places a `guessPhaseAbortController` into the `state`, which can be accessed by the callback to stop the round early.

# YouTube integration

The first YouTube integration was written by Blasius. It had two major traits that unfortunately made it unsuitable for the final product:

1. The game required the player to log in with YouTube OAuth. Then it would show a list of playlists _in that user's account_ which you could select to import. This has several disadvantages
    - the OAuth login flow is quite cumbersome
    - users would be confused by the OAuth ("why does this game need access to my personal YouTube data?")
    - you cannot import public playlists, curated by other users
2. YouTube playlists were played by embedding and hiding a client-side YouTube player in the game. This is very hard to synchronize and control programmatically, and it represents a break with how other playlists work (streaming .mp3 from the server)

This is why we ended up replacing this initial implementation with a new one where

1. the user simply inputs a YouTube playlist URL
2. the server downloads the audio data using [yt-dlp](https://github.com/yt-dlp/yt-dlp) and serves it to users as .mp3's during gameplay

Even though this approach also isn't perfect, because yt-dlp needs frequent updates to stay up-to-date, it shifts the control of audio playback back to our own code instead of relying on a third-party embedded YouTube iframe, which is much more unreliable.

# Who did what

This is a summary of the commit history

- Blasius:
    - initial YouTube integration that works via OAuth and a client-side YouTube player
- Jannik:
    - initial setup and laying down the codebase structure including backend, frontend and API
    - features: room list, page navigation, joining rooms and a working websocket lobby chat
    - housekeeping: removing redundant files, fixing oversights, fixing committed AI blunders
    - implement the core gameplay, see [core gameplay](#core-gameplay)
    - implement the new YouTube integration, see [youtube integration](#youtube-integration)
    - implement AI-based song title normalization, see [Local AI](#local-ai)
    - format, test and lint the entire codebase, see [Quality assurance](#quality-assurance)
    - massively clean-up the codebase, see [Clean up](#clean-up)
- Nick:
    - improve docker setup
    - added the settings page
    - added a dialog to create a new room
    - persistent rooms
    - user authentication (login + register) - this is falsely credited to Nui in the commit log. See:
      We were working on the same repository in Git and both made multiple changes across several files in parallel. This led to a merge conflict because our branches had overlapping modifications. We first merged one branch successfully. However, when we tried to merge Nick’s branch afterwards, a large number of conflicts appeared. We manually copied and inserted the parts of the merge request into the files. Because of the way we resolved the merge conflicts, many of Nick’s commits are not visible in the repository graph or its commit history. However, those commits are included in the previously closed merge requests (see link below)
      https://code.fbi.h-da.de/guessthesong/guessthesong/-/merge_requests/13/commits
    - revamp frontend UI to be consistent and pretty
    - added Visualizer.tsx
- Nui:
    - testing and improve UI
    - housekeeping: reviewing, fixing and merging MRs, setting up Yarn and Docker, refactoring, cleanup (legacy code etc.), fixing bugs, responsible for working main
    - the user account page
    - support Blasius in development (_old_ Youtube implementation)
- Youssef:
    - improve docker setup
    - added a CI and Dockerfiles
    - Designed and implemented database schemas, repositories, controllers, routes, DTOs, validation logic, frontend API integration, and full CRUD   endpoints.
    - Implemented end-to-end integration between frontend and backend, ensuring proper DTO mapping and seamless data communication.
    - frontend and backend tests ([got reworked towards the end](#clean-up))
    - leaderboard frontend and backend
    - achievements frontend and backend
    - integration test for all main funktions and scenerios (the code is in feature/pointsystem)
    - punktzahl rechnung (for miss types and quickest)
    - avatar implementation for user

# Clean up

[Towards the end of the project](https://code.fbi.h-da.de/guessthesong/guessthesong/-/tree/a07b49e6ed9ec62b0fe509fe3113c70c311dedfb), the codebase had somewhat outgrown itself. There were

- dozens of unused/unapplicable CRUD endpoints, e.g. for resources that are entirely server-managed
- unused database schemas with dozens of unused fields
- competing standards on defining endpoints in the backend (`routes.ts` vs `.controller.ts`)
- competing standards on invoking endpoints in the frontend (`useApiRequst` vs `/api` folder)
- sprawling code files consisting of single-line methods, obscuring execution flow (repository-controller-service hierarchy)
- a mixture of dependency injection and global variables in the backend (global `DI` variable, `routes/` folder not DI-connected)
- new dto objects totally abandoning the prior standard in file structure, naming, and design (`validation/` folder)

For continued maintainability, a large-scale clean-up was done

- unused endpoints and database schemas were systematically removed
- competing endpoint definition standards were consolidated in `controller.ts`
- competing endpoint invocation standards were consolidated to `useApiRequest.ts`
- cluttered and sprawling endpoint implementation standards was reduced to a consistenly dependency-injected service model
- dto objects were consolidated to the initial standard, also plucking out non-sensical and unused definitions
- old tests got updated to reflect new structure

With this clean-up, complete ESLint coverage was able to built on top, as well as a comprehensive test suite.

# Local AI

The song title normalization is required for playlist imports in order to reduce cluttered video titles to just the song titles:

| original                                                                              | normalized            |
| ------------------------------------------------------------------------------------- | --------------------- | ------------ |
| Cherry Pop - S3RL feat Gl!tch                                                         | Cherry Pop            |
| Chime & DanTheMak - That's Good                                                       | That's Good           |
| Infinite                                                                              | Infinite              |
| Basshunter - I Can Walk On Water (HQ)                                                 | I Can Walk On Water   |
| Smetana ~ Moldau                                                                      | Moldau                |
| River Flows in You (original ver.) - Yiruma (Piano Tutorial)                          | River Flows in You    |
| [Euphoric Frenchcore] Mystic Covers - Miracle (Sunhiausa Remix) [original by Cascada] | Miracle               |
| Pegboard Nerds - Resonate [Electro House                                              | Monstercat]           | Resonate     |
| TOD 💡 LEBEN - Spongebob Remix                                                        | TOD LEBEN             |
| Justsound                                                                             | Techno - Techno Storm | Techno Storm |
| Hypoxia (Special Edition)                                                             | Hypoxia               |
| LUNAX x Isi Glück - Blödsinn (Official Lyric Video)                                   | Blödsinn              |
| [238 bpm] Sunhiausa - Jiyū no Kodō 「自由の鼓動」⚔️                                   | Jiyū no Kodō          |
| Non Nobis, Domine (Rosephanye Dunn Powell) - National Taiwan University               | Non Nobis, Domine     |
| Linkin Park - The Emptiness Machine(GPF Remix) [Official AMV]                         | The Emptiness Machine |

The currently deployed implementation uses Gemini 2.5 Flash with these examples as few-shot training.

However, there is also a, currently deactivated, implementation of [Chrome's experimental browser-local AI API](https://developer.chrome.com/docs/ai/prompt-api), see `songTitleNormalizer.ts` in the frontend.

The API turned out to be too fragile due to its experimental nature, but it worked in testing with very low latency and very good results. The browser API proposed by Chrome seems thought out and was nice to develop against. If this API matures or even standardizes in the future, this is a good venue to pick up, since it reduces network back-and-forths, ensures lower-latency on the client, less backend-side dependence on external providers and easier backend setup due to not needing an Gemini API key.

# `useApiRequest`

Invoking API requests in the frontend is prone to lots of repeating boilerplate around type safety, loading states, error handling and and error visibility for users. To deduplicate this code, make behavior consistent and prevent oversights in individual re-implementations, the `useApiRequest` hook was introduced.

```ts
const { apiRequest } = useApiRequest();

// ...

await apiRequest<MyEndpointRequest, MyEndpointResponse>("/endpoint/path/here", "POST", {
    payload: { ... },
    setInProgress,
});
```

It takes care of:

- type safety: every apiRequest must be given the Zod schema definitions for the endpoint request and response, so endpoint definitions and invocations cannot drift out of sync
- loading states: you can pass a React setState function which is set to true and false even in the light of unexpected errors
- error handling and visibility: network errors as well as deserialization errors are caught, logged to the terminal, displayed to the user as a toast, and bubbled up in order to cause a 500 HTTP error to be sent

# Obvious and transparent validation using `Tooltipped`

For frontend form validation, this codebase uses a pattern that reuses validation results for user communication:

```tsx
const whyCantAddUser = [
    // These messages should be maximally actionable for the user
    checkInputEmpty && "Please enter a user name",
    checkDuplicate && "Please enter a user name that doesn't already exist",
].filter(Boolean);
const handleAddUser = async () => {
    if (whyCantAddUser.length > 0) return;

    // Do API request etc
};

// ... later, in the TSX: ...

<Tooltipped text={whyCantAddUser.join("\n")}>
    <Button disabled={whyCantAddUser.length > 0} onClick={handleAddUser}></Button>
</Tooltipped>;
```

This is reasonably compact code, reads nicely, and provides ultimate error visibility to the user.

# Quality Assurance

This codebase is

- consistently formatted using Prettier
- comprehensively tested using Vitest
- statically checked using ESLint

All quality assurance is checked in the CI via the top-level `./check.sh` script, which calls the respective `./check.sh` script from each workspace (frontend, backend, dto).
