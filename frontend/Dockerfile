# frontend/Dockerfile
FROM node:20-alpine

WORKDIR /app

# 1) Copy dto and build it
COPY dto ./dto
WORKDIR /app/dto
RUN npm install && npm run build

# 2) Install frontend
WORKDIR /app
COPY frontend/package*.json ./frontend/
WORKDIR /app/frontend
RUN npm install

# 3) Copy frontend source
COPY frontend/. .

EXPOSE 5173

CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0", "--port", "5173"]
# For prod:
# RUN npm run build
# (then serve dist/ with nginx or similar)
