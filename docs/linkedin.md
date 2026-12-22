# LinkedIn copy

Paste-ready copy for Mohanad's LinkedIn profile, kept in sync with this portfolio. Every claim
here has evidence on the site — do not add skills, metrics or duties that are not backed by the
LOCATE case study, `/lab`, or the resume.

- Replace `YOUR-PORTFOLIO-URL` with the live Vercel URL once it exists (no trailing slash).
- While LOCATE is not deployed, keep the "runs locally / source on request" wording. After it goes
  live, follow [`locate-publish-checklist.md`](locate-publish-checklist.md) phase 5 and update
  this file, `docs/github-profile-README.md`, the resume and the portfolio together.
- Do not list LOCATE as an employer. It is an independent project.

---

## 1. Headline (220 characters max)

> Full-stack engineer focused on frontend · Next.js, React, TypeScript, FastAPI, PostgreSQL · Building LOCATE, a multi-brand fashion marketplace

Shorter alternative:

> Full-stack engineer focused on frontend · Next.js, TypeScript, FastAPI · LOCATE

## 2. About

```text
I'm a full-stack engineer focused on frontend, based in Cairo, Egypt.

Most of my work sits where state, accessibility and real data meet: carts that roll back when the server says no, catalogues that ignore late responses, checkout that cannot oversell, and Arabic interfaces that are not an afterthought.

My flagship project is LOCATE, a multi-brand fashion marketplace I am designing and building independently. It puts three role-based portals (customer storefront, brand dashboard, admin console) in one Next.js 16 app over a FastAPI + PostgreSQL API. The parts I am proudest of are the failure paths: optimistic cart and wishlist updates with snapshot rollback, a debounced catalog hook with a stale-response guard, variant-level inventory with a concurrency-guarded checkout transaction, Clerk RS256 JWT verification with cached JWKS, and SQL analytics with date_trunc time series and window functions.

I also built the Motion & Interaction Lab, eight keyboard-operable interaction demos with one shared control bar (duration, distance, easing, reduced motion, light/dark) that run live on my portfolio. It exists so the interaction decisions inside LOCATE can be tried and inspected rather than described.

I care about software that can be inspected. Every technical claim on my portfolio is meant to lead to a screenshot, a diagram or a line of code — and if I cannot show it, I do not claim it.

Currently open to frontend and full-stack roles and contract work, remote or in Cairo.
Portfolio: YOUR-PORTFOLIO-URL
Email: mohanadelalfy@gmail.com
GitHub: github.com/moalfy7
```

## 3. Featured section

Add these once the portfolio is live, in this order:

1. **Portfolio** — `YOUR-PORTFOLIO-URL` — "Case studies, the live Motion & Interaction Lab, about and resume."
2. **LOCATE case study** — `YOUR-PORTFOLIO-URL/work/locate` — "How I built a multi-brand fashion marketplace frontend-first: optimistic cart, race-safe search, guarded checkout, PostgreSQL analytics. Real screenshots and an 85-second walkthrough."
3. **Motion & Interaction Lab** — `YOUR-PORTFOLIO-URL/lab` — "Eight interaction patterns you can try in the browser, including optimistic rollback, a stale-response guard, a focus-trapped drawer, shared-layout tabs and pausable toasts."
4. **Resume (PDF)** — `YOUR-PORTFOLIO-URL/resume.pdf`

Later, when the LOCATE repositories are public: link the two repositories as additional Featured
items. Until then, do not add placeholder or private links.

## 4. Experience

LinkedIn requires a company for each experience entry. For independent work, either create a
one-person "Independent" entry or put the project under the Experience section of the profile with
the title below and leave the company as self-employed.

### Independent Software Engineer — LOCATE

- **Dates:** September 2026 – Present
- **Location:** Cairo, Egypt · Remote
- **Description:**

