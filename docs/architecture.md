# KhelaGhor architecture (source of truth)

Change this file first when a design decision changes, then change the code.

## Folder structure

### server/
```
server/
  prisma/
    schema.prisma
    migrations/              # includes the raw SQL partial unique index
    seed.ts
  src/
    index.ts                 # reads env, starts app.listen
    app.ts                   # builds the Express app (exported for tests)
    config/env.ts            # zod-validated process.env, fail fast on missing vars
    lib/
      prisma.ts              # single PrismaClient instance
      jwt.ts                 # signToken, verifyJwt, cookie options
      http-error.ts          # class HttpError(status, message, errors?)
      pagination.ts          # parsePage(query) -> { page, limit, skip }
    middleware/
      verifyToken.ts
      verifyRole.ts          # verifyRole(...roles), verifyAdmin
      validate.ts            # validate({ body?, query?, params? })
      errorHandler.ts        # last middleware, maps HttpError / ZodError / Prisma errors
      notFound.ts
    modules/
      auth/      auth.routes.ts auth.controller.ts auth.service.ts auth.schema.ts
      users/     users.routes.ts users.controller.ts users.service.ts users.schema.ts
      turfs/     turfs.routes.ts turfs.controller.ts turfs.service.ts turfs.schema.ts
      bookings/  bookings.routes.ts bookings.controller.ts bookings.service.ts bookings.schema.ts booking.transitions.ts
      payments/  payments.routes.ts payments.controller.ts payments.service.ts sslcommerz.ts
      stats/     stats.routes.ts stats.controller.ts stats.service.ts
    types/express.d.ts       # adds req.user
  tests/                     # vitest + supertest, critical paths only
```

Layer rule: **routes** wire middleware -> **controller** reads req, calls service, sends res ->
**service** has the business logic and Prisma calls. Controllers never call Prisma directly.

### client/
```
client/
  next.config.ts             # rewrites /api/:path* -> ${API_URL}/api/:path*
  src/
    proxy.ts                 # Next 16+ (middleware.ts on Next 15): protects /dashboard, /payment
    app/
      layout.tsx             # providers: QueryProvider, AuthProvider, GoogleOAuthProvider, Toaster
      page.tsx               # home
      turfs/page.tsx         # listing (URL query = filters)
      turfs/[id]/page.tsx    # details + slot picker
      login/page.tsx  register/page.tsx
      payment/success/page.tsx  payment/fail/page.tsx  payment/cancel/page.tsx
      dashboard/
        layout.tsx           # sidebar by role
        page.tsx             # role-based overview + stats
        bookings/page.tsx    # PLAYER
        turfs/page.tsx  turfs/new/page.tsx  turfs/[id]/edit/page.tsx   # OWNER
        requests/page.tsx    # OWNER
        users/page.tsx  all-turfs/page.tsx  all-bookings/page.tsx  payments/page.tsx   # ADMIN
        profile/page.tsx     # every role
      not-found.tsx  error.tsx  loading.tsx
    components/
      ui/                    # shadcn generated, do not hand-edit much
      layout/  turfs/  bookings/  dashboard/  common/ (EmptyState, ErrorState, Pagination)
    lib/
      api.ts                 # apiFetch wrapper (credentials: 'include', JSON, error parsing)
      validators/            # zod schemas shared by forms
      utils.ts
    hooks/                   # useTurfs, useBookings, ... (TanStack Query)
    providers/AuthProvider.tsx QueryProvider.tsx
    types/                   # Role, User, Turf, Booking, Payment
```

## Database (Prisma 6)

