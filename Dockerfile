ARG TOOLCHAIN_VERSION=26

# ---------- Build stage ----------
FROM node:${TOOLCHAIN_VERSION}-alpine AS build

WORKDIR /app

COPY package.json package-lock.json ./
RUN --mount=type=cache,target=/root/.npm npm ci --ignore-scripts

COPY . .

RUN npm run build

# ---------- Run stage ----------
FROM node:${TOOLCHAIN_VERSION}-alpine

ENV NODE_ENV=production \
    PORT=4000

WORKDIR /app

# copies both browser/ and server/ into ./dist
# (wildcard assumes a single project in dist/; use the exact name otherwise)
COPY --from=build --chown=node:node /app/dist/*/ ./dist/

USER node

EXPOSE 4000

CMD ["node", "dist/server/server.mjs"]