```text
Designing and building LOCATE, a multi-vendor fashion marketplace with three role-based portals (customer storefront, brand seller dashboard and admin console) in one Next.js 16 App Router app, backed by a Python FastAPI + PostgreSQL API.

- Built a fully bilingual English/Arabic storefront with RTL layout switching, localized dictionaries, cookie-persisted preferences and reduced-motion-aware, keyboard-accessible interactions.
- Implemented optimistic cart and wishlist updates with snapshot rollback, a debounced catalog hook with TTL caching, request de-duplication and a stale-response guard, skeleton loaders and paginated load-more.
- Implemented end-to-end authentication and authorization with Clerk: RS256 JWT verification against a cached JWKS on the API, role-based access control, server-side admin allowlisting and self-serve brand onboarding.
- Designed a 15-table PostgreSQL schema with SQLAlchemy 2.0 and delivered 63 REST route handlers across 7 routers covering catalog, variants, search, cart, wishlist, checkout, orders, addresses, analytics and moderation.
- Built variant-level inventory and a concurrency-safe checkout transaction that prevents overselling, plus an order state machine with per-item fulfillment, cancellation rules and automatic stock restoration.
- Engineered a hierarchical SKU generation system (category + colour + size codes) with per-brand uniqueness and collision handling, and a Shopify CSV import pipeline with taxonomy-based category and gender inference.
- Developed brand sales analytics with SQL aggregation, date_trunc time series, window functions, period-over-period KPIs and CSV export, visualized with Recharts.
- Hardened the API with per-IP rate limiting, CORS, Pydantic validation, escaped search queries, soft deletes, audit logging and idempotent startup migrations.

Case study (screenshots and walkthrough): YOUR-PORTFOLIO-URL/work/locate
The product runs locally with seeded demo data and is not publicly deployed yet; source access is available on request.
```

- **Skills to attach:** Next.js, React, TypeScript, Tailwind CSS, FastAPI, SQLAlchemy, PostgreSQL, REST APIs, Clerk, i18n

### Front-End Developer Intern — INVIA

- **Dates:** June 2025 – February 2026
- **Description:** Keep the real scope only. The portfolio deliberately says "Front-end development
  as part of a product team" and does not list tools, features or metrics. If you want a longer
  entry, add only work you can describe specifically and defend in an interview, then mirror the
  same wording on the portfolio's About timeline and resume.
- **Skills to attach:** Front-end development, HTML, CSS, JavaScript (only the ones you actually
  used there)

### Do not add

- No "Freelance Web Developer" entry, no invented clients, no agency or self-employed dates that
  overlap with INVIA.
- No open-source maintainer entries, no volunteer sections, no speaking or awards until there is
  something real to link.

## 5. Education

- **Ain Shams University** — Bachelor of Law, 2025
  - No activities, honors or description needed.

## 6. Skills

Add these to the Skills section (order matters — top three show on the profile):

| Priority | Skill |
| --- | --- |
| 1 | Next.js |
| 2 | React |
| 3 | TypeScript |
| 4 | Tailwind CSS |
| 5 | Framer Motion |
| 6 | Python |
| 7 | FastAPI |
| 8 | SQLAlchemy |
| 9 | PostgreSQL |
| 10 | REST APIs |
| 11 | Web Accessibility (ARIA, keyboard navigation, reduced motion) |
| 12 | Internationalization (i18n) and RTL layout |
| 13 | Git |

Do **not** add skill-bar style ratings anywhere. Endorsements are fine; self-rated 5/5 bars are not.

## 7. Post drafts

Three truthful drafts. Post only what is live at the time of posting; attach a real screenshot from
`public/screenshots/` or a clip from `public/demo/locate-walkthrough.mp4` if you want media.

### Draft A — when the portfolio goes live

```text
My portfolio is live: [YOUR-PORTFOLIO-URL]

Two projects, written up as engineering decisions instead of feature lists.

LOCATE is a multi-brand fashion marketplace built frontend-first: a Next.js 16 app with customer, brand and admin portals over a FastAPI + PostgreSQL API. The write-up covers the parts that were hard — optimistic cart quantities that roll back to the last server-accepted value, debounced search that ignores stale replies, Clerk sessions enforced on both sides, and a concurrency-guarded checkout that cannot oversell. It includes real screenshots and an 85-second walkthrough captured from the local build.

Motion & Interaction Lab is the second project and you can try it on the site: eight keyboard-operable labs driven by one control bar, so you can change duration, distance, easing and reduced motion and watch every demo follow.

Every technical claim on the site links to a screenshot, a diagram or a line of code. LOCATE runs locally and is not publicly deployed yet, so there is no demo link to go stale — source is available on request.

Built with Next.js 16, TypeScript, Tailwind CSS v4 and Framer Motion. If you want to run LOCATE yourself, reply or email me and I'll send the demo runbook and seed script.

#Frontend #NextJS #React #TypeScript #FastAPI
```