```prisma
datasource db {
  provider  = "postgresql"
  url       = env("DATABASE_URL")   // Neon pooled
  directUrl = env("DIRECT_URL")     // Neon direct, used by migrations
}

generator client {
  provider = "prisma-client-js"
}

enum Role { PLAYER OWNER ADMIN }
enum Sport { FOOTBALL CRICKET BADMINTON }
enum BookingStatus { PENDING PAID APPROVED COMPLETED CANCELLED }
enum PaymentStatus { INITIATED VALID FAILED CANCELLED }

model User {
  id           String    @id @default(cuid())
  name         String
  email        String    @unique
  passwordHash String?
  googleId     String?   @unique
  photoUrl     String?
  role         Role      @default(PLAYER)
  isBlocked    Boolean   @default(false)
  turfs        Turf[]
  bookings     Booking[]
  createdAt    DateTime  @default(now())
  updatedAt    DateTime  @updatedAt
}

model Turf {
  id           String    @id @default(cuid())
  owner        User      @relation(fields: [ownerId], references: [id])
  ownerId      String
  name         String
  description  String
  area         String
  address      String
  sport        Sport
  pricePerHour Int
  openHour     Int
  closeHour    Int
  images       String[]
  isActive     Boolean   @default(true)
  bookings     Booking[]
  createdAt    DateTime  @default(now())
  updatedAt    DateTime  @updatedAt
  @@index([area, sport, pricePerHour])
}

model Booking {
  id         String        @id @default(cuid())
  player     User          @relation(fields: [playerId], references: [id])
  playerId   String
  turf       Turf          @relation(fields: [turfId], references: [id])
  turfId     String
  date       DateTime      @db.Date
  startHour  Int
  amount     Int
  status     BookingStatus @default(PENDING)
  holdUntil  DateTime
  payments   Payment[]     // every attempt; a failed card can be retried
  createdAt  DateTime      @default(now())
  updatedAt  DateTime      @updatedAt
  @@index([playerId])
  @@index([turfId, date])
}

model Payment {
  id         String        @id @default(cuid())
  booking    Booking       @relation(fields: [bookingId], references: [id], onDelete: Cascade)
  bookingId  String
  tranId     String        @unique   // new tran_id per attempt
  valId      String?
  sessionKey String?
  bankTranId String?                 // needed for a refund
  amount     Int
  status     PaymentStatus @default(INITIATED)
  reviewNote String?                 // money taken but booking not confirmed (hold expired, high risk)
  raw        Json?
  paidAt     DateTime?
  createdAt  DateTime      @default(now())
  updatedAt  DateTime      @updatedAt
  @@index([bookingId])
}
```

Raw SQL added to a migration (Prisma cannot express partial unique indexes):

```sql
CREATE UNIQUE INDEX "booking_no_double"
ON "Booking" ("turfId", "date", "startHour")
WHERE "status" <> 'CANCELLED';
```

## API

Base path `/api`. JSON everywhere except SSLCommerz callbacks (form-urlencoded).
Error shape: `{ "message": string, "errors"?: { [field]: string[] } }`.
List shape: `{ "data": T[], "meta": { "page", "limit", "total", "totalPages" } }`.

