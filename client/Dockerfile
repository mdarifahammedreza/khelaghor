# KhelaGhor web (Next.js). Same idea as the server Dockerfile:
#   dev   - `next dev`; docker-compose.dev.yml mounts the source over it for live reload
#   build - `next build` with output: "standalone"
#   prod  - only the standalone server, static files and Node, no node_modules folder

FROM node:24-alpine AS base
WORKDIR /app
# Slow or flaky network: let npm retry downloads more patiently instead of failing.
ENV NPM_CONFIG_FETCH_RETRIES=5 \
    NPM_CONFIG_FETCH_RETRY_MAXTIMEOUT=120000

FROM base AS deps
COPY package.json package-lock.json ./
# The cache mount keeps downloaded packages between builds, so rebuilds are much faster.
RUN --mount=type=cache,target=/root/.npm npm ci

FROM deps AS dev
COPY . .
EXPOSE 3000
CMD ["npm", "run", "dev", "--", "--hostname", "0.0.0.0"]

FROM deps AS build
# next.config.ts reads API_URL when it builds the /api rewrite, so it must be known at build time.
# Inside Docker Compose the API container is reachable as http://api:5000.
ARG API_URL=http://api:5000
ARG NEXT_PUBLIC_GOOGLE_CLIENT_ID=""
ENV API_URL=$API_URL
ENV NEXT_PUBLIC_GOOGLE_CLIENT_ID=$NEXT_PUBLIC_GOOGLE_CLIENT_ID
COPY . .
RUN npm run build

FROM base AS prod
ENV NODE_ENV=production
ENV HOSTNAME=0.0.0.0
ENV PORT=3000
COPY --from=build /app/.next/standalone ./
COPY --from=build /app/.next/static ./.next/static
USER node
EXPOSE 3000
CMD ["node", "server.js"]
