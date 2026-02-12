# --- Build Stage ---
FROM node:20-alpine AS builder

WORKDIR /app

# Enable Yarn (classic) via corepack
RUN corepack enable && corepack prepare yarn@1.22.22 --activate

# Copy monorepo manifests
COPY package.json yarn.lock ./
COPY backend/package.json backend/package.json
COPY frontend/package.json frontend/package.json
COPY dto/package.json dto/package.json

# Install all dependencies
RUN yarn install --frozen-lockfile

# Copy the rest
COPY . .

# Build DTO and Frontend
RUN yarn workspace @guessthesong/dto build && \
    yarn workspace @guessthesong/frontend build

# --- Production Stage ---
# Minimal image that just serves the built files
FROM alpine:latest

WORKDIR /app

# Copy built frontend from builder
COPY --from=builder /app/frontend/dist /frontend

# Keep container running
CMD ["sleep", "infinity"]
