# Guess The Song 🎵

A real-time, multiplayer music trivia game where players compete to identify songs from short audio clips. Built with a modern full-stack TypeScript architecture, utilizing WebSockets for real-time synchronization and AI-driven song title normalization.

## 🚀 Key Features

- **Real-Time Multiplayer**: Join rooms and compete with friends using WebSockets.
- **Dynamic Gameplay**: Synchronized audio playback, real-time chat, and instant guessing feedback.
- **AI Song Normalization**: Uses Google's Gemini AI to intelligently normalize YouTube song titles for fair guessing.
- **Playlist Management**: Import and manage song collections via YouTube playlists.
- **User Progression**: Global leaderboard, user-specific achievements, and customizable pixel-art avatars.
- **Interactive UI**: Visual audio spectrum analyzer, emoji reactions, and responsive design.

## 🏗 Architecture

The project follows a monorepo structure with three main workspaces, coordinated by a root-level Docker environment.

```mermaid
graph TD
    User([User Browser])
    Caddy[Caddy Reverse Proxy]
    FE[React Frontend]
    BE[Express Backend]
    DB[(PostgreSQL)]
    AI[Gemini AI API]
    DTO[Shared DTOs]

    User <--> Caddy
    Caddy -- /api/* --> BE
    Caddy -- static --> FE
    BE <--> DB
    BE -- titles --> AI
    BE -. use .-> DTO
    FE -. use .-> DTO
    BE -- WebSocket/SSE --> User
```

### Core Components

- **Frontend**: A Vite-powered React application using Tailwind CSS for styling and Vitest for unit/integration testing.
- **Backend**: An Express.js server utilizing `express-ws` for room communication and `drizzle-orm` for database interactions.
- **DTO (Data Transfer Objects)**: A shared library containing Zod schemas and TypeScript types, ensuring end-to-end type safety between the frontend and backend.
- **Caddy**: Acts as the production entry point, serving the frontend as static files and proxying API requests to the backend.

## 🛠 Technology Stack

| Category     | technologies                                              |
| :----------- | :-------------------------------------------------------- |
| **Frontend** | React, Vite, Tailwind CSS, Radix UI, Howler.js, Lucide    |
| **Backend**  | Node.js, Express, express-ws, Drizzle ORM, Zod, Gemini AI |
| **Database** | PostgreSQL                                                |
| **DevOps**   | Docker, Docker Compose, Caddy, GitHub/GitLab CI           |
| **Testing**  | Vitest, Testing Library (React)                           |

## 🚦 Getting Started

### Prerequisites

- **Node.js** (v20+ recommended)
- **Yarn** (Classic)
- **Docker** & **Docker Compose**

### 1. Environment Configuration

The project uses several environment files. You can bootstrap them using the provided utility:

```bash
yarn dev:setup:env
```

After generation, specify your `GEMINI_API_KEY` in `backend/.env` to enable AI features.

### 2. Local Development (Hybrid)

Run the database via Docker while keeping the application code on your host for hot-reloading.

```bash
# 1. Install dependencies
yarn install

# 2. Start PostgreSQL
yarn docker:db

# 3. Synchronize database schema
yarn workspace @guessthesong/backend db:push

# 4. Start all services (DTO, Backend, Frontend)
yarn dev
```

- **Frontend**: [http://localhost:5173](http://localhost:5173)
- **Backend**: [http://localhost:3000](http://localhost:3000)

### 3. Full Production-like Setup (Docker)

To run the entire stack exactly as it would be deployed:

```bash
docker compose up --build
```

The application will be available at [http://localhost](http://localhost) via Caddy.

## 🧪 Quality Assurance

We maintain high code quality through automated checks and comprehensive testing.

### Running Tests

```bash
# Run all workspace tests
yarn workspace @guessthesong/frontend test
yarn workspace @guessthesong/backend test
yarn workspace @guessthesong/dto test
```

### Comprehensive Verification

Run the root-level check script to verify formatting, linting, types, and tests across all packages:

```bash
./check.sh
```

## 📁 Project Structure

```text
├── backend/            # Express server & Drizzle database logic
├── frontend/           # React application & UI components
├── dto/                # Shared Zod schemas & types
├── caddy/              # Reverse proxy configuration
├── _stuff/             # Architecture notes & design documents
└── docker-compose.yml  # Orchestration configuration
```

## 🧠 Development Philosophy

This project adheres to strict coding standards to ensure maintainability and type safety:

- **End-to-End Type Safety**: Every API endpoint request and response is defined as a Zod schema in the `dto` package. This prevents runtime errors and eliminates the need for manual type casting.
- **Unified Dependency Injection**: The backend uses a manual dependency injection pattern (see `dependency-injection.ts`) to manage service lifetimes and enable clean unit testing.
- **Functional Validation**: React components use a tooltip-based validation strategy. Buttons are disabled with constructive feedback rather than throwing intrusive error alerts.
- **Continuous Quality**: The repository includes a `./check.sh` script that enforces linting, type checks, and tests across all workspaces before code is considered "ready".
