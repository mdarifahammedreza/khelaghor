# KhelaGhor

KhelaGhor: turf booking app with Player, Turf Owner and Admin roles. Players find a turf in Dhaka, book a 1-hour
slot and pay online with SSLCommerz; owners manage their turfs and bookings; an admin manages everything.

| | |
| --- | --- |
| Website | https://khelaghor-web.onrender.com |
| API | https://khelaghor-api.onrender.com (health: [`/api/health`](https://khelaghor-api.onrender.com/api/health)) |
| Demo video 1 | [Google Drive](https://drive.google.com/file/d/1wPRX5Id8YHDbGpoAHr4zHdgQwx-76ADL/view?usp=sharing) |
| Demo video 2 | [Google Drive](https://drive.google.com/file/d/1yaEtRQ58yIaWrpbHDXxcDerW-Vo_Y8w6/view?usp=sharing) |
| Admin login | admin@khelaghor.dev / Admin@123 |
| Owner login | owner@khelaghor.dev / Owner@123 |
| Player login | player@khelaghor.dev / Player@123 |

The logins are seeded demo accounts for testing only. Both services run on Render's free plan (`render.yaml`), so they
sleep after 15 minutes without traffic: the first request can take 30 to 50 seconds. Online payment uses SSLCommerz
sandbox placeholders until real sandbox credentials are set in the Render dashboard.

This repository holds both apps:

- [`client/`](client): Next.js 16, TypeScript, Tailwind, shadcn/ui, TanStack Query. **[Client README](client/README.md)**:
  features, roles, token storage and design decisions.
- [`server/`](server): Express 5, TypeScript, Prisma 6, PostgreSQL, SSLCommerz. **[Server README](server/README.md)**:
  API routes, status flow, the double-booking index and the payment flow.
- [`docs/architecture.md`](docs/architecture.md): schema, routes and status rules in one place.

GitHub Actions (`.github/workflows/ci.yml`) builds and tests the server and lints and builds the client on every push.

## Run with Docker

Both setups start Postgres, run the migrations and **seed the demo data automatically the first time**
(`server/prisma/seed-if-empty.ts` skips the seed when users already exist, so a restart never wipes your data).

### Development (live reload)

No `.env` needed; `docker-compose.dev.yml` has safe local defaults.

```bash
docker compose -f docker-compose.dev.yml up --build
```

- Web http://localhost:3000, API http://localhost:5000, Postgres `localhost:5435` (user/password/db: `khelaghor`).
- `./server` and `./client` are **bind mounted** into the containers: save a file and `tsx watch` restarts the API,
  `next dev` hot-reloads the page. No rebuild needed.
- Each container keeps its own `node_modules` (an anonymous volume), because bcrypt and Prisma need Linux builds.
  After changing `package.json`, rebuild with fresh volumes: `docker compose -f docker-compose.dev.yml up --build -V`.
- New migration: `docker compose -f docker-compose.dev.yml exec api npx prisma migrate dev --name <name>`.

### Production-like

```bash
cp .env.example .env   # fill in POSTGRES_PASSWORD, JWT_SECRET, SSLC_STORE_ID, SSLC_STORE_PASS, GOOGLE_CLIENT_ID
docker compose up --build -d
```

- `migrate` runs once (`prisma migrate deploy` + seed if empty) and exits; `api` starts only after it succeeds.
- `api` and `web` run the small `prod` Dockerfile targets: compiled JavaScript, production packages only,
  Next.js `standalone` output, non-root `node` user.
- Busy ports? Set `WEB_PORT` / `API_PORT` in `.env`.
- Stop: `docker compose down` (add `-v` to also delete the database volume).
