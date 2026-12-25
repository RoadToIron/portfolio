# Mohanad Alfy — Portfolio

Source for my personal engineering portfolio: a Next.js 16 App Router site with two case studies, an
interactive lab, a printable resume and a small set of launch documents.

**Positioning:** full-stack engineer focused on frontend — fast, accessible commerce interfaces, and
the APIs and databases behind them.

- **Flagship project:** LOCATE, a multi-brand fashion marketplace with customer, brand and admin
  portals. The product runs locally; it is not publicly deployed yet, so its case study is backed
  by real screenshots, an 85-second walkthrough and source access on request rather than a dead
  demo link.
- **Second project:** Motion & Interaction Lab — eight keyboard-operable interaction labs that run
  live at [`/lab`](app/lab/page.tsx) on this site.

The live URL is set after the first Vercel deployment — see [`docs/launch-checklist.md`](docs/launch-checklist.md).

## Stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 16.5 (App Router, `cacheComponents`, partial prefetching, Turbopack) |
| Language | TypeScript 5, `strict: true` |
| UI | React 19.3, Tailwind CSS v4 (`@theme` tokens, no component library) |
| Content | MDX via `@next/mdx` (`remark-gfm`, `rehype-slug`) for the LOCATE case study; typed TSX for everything else |
| Motion | Framer Motion 15 in the lab only; the header menu and screenshot tabs use CSS keyframes, and scroll reveals use one IntersectionObserver (transform only) |
| Fonts | Geist Sans and Geist Mono via `next/font` |
| Images / OG | `next/image`, `next/og` (`app/opengraph-image.tsx`) |
| Analytics | `@vercel/analytics`, mounted only when `VERCEL === "1"` so local builds make no `/_vercel/insights` requests |
| Icons | `lucide-react` + two inline brand marks |
| Verification | `tsc --noEmit`, ESLint, `next build`, Playwright scripts for captures and interaction checks |

## Routes

| Route | What it is |
| --- | --- |
| `/` | Dark navy + teal homepage: sticky sidebar (name, role, scroll-spy section nav, socials) and a single column with About, Experience, Work and Contact; links out to both case studies, `/lab`, `/about` and `/resume` |
| `/work/locate` | Dark navy flagship case study (MDX): status, context, 85 s chaptered walkthrough, screenshot tabs, nine engineering cards (`Problem → Decision → Tradeoff → Evidence`), schema map, quality, tradeoffs, results |
| `/work/motion-lab` | Dark build notes for the lab: lab index, seven engineering cards, accessibility contract, build notes, tradeoffs, verification table |
| `/lab` | The live Motion & Interaction Lab (client component), dark navy by default with a lab-local light/dark palette switch |
| `/about` | Light page: short bio, focus areas, working habits, timeline, contact |
| `/resume` | Light page: one-page resume rendered from TSX with a print stylesheet |
| `/resume.pdf` | Static PDF generated from `/resume` |
| `/opengraph-image` | Dynamic 1200×630 OG image |
| `/sitemap.xml`, `/robots.txt` | Generated metadata routes |

## Getting started

Requirements: Node.js 20+ and npm.

```bash
npm install
cp .env.example .env.local   # optional for local development
npm run dev                  # http://localhost:3000
# or run on the port the docs assume:
npm run dev -- -p 3100       # http://localhost:3100
```

Environment variables (see `.env.example`):

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Production origin used for `metadataBase`, canonical URLs, Open Graph URLs, JSON-LD, sitemap and robots. Falls back to `http://localhost:3100` so local builds stay valid. |

Scripts:

| Script | Does |
| --- | --- |
| `npm run dev` | Next.js dev server |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run lint` | ESLint (flat config, Next core-web-vitals + TypeScript) |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run resume:pdf` | Regenerates `public/resume.pdf` from the running `/resume` page and fails if it is not exactly one A4 page |

## Project structure

