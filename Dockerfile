# syntax=docker/dockerfile:1

FROM --platform=$BUILDPLATFORM node:26-alpine AS build
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY tsconfig.json tsconfig.build.json ./
COPY contracts ./contracts
COPY src ./src
RUN npm run compile
RUN npm prune --omit=dev --ignore-scripts

FROM node:26-alpine
ENV NODE_ENV=production
WORKDIR /app

COPY package.json ./
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY migrations ./migrations

USER node
EXPOSE 8080
CMD ["node", "--enable-source-maps", "dist/app.js"]