### Draft B — Motion & Interaction Lab (post once the portfolio is deployed)

```text
I built a small interaction lab inside my portfolio: [YOUR-PORTFOLIO-URL/lab]

Eight labs, one shared control bar (duration, distance, easing, reduced motion, light/dark):

- Optimistic save with snapshot rollback — save "Draft v2", then save "please fail" and watch the UI return to the last accepted value without overwriting what you typed.
- Debounced search with a stale-response guard — type "sh", pause, then finish "shirt". Toggle the guard off and the slow reply for "sh" overwrites the newer results.
- A drawer that traps focus, closes on Escape and returns focus to its trigger.
- Tabs with a single shared-layout indicator, driven by a keyboard model (arrows, Home, End).
- Spring vs tween, released at the same moment.
- Reduced motion honoured in JS, not just CSS.
- A toast queue that freezes each countdown when paused and resumes with the time that was left.

Latency in the first two labs is simulated with timers on purpose, so the failure case happens every time instead of when the network feels like it.

React 19, TypeScript, Framer Motion, Tailwind CSS v4. Build notes, code excerpts and the accessibility contract: [YOUR-PORTFOLIO-URL/work/motion-lab]

#React #TypeScript #Frontend #Accessibility
```

### Draft C — the LOCATE write-up (use before or after launch; no live-demo claim)

```text
I wrote up how LOCATE works: [YOUR-PORTFOLIO-URL/work/locate]

It is a multi-vendor fashion marketplace I am building independently — three portals (customer, brand, admin) in one Next.js app, with a FastAPI + PostgreSQL backend.

The case study goes decision by decision, each with its tradeoff and where to look in the code:

- Optimistic cart updates keep a snapshot and roll back on rejection, so the UI never shows a quantity the server did not accept.
- Catalog search debounces, caches, de-duplicates in-flight requests and drops stale replies.
- Checkout locks variant rows in a defined order so two shoppers cannot oversell the same stock.
- Brand analytics use one aggregate per period, date_trunc bucketing and window functions instead of a query per chart point.
- The English/Arabic switch is a real RTL layout, not a mirrored screenshot.

It runs locally with seeded data and is not publicly deployed yet, so the post links to real screenshots and an 85-second walkthrough rather than a demo button. Source access on request.

#FullStack #NextJS #FastAPI #PostgreSQL #ECommerce
```

## 8. Connection-request notes

LinkedIn caps connection notes at 300 characters. Keep them specific and free of invented praise.

- **Recruiter / hiring manager:** `Hi [Name] — I'm a full-stack engineer focused on frontend in Cairo (Next.js, React, TypeScript, FastAPI, PostgreSQL). I'm open to frontend and full-stack roles. Portfolio: YOUR-PORTFOLIO-URL. Would be glad to connect.`
- **Engineer whose work you reference:** `Hi [Name] — I came across your work on [specific thing] while writing up [specific decision] for my LOCATE case study. I'd like to follow your posts.`
- **Follow-up after they accept:** `Thanks for connecting, [Name]. If it's useful, the best single link is [YOUR-PORTFOLIO-URL/work/locate] — happy to hear where you'd have made a different tradeoff.`

Do not send "I'd love to pick your brain" or "I'm passionate about technology" notes. Do not claim
to have read something you have not.

## 9. Profile checklist

- [ ] Headline, About, Experience, Education and Skills updated from this file.
- [ ] All `YOUR-PORTFOLIO-URL` placeholders replaced (search the profile for `YOUR-`).
- [ ] Featured items added in the order above; no dead links.
- [ ] Experience dates match the resume (`Sep 2026 – Present`, `Jun 2025 – Feb 2026`, Law `2025`).
- [ ] Custom profile URL claimed (currently `/in/mohanad-alfy-949157325/`).
- [ ] Resume PDF upload attached under "Resources" if used.
- [ ] After LOCATE is deployed: revisit section 4 and the drafts, replace "runs locally / not
      publicly deployed" with the live link and demo accounts, and update the portfolio first so
      the two never disagree.