```
app/
  layout.tsx              Fonts, metadata, JSON-LD, header/footer, analytics
  page.tsx                Homepage
  globals.css             Tailwind v4 tokens, typography, components, print styles
  opengraph-image.tsx     next/og image
  sitemap.ts, robots.ts, not-found.tsx
  work/locate/page.tsx    Case-study shell + TOC; renders content/work/locate.mdx
  work/motion-lab/page.tsx  Lab build notes
  lab/page.tsx            Live lab route
  about/page.tsx          About
  resume/page.tsx         Resume (print-ready sheet)
components/
  site-header.tsx, site-footer.tsx  Dark navy + teal chrome for inner routes
  shell-gate.tsx          Hides the shared header/footer on / (homepage has its own)
  home/spotlight.tsx      Cursor-following teal glow (fine pointers only, reduced-motion aware)
  home/section-nav.tsx    Scroll-spy sidebar nav (About / Experience / Work / Contact)
  reveal.tsx, section-heading.tsx
  engineering-card.tsx, callout.tsx, figure.tsx, code-block.tsx, copy-button.tsx
  copy-delegate.tsx       One client listener for every code copy button (mounted in layout)
  browser-frame.tsx, screenshot-tabs.tsx, walkthrough-video.tsx
  architecture-diagram.tsx, schema-map.tsx, print-button.tsx, brand-icons.tsx
  lab/motion-lab.tsx      All eight labs + the shared control bar ("use client")
content/
  work/locate.mdx         Flagship case study
lib/site.ts               Name, contact links, nav, canonical URL
mdx-components.tsx        MDX → component mapping
scripts/generate-resume-pdf.mjs
public/
  screenshots/            Real captures (LOCATE 16 files, lab 6 files)
  demo/                   LOCATE walkthrough MP4 + poster
  resume.pdf              Generated from /resume
docs/                     Launch, GitHub, LinkedIn and runbook documents (see below)
```

## Editing content

- **Facts and links:** `lib/site.ts` (email, phone, GitHub, LinkedIn, canonical URL, nav).
- **Homepage:** `app/page.tsx` — arrays at the top of the file hold the toolkit pills, experience entries and project cards. Section ids (`about`, `experience`, `work`, `contact`) and their numbers are mirrored in `components/home/section-nav.tsx`; keep them in sync. The layout borrows the two-column sticky sidebar of Brittany Chiang's v5 portfolio with v4-style numbered monospace accents. `/lab` and both case studies use the dark navy/teal treatment; `/about` and `/resume` keep the light editorial layout while sharing the dark header and footer.
- **LOCATE case study:** `content/work/locate.mdx`. Anchors such as `#cart`, `#search` and `#results` are referenced from the homepage, so keep ids stable when editing. Screenshot tabs reference files in `public/screenshots/`.
- **Resume:** `app/resume/page.tsx`, then run `npm run resume:pdf` against a running server to refresh `public/resume.pdf`. The script checks one-page fit; if it complains, trim a bullet rather than shrinking the type.
- **Motion Lab:** `components/lab/motion-lab.tsx` holds the shared `Settings` and all eight labs; `app/work/motion-lab/page.tsx` documents decisions and quotes code from it. If you change a lab, update the matching excerpt and verification table.
- **SEO / OG:** `app/layout.tsx` metadata, `app/opengraph-image.tsx`, `app/sitemap.ts`, `app/robots.ts`, `app/icon.svg`.

## Media provenance

Everything in `public/` is real output, not mockups:

- `public/screenshots/locate-*.webp` — captured from the locally seeded LOCATE build (1440×900 desktop, 780×1688 mobile; one tall analytics capture). Product photos inside those captures are the seeded demo images the local database stores.
- `public/demo/locate-walkthrough.mp4` — 84.8 s, 1280×720 walkthrough recorded in one browser pass against the local build, trimmed between scenes. Poster: `locate-walkthrough-poster.webp`.
- `public/screenshots/lab-*.webp` — captured from `/lab` on this site at 1440×900 (dark default workspace and light lab palette, plus two cards at 508 px wide and one 390×844 mobile capture).
- `public/resume.pdf` — printed from `/resume` with Playwright.

