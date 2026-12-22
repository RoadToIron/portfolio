# LOCATE demo runbook

How to run LOCATE locally with realistic demo data — the same setup the screenshots and the
walkthrough video on this portfolio were captured from. This runbook lives in the portfolio repo;
the LOCATE source lives in two separate repositories (`front-end` and `back-end`) that this
portfolio does not import or modify.

> **Never commit `.env` or `.env.local`.** Both LOCATE repos keep them gitignored. The values below
> are placeholders — copy them from the `.env.example` files and your own Clerk / PostgreSQL setup.

## 1. What runs where

| Piece | Default URL | Notes |
| --- | --- | --- |
| Storefront (Next.js 16) | `http://localhost:3000` | Customer, brand and admin portals in one app. Rewrites `/api/*` → `BACKEND_URL` (default `http://localhost:8000`). |
| API (FastAPI + Uvicorn) | `http://localhost:8000` | 7 routers, 63 route handlers. Interactive docs at `/docs`. |
| PostgreSQL | `localhost:5432` | 15 tables; idempotent startup migrations run in the FastAPI `lifespan`. |
| Clerk | — | Issues session JWTs. The frontend uses the publishable/secret key pair; the API verifies RS256 JWTs against JWKS from `CLERK_DOMAIN`. |

Because the browser calls same-origin `/api/*`, CORS only matters when you hit the API directly.

## 2. Prerequisites

- Node.js 20+ and npm
- Python 3.11+ with `venv`
- PostgreSQL 14+ running on `localhost:5432`
- A Clerk application (a **test instance** is recommended locally)
- Network access for the seed script (it fetches product photos from the Pexels image CDN)

## 3. Configure and start the API

From the backend checkout:

1. Create `.env` from `.env.example` and fill in:

   | Variable | Example | Purpose |
   | --- | --- | --- |
   | `POSTGRES_USER` / `POSTGRES_PASSWORD` | `postgres` / `change-me` | Database credentials |
   | `POSTGRES_HOST` / `POSTGRES_PORT` | `localhost` / `5432` | Database location |
   | `POSTGRES_DB` | `mydb` | Database name |
   | `CLERK_DOMAIN` | `https://your-app.clerk.accounts.dev` | JWKS source for JWT verification |
   | `CORS_ORIGINS` | `http://localhost:3000` | Direct API access from the storefront origin |
   | `ADMIN_EMAILS` | `you@example.com` | **The only source of admin privilege.** Comma-separated. Restart the API after editing. |
   | `RATE_LIMIT_PER_MINUTE` | `300` | Per-IP fixed-window limit; exceeds return `429` + `Retry-After` |
   | `SHIPPING_FEE` | `60` | Flat cash-on-delivery fee in EGP |

2. Create the database (for example `CREATE DATABASE mydb;` in `psql`).

3. Install and run:

   ```bash
   python -m venv venv
   # Windows: venv\Scripts\activate     macOS/Linux: source venv/bin/activate
   pip install -r requirements.txt
   uvicorn src.app.main:app --reload --port 8000
   ```

   On startup the `lifespan` hook runs idempotent schema upgrades, index creation, FK repair and
   SKU backfills. Watch the Uvicorn console: auth rejection reasons are logged there on purpose.

4. Confirm the API is up at `http://localhost:8000/docs`.

## 4. Configure and start the storefront

From the frontend checkout:

1. Create `.env.local` (it is gitignored; there is no tracked example in that repo — the keys are
   the standard Clerk ones):

   ```dotenv
   NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
   CLERK_SECRET_KEY=sk_test_...
   NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
   NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
   NEXT_PUBLIC_CLERK_SIGN_IN_FALLBACK_REDIRECT_URL=/
   NEXT_PUBLIC_CLERK_SIGN_UP_FALLBACK_REDIRECT_URL=/
   # Optional — defaults to http://localhost:8000
   BACKEND_URL=http://localhost:8000
   ```

2. Install and run:

   ```bash
   npm install
   npm run dev
   ```

3. Open `http://localhost:3000`. The Next.js app proxies `/api/*` to FastAPI via
   `next.config.ts` rewrites.

## 5. Create the demo accounts and brands (one time)

Clerk users are **not** created by SQL or by the seed script. The seed script only fills in data
for users the API already knows about, so the accounts have to exist in Clerk and have signed in
once (which syncs `/me` and self-registers brand profiles from Clerk metadata).

Create these users in Clerk (or sign up through the UI). On a Clerk **test instance**,
`+clerk_test@example.com` addresses are treated as test users:

| Role | Email |
| --- | --- |
| Customer | `shopper.demo+clerk_test@example.com` |
| Admin | `admin.demo+clerk_test@example.com` — must also be listed in `ADMIN_EMAILS` |
| Brand · Atlas Studio | `atlas.demo+clerk_test@example.com` |
| Brand · Nile Supply | `nile.demo+clerk_test@example.com` |
| Brand · Sahara Threads | `sahara.demo+clerk_test@example.com` |
| Brand · Cairo Athletic | `cairo.demo+clerk_test@example.com` |
| Brand · Loom & Co. (left **pending** for admin moderation) | `loom.demo+clerk_test@example.com` |

Then, with the API running:

1. Sign in once as each account and open the relevant portal so the API creates the `User` and
   `Brand` rows — the admin console for the admin, the brand dashboard for each brand, and the
   storefront for the customer. If a brand profile is not created automatically, complete brand
   onboarding in the UI.
