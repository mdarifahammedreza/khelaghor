# KhelaGhor (server)

KhelaGhor: turf booking app with Player, Turf Owner and Admin roles.

This folder is the Express API. The Next.js frontend is in [`../client`](../client).

## Live links

| | URL |
| --- | --- |
| API | `<add after deploy>` (health check: `/api/health`) |
| Website | `<add after deploy>` |
| Source code | https://github.com/mdarifahammedreza/khelaghor |

Test logins (created by the seed): `admin@khelaghor.dev` / `Admin@123`, `owner@khelaghor.dev` / `Owner@123`,
`player@khelaghor.dev` / `Player@123`.

## Tech stack

Node 24, Express 5, TypeScript, Prisma 6, PostgreSQL (Neon), zod, bcrypt, jsonwebtoken, google-auth-library,
helmet, cookie-parser, morgan. Tests: vitest + supertest. Payment: SSLCommerz sandbox.

## How a request is handled

```
routes  ->  verifyToken  ->  verifyRole  ->  validate (zod)  ->  controller  ->  service (Prisma)
```

- `verifyToken` reads the JWT from the `token` cookie and loads the user from the database on every request, so a
  role change or a block takes effect at once (a blocked user gets 403).
- `verifyRole('OWNER')` / `verifyAdmin` return 403 for other roles, even with a valid token.
- Services also check ownership: an owner can only change their own turf, a player only their own booking.
- Amount, owner, player, role and status are never taken from the request body. zod drops unknown fields.
- Errors have one shape, `{ message, errors? }`. Lists return `{ data, meta: { page, limit, total, totalPages } }`.

## API routes

All routes start with `/api`.

| Method | Path | Who | Notes |
| --- | --- | --- | --- |
| GET | `/health` | public | |
| POST | `/auth/register` | public | role PLAYER or OWNER only |
| POST | `/auth/login` | public | sets the httpOnly `token` cookie |
| POST | `/auth/google` | public | Google ID token, verified on the server |
| POST | `/auth/logout` | public | clears the cookie |
| GET | `/auth/me` | logged in | |
| PATCH | `/users/me` | logged in | name and photo only |
| GET | `/turfs` | public | `search, sport, area, minPrice, maxPrice, sort, page, limit` |
| GET | `/turfs/areas` | public | areas for the filter |
| GET | `/turfs/:id` | public | hidden turfs only for their owner or an admin |
| GET | `/turfs/:id/slots?date=` | public | free, booked and past slots for one day (next 30 days) |
| POST | `/turfs` | owner | |
| PATCH | `/turfs/:id` | owner | own turf only |
| DELETE | `/turfs/:id` | owner, admin | 409 if the turf has upcoming bookings |
| GET | `/owner/turfs` | owner | my turfs with booking counts |
| GET | `/owner/bookings` | owner | bookings on my turfs |
| PATCH | `/owner/bookings/:id/status` | owner | APPROVED, COMPLETED or CANCELLED |
| POST | `/bookings` | player | creates a PENDING booking with a 15 minute hold |
| GET | `/bookings/me` | player | my bookings with every payment attempt |
| GET | `/bookings/:id` | player, owner, admin | only people involved in the booking |
| PATCH | `/bookings/:id/cancel` | player | only while PENDING |
| DELETE | `/bookings/:id` | player | only PENDING or CANCELLED, never with a successful payment |
| POST | `/payments/init/:bookingId` | player | returns the SSLCommerz payment page URL |
| POST | `/payments/success`, `/fail`, `/cancel`, `/ipn` | SSLCommerz | see "Payment flow" |
| GET | `/stats` | logged in | numbers and charts for the caller's role |
| GET | `/admin/users` | admin | search, role filter, pagination |
| PATCH | `/admin/users/:id/role` | admin | not on yourself |
| PATCH | `/admin/users/:id/block` | admin | not on yourself |
| GET | `/admin/turfs` | admin | every turf, hidden ones too |
| PATCH | `/admin/turfs/:id/active` | admin | hide or show a turf |
| GET | `/admin/bookings` | admin | status filter |
| PATCH | `/admin/bookings/:id/cancel` | admin | |
| GET | `/admin/payments` | admin | status filter, flags payments that need review |

## Booking status flow

```
PENDING -> PAID -> APPROVED -> COMPLETED
   \         \        \
    `---------`--------`--> CANCELLED
