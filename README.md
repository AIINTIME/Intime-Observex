# Intime Observex landing page

Single-page landing site for Intime Observex, by INTIME IT Services. Goal: earn a discovery call request.

The product is not yet live. The page frames it as a pilot programme and marks unconfirmed facts with `[TO CONFIRM]` and unavailable items with `Roadmap`.

## Stack

Next.js (App Router), TypeScript strict, Tailwind CSS 4, Route Handlers, PostgreSQL with Prisma 7, Zod 4, Vitest, Playwright with axe.

## Requirements

- Node.js 24 or later
- Docker, for local PostgreSQL (or any PostgreSQL 15 or later)

## Install

```bash
npm install
```

`postinstall` runs `prisma generate`. Prisma 7 reads `DATABASE_URL` from the environment, so create `.env` first if generation fails.

## Environment

```bash
cp .env.example .env
```

Edit `.env`. Set `IP_HASH_SALT` to a long random value:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

The environment is validated with Zod when the server starts. Invalid values stop the server with a clear message. No secret is exposed to the client bundle. The only `NEXT_PUBLIC_` value is the public site URL.

## Database

```bash
docker compose up -d db        # start PostgreSQL
npm run db:migrate             # apply migrations (prisma migrate deploy)
```

While changing the schema use `npm run db:migrate:dev`.

## Develop

```bash
npm run dev
```

Open http://localhost:3000.

## Checks

```bash
npm run typecheck    # tsc --noEmit
npm run lint         # eslint
npm test             # Vitest unit tests
npm run test:e2e     # builds, then runs Playwright e2e and axe tests
```

Before the first e2e run, install the browser once:

```bash
npx playwright install chromium
```

The e2e suite starts `next start` on port 3100 and needs the database from `.env` to be up and migrated. It covers: valid and invalid form, honeypot, rate limit, loading, success and failure states, mobile menu, security headers, SEO tags and WCAG 2.2 AA axe checks on desktop (1440 px) and mobile (360 px).

## Build and run

```bash
npm run build
npm start
```

### Docker

```bash
docker build -t intime-observex .
docker run --rm -p 3000:3000 --env-file .env intime-observex
```

Apply migrations with `npm run db:migrate` from a machine that can reach the database. The runtime image has no Prisma CLI.

## Login, sign up and route locking

The hero has a Log in button (top right) that opens a glass pop-up with Log in and Sign up. Accounts live in the `User` table and sign-ins in `Session` (migration `20261217090000_auth`). Run `npm run db:migrate` before first use.

- Passwords are stored only as salted scrypt hashes. Five wrong passwords lock an account for 15 minutes; logins and sign ups are also rate limited per IP.
- The browser holds one random token in an HttpOnly, SameSite=Strict session cookie (`__Host-` prefixed and Secure in production). The database keeps only its SHA-256.
- `/dashboard` is checked twice: `proxy.ts` rejects requests with no cookie, and the page itself (`requireUser()`) looks the session up in the database on every request. It is sent `no-store`.
- A session ends on logout, after 8 hours, after 3 minutes without a heartbeat, or when its tab closes. The tab sends a leave signal as it unloads; the session dies 20 seconds later unless the next page load (a reload) claims it back. A session cookie used from a tab that did not sign in is also ended.
- Logging out from the home page or the dashboard clears the cookie, deletes the session row and signs out every open tab. Back or Forward cannot reopen the dashboard: it is not cached, and a page restored from the back/forward cache re-checks the session first.

## Project layout

| Folder | Content |
| --- | --- |
| `app/` | Routes, layout, metadata, sitemap, robots, API Route Handlers |
| `components/` | `site/` sections, `auth/` login pop-up and session guard, `dashboard/`, `form/` discovery form, `ui/` small parts |
| `lib/` | `content.ts` (all copy), the shared Zod schema, site URL |
| `server/` | Env validation, handler logic, auth (handlers, sessions, password hashing), rate limiter, notifier, IP hashing, database client |
| `prisma/` | Schema and migrations |
| `tests/` | `unit/` (Vitest) and `e2e/` (Playwright, axe) |

## Editing copy

All page copy lives in [lib/content.ts](lib/content.ts). There is no runtime i18n. Keep to the style rules: short sentences, en-IN spelling, no em dash, asterisk or hashtag. A unit test enforces the character rules and the required labels.

## API

- `POST /api/discovery-requests`: checks same origin, body size (16 KB) and content type, rate limits per salted IP hash, drops honeypot hits silently, validates with the same Zod schema as the form, stores the request, calls the notifier and returns `201 { referenceId }`.
- `GET /api/health`: returns app and database status. `200` when both are fine, `503` when the database is down.

Rate limiting uses an in-memory adapter. Replace it by implementing `RateLimiter` in [server/rate-limit.ts](server/rate-limit.ts), for example with Redis. The memory adapter is per process.

Client IP comes from `x-forwarded-for`. Run the app behind a proxy that sets it. Without one, all clients share one bucket.

## Notifier

The default notifier logs the reference ID, country, use cases, site type and camera range to the console. It sends nothing and logs no personal details.

An SMTP notifier exists but is off. Real email is sent only when both `NOTIFIER=smtp` and `SMTP_ENABLED=true` are set, with `SMTP_HOST`, `SMTP_FROM` and `SMTP_TO`. Do not enable it without approval.

## Security

Headers set in `next.config.ts`: Content-Security-Policy, Strict-Transport-Security, X-Content-Type-Options, Referrer-Policy, Permissions-Policy, X-Frame-Options. The CSP allows inline scripts, because Next.js inlines its bootstrap scripts and a nonce would force per-request rendering. No third-party scripts, fonts or trackers load. Fonts are self-hosted by `next/font`. The page includes no analytics.

## Status

Not deployed. Privacy notice and Terms are placeholders marked `[TO CONFIRM by legal]`.
