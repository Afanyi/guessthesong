# backend/Dockerfile
FROM node:20-alpine

WORKDIR /app

# 1) Copy dto and build it
COPY dto ./dto
WORKDIR /app/dto
RUN npm install && npm run build

# 2) Install backend
WORKDIR /app
COPY backend/package*.json ./backend/
WORKDIR /app/backend
RUN npm install

# 3) Copy backend source
COPY backend/. .

EXPOSE 3000

CMD ["npm", "run", "dev"]
# for production:
# RUN npm run build
# CMD ["npm", "start"]
