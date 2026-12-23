# KhelaGhor API. One Dockerfile, several stages ("targets"):
#   dev   - all packages, runs `tsx watch`; docker-compose.dev.yml mounts the source over it
#   build - compiles TypeScript; also used once in production to run migrations and the seed
#   prod  - small runtime: only production packages + compiled JavaScript

FROM node:24-alpine AS base
# Prisma's query engine needs OpenSSL, which Alpine does not ship by default.
RUN apk add --no-cache openssl
WORKDIR /app
# Slow or flaky network: let npm retry downloads more patiently instead of failing.
ENV NPM_CONFIG_FETCH_RETRIES=5 \
    NPM_CONFIG_FETCH_RETRY_MAXTIMEOUT=120000

# Install packages in their own layer, so changing source code does not reinstall them.
FROM base AS deps
COPY package.json package-lock.json ./
# The cache mount keeps downloaded packages between builds, so rebuilds are much faster.
RUN --mount=type=cache,target=/root/.npm npm ci

FROM deps AS dev
COPY . .
RUN npx prisma generate
EXPOSE 5000
CMD ["npm", "run", "dev"]

FROM deps AS build
COPY . .
RUN npm run build

FROM base AS prod
ENV NODE_ENV=production
COPY package.json package-lock.json ./
# @prisma/client lists the prisma CLI and typescript as optional peers, so the lockfile marks them
# "devOptional" and --omit=dev alone still installs them. --omit=optional drops them too. At runtime
# neither is needed: the client is already generated and the code already compiled.
RUN --mount=type=cache,target=/root/.npm npm ci --omit=dev --omit=optional
# The generated Prisma client lives in node_modules/.prisma; take it from the build stage.
COPY --from=build /app/node_modules/.prisma ./node_modules/.prisma
COPY --from=build /app/dist ./dist
# Run as the unprivileged "node" user that the official image already has.
USER node
EXPOSE 5000
CMD ["node", "dist/index.js"]
