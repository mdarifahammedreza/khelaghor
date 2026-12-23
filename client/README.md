# KhelaGhor (client)

KhelaGhor: turf booking app with Player, Turf Owner and Admin roles.

This folder is the Next.js frontend. The Express API is in [`../server`](../server).

## Live links

| | URL |
| --- | --- |
| Website | `<add after deploy>` |
| API | `<add after deploy>` |
| Source code | https://github.com/mdarifahammedreza/khelaghor |

## Test logins

| Role | Email | Password |
| --- | --- | --- |
| Admin | admin@khelaghor.dev | Admin@123 |
| Turf owner | owner@khelaghor.dev | Owner@123 |
| Player | player@khelaghor.dev | Player@123 |

SSLCommerz sandbox card: `4111111111111111`, any future expiry, CVV `111`, OTP `111111`.

## The problem

In Dhaka most turfs are booked through phone calls and Facebook messages. Players cannot see which
hours are free, owners keep the schedule in a notebook, and two teams sometimes turn up for the same slot.
KhelaGhor shows the free 1-hour slots, takes the payment online and makes double booking impossible.

## Roles

| Role | What they can do |
| --- | --- |
| Player | Search turfs, book a 1-hour slot, pay with SSLCommerz, see booking history with payment status, cancel or delete an unpaid booking |
| Turf owner | Add, edit, hide and delete their own turfs, see bookings on their turfs, approve, complete or cancel them, see revenue stats |
| Admin | See every user, change roles, block or unblock users, hide or delete any turf, cancel any booking, see every payment |

New accounts can sign up as Player or Turf owner. Only an admin can make someone an admin.

## Features

**Auth**
- Email and password sign up and login, plus Google login.
- Private pages (`/dashboard/*`, `/payment/*`) send you to `/login?redirect=...` and back again after login.
- Each role gets its own dashboard menu and data.

**Turfs**
- `/turfs` listing with search, sport, area and price filters, 4 sort options and pagination. All of it runs on the
  server, and the filters live in the URL, so a filtered page can be shared or reloaded.
- Turf details with a photo gallery and a slot picker for the next 30 days. Past and booked slots are disabled.

**Booking and payment**
- "Book & pay" creates a pending booking that holds the slot for 15 minutes, then opens the SSLCommerz sandbox page.
- The result pages read the booking status from the server; the URL alone never says "paid".
- A failed or cancelled payment can be retried while the slot is still held.
- Status flow: Pending, Paid, Approved, Completed, Cancelled. Each role only sees the buttons it is allowed to use.

**Dashboards**
- Overview with number cards and two charts (last 7 days and a status or role breakdown) from real database data.
- Owner: my turfs, booking requests. Player: my bookings. Admin: users, all turfs, all bookings, payments.
- Profile page to change name and photo.

**UI**
- Responsive from 375px phones to desktop. Every list has loading, empty and error states.

## Tech stack

- Next.js 16 (App Router) with TypeScript
- Tailwind CSS 4 and shadcn/ui components
- TanStack Query for server data, react-hook-form + zod for forms
- `@react-oauth/google` for Google login, recharts for charts, sonner for toasts

Server: Express 5, Prisma 6, PostgreSQL (Neon), JWT, SSLCommerz. See [`../server/README.md`](../server/README.md).

## Where the login token is stored, and why

- After login the server sets a JWT in an **httpOnly cookie** named `token`. JavaScript in the page cannot read it,
  so an XSS bug cannot steal the token. It is never put in `localStorage`.
- The cookie is `SameSite=Lax` and `Secure` in production, so other sites cannot send it with their form posts.
- The browser never calls the API domain directly. It calls `/api/...` on the website, and Next.js forwards it
  (see `rewrites` in `next.config.ts`). For the browser the cookie belongs to the website itself.
- `src/proxy.ts` only checks that the cookie exists, to redirect to the login page quickly.
  The real check (valid token, role, blocked user, owner of the data) always happens on the server.

## Design decisions

**1. The API goes through a Next.js rewrite.**
The client and the API are on different domains (Vercel and Render). If the browser called Render directly, the
cookie would be a third-party cookie, which many browsers block, and production would need CORS with credentials.
With the rewrite, every request is same-origin: the cookie is first-party, CORS is not needed in production, and
the API URL never appears in the browser code.

**2. Double booking is stopped by the database, not by a check in code.**
"Check if the slot is free, then insert" fails when two players click at the same moment: both checks pass.
The server has a partial unique index on (turf, date, hour) for every booking that is not cancelled, so the
database accepts only one of the two inserts. The other player gets a 409 and the slot list refreshes.

## Run locally

Needs Node 24 and the server running on port 5000 (see the server README).

```bash
cd client
cp .env.example .env.local   # then fill in the values
npm install
npm run dev                  # http://localhost:3000
```

| Variable | What it is |
| --- | --- |
| `API_URL` | Express server URL, used by the rewrite. Default `http://localhost:5000` |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | Google OAuth client ID. If empty, the Google button is hidden |

Other scripts: `npm run lint`, `npm run build`, `npm start`.

## Folder guide

```
src/
  app/            pages (App Router): home, turfs, login, register, dashboard/*, payment/*
  components/     UI grouped by feature: turfs, bookings, dashboard, payments, layout, common, ui (shadcn)
  hooks/          TanStack Query hooks: useTurfs, useBookings, useAdmin, useStats, usePayments
  lib/            api fetch helper, formatters, zod validators
  providers/      AuthProvider (current user) and QueryProvider
  proxy.ts        redirects logged-out visitors away from private pages
```