```

One map in `src/modules/bookings/booking.transitions.ts` decides who can make each change:

- Player: PENDING to CANCELLED.
- Owner: PAID to APPROVED or CANCELLED, APPROVED to COMPLETED (only after the slot has ended) or CANCELLED.
- Admin: cancel any PENDING, PAID or APPROVED booking.
- System: PENDING to PAID after a verified payment, PENDING to CANCELLED when the 15 minute hold runs out.

Every change is a conditional update on the current status, so two clicks at once cannot both succeed.

## No double booking

The rule is enforced by PostgreSQL, in `prisma/migrations/20261223060100_booking_no_double_index`:

```sql
CREATE UNIQUE INDEX "booking_no_double"
ON "Booking" ("turfId", "date", "startHour")
WHERE "status" <> 'CANCELLED';
```

- Prisma's schema language cannot express a partial (`WHERE`) index, so this migration was written by hand.
- Only one active booking can exist per turf, date and hour. Cancelled rows are ignored, so a cancelled slot can be
  booked again.
- When two requests try the same slot at the same moment, the database accepts one insert and rejects the other
  (Prisma error P2002). The service turns that into `409 This slot is already booked`.
- A test sends two booking requests in parallel and expects exactly one 201 and one 409.

## Payment flow (SSLCommerz sandbox)

1. `POST /payments/init/:bookingId`: the booking must belong to the player, be PENDING and still inside its hold.
   A new Payment row is created for every attempt, with a new `tran_id` and the amount from the database.
2. The player pays on the SSLCommerz page. SSLCommerz then posts to `/payments/success` (browser) and `/payments/ipn`
   (server to server).
3. The booking is marked PAID only after all of these pass:
   - the `verify_sign` hash matches (proves the post came from SSLCommerz),
   - the server calls the SSLCommerz **validation API** with `val_id`, and it says VALID,
   - `tran_id`, `val_id`, currency (BDT) and the exact amount match our database.
4. Payment VALID and booking PAID are saved in one transaction, and only an INITIATED attempt can become VALID, so
   success and IPN arriving together still mark it once.
5. `/fail` and `/cancel` mark only that attempt. The booking stays PENDING, so the player can try again while the
   slot is held.
6. If the validation API times out, nothing is marked failed (money may have been taken); the IPN can still
   confirm it. If money arrives after the booking was cancelled, the payment gets a `reviewNote` and shows as
   "Needs review" on the admin Payments page for a manual refund.

The gateway calls never log `store_passwd`, and the client never sees it.

## Environment variables

Copy `.env.example` to `.env` and fill it in. The app checks every variable at startup and stops with a clear
message if one is missing.

| Variable | What it is |
| --- | --- |
| `NODE_ENV` | `development`, `production` or `test` |
| `PORT` | default 5000 (Render sets it) |
| `DATABASE_URL` | Postgres URL (Neon pooled connection) |
| `DIRECT_URL` | Postgres URL without the pooler, used by migrations |
| `JWT_SECRET` | at least 32 characters |
| `JWT_EXPIRES_IN` | default `7d` |
| `CLIENT_URL` | website URL, where payment results redirect to |
| `SERVER_URL` | this API's public URL, sent to SSLCommerz for callbacks |
| `GOOGLE_CLIENT_ID` | Google OAuth client ID |
| `SSLC_STORE_ID`, `SSLC_STORE_PASS` | SSLCommerz sandbox store |
| `SSLC_IS_LIVE` | `false` for the sandbox |

## Run locally

Needs Node 24 and a PostgreSQL database.

```bash
cd server
npm install
npx prisma migrate deploy   # create the tables and the double-booking index
npx prisma db seed          # test accounts, 10 turfs, bookings in every status
npm run dev                 # http://localhost:5000
```

| Script | What it does |
| --- | --- |
| `npm run dev` | start with auto reload (tsx watch) |
| `npm run build` | generate the Prisma client and compile TypeScript to `dist/` |
| `npm start` | run `dist/index.js` |
| `npm test` | 32 API tests with vitest + supertest |
| `npm run typecheck` | TypeScript check only |

The seed deletes all rows before it inserts, so run it only on an empty or test database.

### Tests

Tests wipe and re-seed the database they point to, so they use their own settings in `.env.test`
(see `.env.test.example`). They refuse to run against a non-local database unless `ALLOW_TEST_DB_RESET=true`.
A local database is enough:

```bash
docker run -d --name khelaghor-test-pg -e POSTGRES_USER=khelaghor -e POSTGRES_PASSWORD=localtest -e POSTGRES_DB=khelaghor -p 127.0.0.1:5440:5432 postgres:17-alpine
```

The SSLCommerz calls are mocked in the tests; the hash check is the real code. GitHub Actions runs the same tests
on every push (`.github/workflows/ci.yml`).

## Deploy (Render)

- Root directory: `server`
- Build command: `npm ci --include=dev && npm run build && npx prisma migrate deploy`
- Start command: `npm start`
- Health check path: `/api/health`

`--include=dev` is needed because TypeScript and the Prisma CLI are dev dependencies.

## Known limits

- No automatic reconciler or refund API yet: a payment stuck in INITIATED, or one flagged "Needs review", is
  checked by hand in the SSLCommerz panel.
- Users have no phone number field yet, so a fixed placeholder phone is sent to SSLCommerz (fine for the sandbox).
- On Render's free plan the server sleeps after 15 minutes without traffic; the first request then takes about
  50 seconds.

## Folder guide

```
src/
  config/env.ts       env variables, checked with zod at startup
  lib/                prisma client, JWT helpers, HttpError, pagination, Dhaka time helpers
  middleware/         verifyToken, verifyRole, optionalToken, validate, errorHandler, notFound
  modules/<name>/     <name>.routes / controller / service / schema for auth, users, turfs, owner,
                      bookings, payments, stats, admin
  app.ts              Express app (no listen, so tests can import it)
  index.ts            starts the server
prisma/               schema, migrations, seed
tests/                API tests
```
