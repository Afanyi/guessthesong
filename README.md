# Guess The Song – Development Setup

## Prerequisites

- Node.js and Yarn (classic)
- Docker and Docker Compose

---

## 1. Environment setup

Env templates:

- `backend/.env.example`
- `frontend/.env.example`
- `dto/.env.example`
- `.env.docker.example` (root)

From the repo root:

```bash
yarn dev:setup:env
```

This will generate:

- `backend/.env`
- `frontend/.env`
- `dto/.env`
- `.env.docker`

After that, open the generated files and adjust values if needed (e.g. database URL, ports, secrets).

---

## 2. Running locally (frontend + backend on host)

This setup uses Docker only for Postgres.

### 2.1 Install dependencies

```bash
# from repo root
yarn install
```

### 2.2 Start Postgres

```bash
docker compose up -d db
```

Postgres will be available at `localhost:5432`.

### 2.3 Run database migrations

```bash
yarn workspace @guessthesong/backend db:migrate
```

### 2.4 Start the app with on command in the root directory

- Start the app with hot reload for all workspaces:

```bash
yarn dev
```

#### 2.4.1 Build shared DTO package

```bash
yarn workspace @guessthesong/dto build
```

#### 2.4.2 Run database migrations (if needed)

```bash
yarn workspace @guessthesong/backend db:migrate
```

#### 2.4.3 Start backend

```bash
yarn workspace @guessthesong/backend dev
# backend: http://localhost:3000
```

#### 2.4.4 Start frontend

In another terminal:

```bash
yarn workspace @guessthesong/frontend dev
# frontend: http://localhost:5173
```

---

## 3. Running everything with Docker

This runs DB, backend, and frontend in containers.

### 3.1 Build and start

```bash
# from repo root
docker compose up --build
```

- Frontend: [http://localhost:5173](http://localhost:5173)
- Backend: [http://localhost:3000](http://localhost:3000)
- Postgres: localhost:5432(from host, if needed)

### 3.2 Stop containers

```bash
docker compose down
```

---

## 4. Useful commands (summary)

```bash
# Setup env files from examples
yarn dev:setup:env

# Install deps or just "yarn"
yarn install

# Build DTO package
yarn workspace @guessthesong/dto build

# Run migrations (local DB)
yarn workspace @guessthesong/backend db:migrate

# Start backend (local)
yarn workspace @guessthesong/backend dev

# Start frontend (local)
yarn workspace @guessthesong/frontend dev

# Start only DB (Docker)
docker compose up -d db

# Full stack in Docker
docker compose up --build

# Stop Docker stack
docker compose down
```