2. Make sure the admin email is in `ADMIN_EMAILS` and restart Uvicorn if you changed it.
3. During the local build the demo accounts shared a throwaway password. **Treat any local
   password, the test emails and the Clerk test keys as disposable** — do not reuse them for a
   public demo, and rotate keys before publishing anything (see
   [`../locate-publish-checklist.md`](../locate-publish-checklist.md)).

## 6. Seed the demo data

The seed script in this folder (`seed_locate_data.py`) populates the database for the demo users
above. It imports the backend's SQLAlchemy models from the backend checkout so it stays in sync
with the schema — it does not modify any backend source file.

```bash
# from the portfolio repo root, using the backend's virtualenv Python
LOCATE_BACKEND_DIR=/path/to/back-end \
LOCATE_SEED_CACHE=/tmp/locate-seed \
python docs/locate/seed_locate_data.py
```

On Windows PowerShell:

```powershell
$env:LOCATE_BACKEND_DIR = "C:\PROJECT\back-end"
python docs\locate\seed_locate_data.py
```

What it does on every run (idempotent for the seeded brands and demo customer):

- Removes and recreates the seed brands' products, variants and images, the customer's orders,
  wishlist, cart, addresses and the demo brands' category requests.
- Sets up five brands — Atlas Studio, Nile Supply, Sahara Threads and Cairo Athletic as
  **approved**, Loom & Co. as **pending** — with profiles, logos and banners.
- Creates the product catalogue with variants, categories, colour/size options and base64 image
  data (fetched from the Pexels CDN on first run and cached in `LOCATE_SEED_CACHE`).
- Places orders for the customer across statuses and seeds wishlist entries, a cart, saved
  addresses, category requests and admin activity log entries.

At the end it prints a `counts:` summary. The build captured for this portfolio came out at
**4 approved brands, 24 products, 179 variants and 20 orders** — use the printed counts as the
source of truth after any re-seed.

## 7. What each demo role sees

| Role | Entry | What to look at |
| --- | --- | --- |
| Customer | `/` | Home page, catalog search/filters/sort/load-more, product variants and galleries, cart drawer, wishlist, checkout with saved addresses and governorate/phone validation, order history and cancellation, account settings. Switch **EN ↔ AR** in the header to flip the layout to RTL. |
| Brand | `/dashboard` | KPI overview, product CRUD with variants/images/categories, Shopify CSV import, analytics (revenue, orders, units, AOV, period comparison, day/week/month charts, best sellers, most-wishlisted, CSV export), order item fulfilment, brand profile, category requests. |
| Admin | `/admin` | Stats, brand moderation (approve/reject/suspend/restore/delete/feature), user management, product/variant moderation, category CRUD and request approval, order management, activity logs with filters. |

The customer row in the seeded cart may include one extra item from the recording session — that
is expected leftover state from the capture, not a seeding error.

## 8. Reset, re-seed and troubleshoot

- **Re-seed:** run the seed script again. The demo customer's orders, cart, wishlist, addresses and
  the seeded brands' catalogue are recreated; other brands and users are left alone.
- **Full reset:** drop and recreate the database, restart the API (startup migrations rebuild the
  schema), sign in once with each demo user to recreate profiles, then re-run the seed script.
- **`/admin` silently redirects to `/`:** almost always the API is not running, the signed-in
  email is not in `ADMIN_EMAILS`, or Uvicorn has not been restarted since `ADMIN_EMAILS` changed.
  The admin sidebar shell uses Clerk metadata, but the server decides admin access from
  `ADMIN_EMAILS` alone — check the Uvicorn log for the logged auth-rejection reason.
- **`401` / “Could not validate credentials”:** the frontend and API are pointed at different Clerk
  instances (`NEXT_PUBLIC_CLERK_*` vs `CLERK_DOMAIN`). They must match.
- **Seed fails with “demo accounts must exist before seeding” or “brand … not found”:** step 5 is
  incomplete — the users have not signed in once, or a brand profile was not created.
- **Seed cannot fetch photos:** it downloads product photos from `images.pexels.com`. Check network
  access or pre-populate the cache directory.
- **CORS errors:** only occur when calling `http://localhost:8000` directly. Add the exact origin
  to `CORS_ORIGINS`. Through `http://localhost:3000/api/*` the browser never talks to FastAPI
  cross-origin.
- **Port already in use:** stop the other process or run the API with `--port 8001` and set
  `BACKEND_URL=http://localhost:8001` in the frontend env before starting Next.js.

## 9. Capturing screenshots and the walkthrough

The media in `public/screenshots/` and `public/demo/` was captured against this local setup at a
1440×900 desktop viewport and a 390×844 mobile viewport, in a clean Chrome profile through
Playwright, with dev tools closed and the seeded data above. The walkthrough
(`public/demo/locate-walkthrough.mp4`, 84.8 s) was recorded in one pass and only trimmed between
scenes. When re-capturing:

- capture after a fresh seed so counts, charts and order lists match the case study;
- keep English (LTR) and Arabic (RTL) shots at the same viewport sizes;
- never capture `.env` files, Clerk dashboard screens, keys or personal data;
- re-encode stills to WebP in `public/screenshots/` and keep the filenames referenced in
  `content/work/locate.mdx`.
