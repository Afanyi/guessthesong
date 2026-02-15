# --- Build Stage ---
FROM node:20-alpine AS builder

WORKDIR /app

# Enable Yarn (classic) via corepack
RUN corepack enable && corepack prepare yarn@1.22.22 --activate

# Copy workspace manifests
COPY package.json yarn.lock ./
COPY backend/package.json backend/package.json
COPY frontend/package.json frontend/package.json
COPY dto/package.json dto/package.json

# Install all dependencies including devDependencies (needed for build)
RUN yarn install --frozen-lockfile

# Copy the rest
COPY . .

# Build DTO and Backend
RUN yarn workspace @guessthesong/dto build && \
    yarn workspace @guessthesong/backend build

# Install only production dependencies for the final image
RUN rm -rf node_modules && \
    yarn install --frozen-lockfile --production && \
    yarn cache clean

# --- Production Stage ---
FROM node:20-alpine

WORKDIR /app

# Install yt-dlp and ffmpeg for YouTube playlist downloading
RUN apk add --no-cache yt-dlp ffmpeg

# Copy production node_modules from builder
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/yarn.lock ./yarn.lock

# Copy built workspaces
COPY --from=builder /app/dto ./dto
COPY --from=builder /app/backend ./backend

EXPOSE 3000

# Default to production start, but can be overridden for dev
CMD ["node", "backend/dist/index.js"]