If you re-capture media, keep the filenames or update the references in the content files.

## Resume PDF

`public/resume.pdf` is committed so production builds serve it statically. To regenerate it after
editing `app/resume/page.tsx`:

```bash
npm run dev -- -p 3100        # in one terminal
npm run resume:pdf            # in another
```

The script opens `/resume` in print media at A4 content size, verifies the sheet fits on one page
and verifies `.no-print` chrome is hidden, then writes the PDF and checks its page count. Set
`BASE_URL` to test against another origin and `CHROME_PATH` to force a specific browser binary.

## Accessibility notes

- Skip link, semantic landmarks, one `h1` per page, labelled navigation and named sections.
- Keyboard-operable header menu (Escape closes, focus returns, body scroll locked) and lab controls.
- Homepage sidebar nav is an in-page anchor list with `aria-current="location"` on the active section;
  its cursor spotlight only runs for fine pointers and never under `prefers-reduced-motion`, and section
  labels are decorative text alongside plain `<a href="#id">` links.
- Teal focus rings are scoped to dark surfaces (`[data-dark-surface]`): the dark header/footer, homepage, `/lab` and both case studies. The light `/about` and `/resume` pages keep the cobalt ring.
- The lab documents its own contract on `/work/motion-lab#a11y`: focus trap, Escape, roving tab
  index, live regions, switches, target sizes, and reduced-motion handling.
- `prefers-reduced-motion` is honoured in CSS and in the lab's JS transitions; the site reveal
  wrapper is visible without JavaScript, moves only `transform` (text never fades below its
  contrast ratio) and fails open if an observer never fires.
- Code blocks are server components. Copy buttons are plain server-rendered buttons handled by one
  delegated client listener (`components/copy-delegate.tsx`) mounted once in the layout, with a
  single polite live region announcing the result.
- Print stylesheet hides site chrome and renders the resume sheet on white.

Measured Lighthouse results (local production build, three runs per route, medians) are recorded in
[`docs/launch-checklist.md`](docs/launch-checklist.md). Only measured numbers are reported and they
should be re-measured on the deployed URL; no scores are claimed for LOCATE until it is deployed.

## Deploying

The site targets Vercel and uses zero server-side data sources. The short version:

1. Push this repository to GitHub.
2. Import it in Vercel (framework: Next.js — defaults are fine).
3. Set `NEXT_PUBLIC_SITE_URL=https://<your-domain>` in the project's environment variables and
   redeploy so canonical URLs, Open Graph URLs, JSON-LD and the sitemap point at production.
4. Follow [`docs/launch-checklist.md`](docs/launch-checklist.md) for verification, analytics,
   Lighthouse, resume link refresh and profile updates.

## Documents

| File | What it covers |
| --- | --- |
| [`docs/launch-checklist.md`](docs/launch-checklist.md) | Step-by-step portfolio launch: pre-deploy, Vercel, post-deploy verification, syncing resume/profile/LinkedIn |
| [`docs/locate-publish-checklist.md`](docs/locate-publish-checklist.md) | Path from local-first LOCATE to a public demo and public repos, including security and copy updates |
| [`docs/locate/demo-runbook.md`](docs/locate/demo-runbook.md) | How to run LOCATE locally with the seeded demo data used for captures |
| [`docs/locate/seed_locate_data.py`](docs/locate/seed_locate_data.py) | Idempotent seed script for the LOCATE demo database (imports the backend's models from a local checkout) |
| [`docs/motion-lab/README.md`](docs/motion-lab/README.md) | Standalone README for the Motion & Interaction Lab |
| [`docs/github-profile-README.md`](docs/github-profile-README.md) | Copy for the `moalfy7/moalfy7` GitHub profile README |
| [`docs/linkedin.md`](docs/linkedin.md) | LinkedIn headline, About, Featured, Experience, Skills and post drafts |

## License

No license has been added yet. Add one before making this repository public.
