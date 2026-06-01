# Paw & Stride

San Diego's premium dog walking service — demand smoke-test landing page with view and email signup tracking.

## What this is
- Landing page at `/` — counts every page view, has email waitlist signup form
- Admin stats at `/admin/stats` — shows total views, signups, conversion rate, recent signups
- No auth on admin for smoke-test phase (obscurity only)

## How to run
```bash
cp .env.example .env   # fill in DATABASE_URL
npm install
# Run migration first:
psql $DATABASE_URL < migrations/1700000000_init.sql
npm start              # starts on PORT (default 3000)
npm test               # runs node --test
```

## Architecture
- `server.js` — mounts routers, static files, listens. ≤300 lines. No business logic here.
- `routes/landing.js` — GET `/` (landing page + view tracking), POST `/signup` (email capture)
- `routes/admin.js` — GET `/admin/stats` (demand dashboard)
- `db/index.js` — ONLY file that calls `new Pool()`. Exports `query(text, params)`.
- `db/tracking.js` — all SQL for page_views and email_signups tables
- `migrations/` — all DDL here, never in runtime files
- `public/styles.css` — shared CSS design tokens

## Conventions
- All routes use `express.Router()` in `routes/<name>.js`
- Only `db/index.js` constructs `new Pool()`
- All DDL in `migrations/<unix-timestamp>_<name>.sql`
- PRG pattern for form submissions — POST then redirect to GET with `?msg=`
- Best-effort view tracking — page still loads if DB is down

## Env vars
See `.env.example`. Required: `DATABASE_URL`. Optional: `PORT` (default 3000).
