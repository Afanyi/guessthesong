FROM node:20-alpine

WORKDIR /app

# Install yt-dlp and ffmpeg for YouTube playlist downloading
RUN apk add --no-cache yt-dlp ffmpeg

# Enable Yarn (classic) via corepack instead of npm -g yarn
RUN corepack enable && corepack prepare yarn@1.22.22 --activate

# Copy workspace manifests
COPY package.json yarn.lock ./
COPY backend/package.json backend/package.json
COPY frontend/package.json frontend/package.json
COPY dto/package.json dto/package.json

RUN yarn install --frozen-lockfile

# Copy the rest
COPY . .

# Build DTO once
RUN yarn workspace @guessthesong/dto build

EXPOSE 3000

CMD ["yarn", "workspace", "@guessthesong/backend", "dev"]
