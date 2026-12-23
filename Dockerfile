# Frontend stage: build the React app into the static files the API serves.
FROM node:26-alpine AS frontend
WORKDIR /app/frontend
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci
COPY frontend ./
RUN npm run build

# Build stage: install everything and compile TypeScript.
FROM node:26-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY tsconfig.json tsconfig.build.json nest-cli.json ./
COPY src ./src
RUN npm run build

# Runtime stage: production dependencies and compiled output only.
FROM node:26-alpine AS runtime
ENV NODE_ENV=production
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force
COPY --from=build /app/dist ./dist
# Where FRONTEND_DIR's default, frontend/dist, points from this WORKDIR.
COPY --from=frontend /app/frontend/dist ./frontend/dist
COPY src/modules/problems/migrations ./src/modules/problems/migrations
COPY src/modules/submissions/migrations ./src/modules/submissions/migrations
COPY src/modules/auth/migrations ./src/modules/auth/migrations
USER node
EXPOSE 3000
CMD ["node", "dist/main.js"]
