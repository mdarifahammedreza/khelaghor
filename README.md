# KhelaGhor

KhelaGhor: turf booking app with Player, Turf Owner and Admin roles. Players find a turf in Dhaka, book a 1-hour
slot and pay online with SSLCommerz; owners manage their turfs and bookings; an admin manages everything.

| | |
| --- | --- |
| Website | `<add after deploy>` |
| API | `<add after deploy>` |
| Admin login | admin@khelaghor.dev / Admin@123 |
| Owner login | owner@khelaghor.dev / Owner@123 |
| Player login | player@khelaghor.dev / Player@123 |

This repository holds both apps:

- [`client/`](client): Next.js 16, TypeScript, Tailwind, shadcn/ui, TanStack Query. **[Client README](client/README.md)**:
  features, roles, token storage and design decisions.
- [`server/`](server): Express 5, TypeScript, Prisma 6, PostgreSQL, SSLCommerz. **[Server README](server/README.md)**:
  API routes, status flow, the double-booking index and the payment flow.
- [`docs/architecture.md`](docs/architecture.md): schema, routes and status rules in one place.

GitHub Actions (`.github/workflows/ci.yml`) builds and tests the server and lints and builds the client on every push.