| Method | Route | Middleware | Notes |
| --- | --- | --- | --- |
| POST | /auth/register | validate | role PLAYER or OWNER only |
| POST | /auth/login | validate | 401 bad creds, 403 blocked |
| POST | /auth/google | validate | body `{ credential }` |
| POST | /auth/logout | - | clears cookie |
| GET | /auth/me | verifyToken | current user |
| GET | /turfs | validate(query) | search, sport, area, minPrice, maxPrice, sort, page, limit |
| GET | /turfs/areas | - | distinct areas for the filter dropdown (declare before /turfs/:id) |
| GET | /turfs/:id | - | 404 if inactive and not owner |
| GET | /turfs/:id/slots | validate(query) | `?date=YYYY-MM-DD` -> hours with free/booked |
| POST | /turfs | verifyToken, verifyRole('OWNER'), validate | |
| PATCH | /turfs/:id | verifyToken, verifyRole('OWNER'), validate | ownerId check |
| DELETE | /turfs/:id | verifyToken, verifyRole('OWNER','ADMIN') | owner own; admin any; 409 if active bookings |
| GET | /owner/turfs | verifyToken, verifyRole('OWNER') | |
| POST | /bookings | verifyToken, verifyRole('PLAYER'), validate | PENDING + holdUntil = now + 15 min; 409 on clash |
| GET | /bookings/me | verifyToken, verifyRole('PLAYER') | includes payments (newest first) + turf |
| GET | /bookings/:id | verifyToken | player own / turf owner / admin |
| PATCH | /bookings/:id/cancel | verifyToken, verifyRole('PLAYER') | own, PENDING only |
| DELETE | /bookings/:id | verifyToken, verifyRole('PLAYER') | own, PENDING or CANCELLED only |
| GET | /owner/bookings | verifyToken, verifyRole('OWNER') | filter by status |
| PATCH | /owner/bookings/:id/status | verifyToken, verifyRole('OWNER'), validate | uses allowedTransitions |
| POST | /payments/init/:bookingId | verifyToken, verifyRole('PLAYER') | returns `{ data: { url } }` |
| POST | /payments/success, /fail, /cancel | urlencoded | verify_sign hash, then validation API, 303 redirect to client `?booking=<id>` |
| POST | /payments/ipn | urlencoded | same validation, idempotent |
| GET | /admin/users | verifyToken, verifyAdmin | search, role, page |
| PATCH | /admin/users/:id/role | verifyToken, verifyAdmin, validate | admin cannot demote self |
| PATCH | /admin/users/:id/block | verifyToken, verifyAdmin, validate | `{ isBlocked }`; cannot block self |
| GET | /admin/turfs | verifyToken, verifyAdmin | all turfs incl. inactive, search, page |
| PATCH | /admin/turfs/:id/active | verifyToken, verifyAdmin, validate | `{ isActive }` |
| GET | /admin/bookings | verifyToken, verifyAdmin | filter by status |
| PATCH | /admin/bookings/:id/cancel | verifyToken, verifyAdmin | uses allowedTransitions (ADMIN) |
| GET | /admin/payments | verifyToken, verifyAdmin | |
| PATCH | /users/me | verifyToken, validate | name, photoUrl |
| GET | /stats | verifyToken | shape depends on role |
| GET | /health | - | `{ ok: true }`, used by the client check and Render health check |
| GET | / (root, not /api) | - | health `{ status: "ok", name: "KhelaGhor API" }` |

## Booking status transitions

```ts
export const allowedTransitions = {
  PLAYER: { PENDING: ['CANCELLED'] },
  OWNER:  { PAID: ['APPROVED', 'CANCELLED'], APPROVED: ['COMPLETED', 'CANCELLED'] },
  ADMIN:  { PENDING: ['CANCELLED'], PAID: ['CANCELLED'], APPROVED: ['CANCELLED'] },
  SYSTEM: { PENDING: ['PAID', 'CANCELLED'] }, // payment validation + hold expiry
} as const;
```

- COMPLETED only after the slot's end time has passed.
- Owner CANCELLED on a PAID booking means "rejected"; README says sandbox refunds are manual.
- Expired holds: before creating a booking and before listing slots, run
  `UPDATE Booking SET status='CANCELLED' WHERE status='PENDING' AND holdUntil < now()`.

## Stats per role

`GET /api/stats` returns one generic shape `{ role, cards, series, breakdown }` (see the `stats-dashboard` skill) so one set of components renders every role. What goes in it:

- PLAYER: totalBookings, upcoming, totalSpent (sum of VALID payments)
- OWNER: turfCount, bookingsThisMonth, revenue, last7Days [{ date, count }]
- ADMIN: usersByRole, totalBookings, totalRevenue, bookingsByStatus

## Environment variables

server/.env: `PORT`, `NODE_ENV`, `DATABASE_URL`, `DIRECT_URL`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `CLIENT_URL`, `SERVER_URL`,
`GOOGLE_CLIENT_ID`, `SSLC_STORE_ID`, `SSLC_STORE_PASS`, `SSLC_IS_LIVE`

client/.env.local: `API_URL`, `NEXT_PUBLIC_GOOGLE_CLIENT_ID`, `NEXT_PUBLIC_SITE_URL`
