FROM node:20-alpine

WORKDIR /app

# Enable Yarn (classic) via corepack instead of npm -g yarn
RUN corepack enable && corepack prepare yarn@1.22.22 --activate

# Copy monorepo manifests (root + workspaces)
COPY package.json yarn.lock ./
COPY backend/package.json backend/package.json
COPY frontend/package.json frontend/package.json
COPY dto/package.json dto/package.json

# Install all workspace deps
RUN yarn install --frozen-lockfile

# Copy the rest of the repo
COPY . .

# Build shared DTO package
RUN yarn workspace @guessthesong/dto build

EXPOSE 5173

# Run the frontend workspace in dev mode
CMD ["yarn", "workspace", "@guessthesong/frontend", "dev", "--host", "0.0.0.0", "--port", "5173"]
