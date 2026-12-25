# Portfolio launch checklist

Step-by-step path from the current local build to a public portfolio, and the record of what has
already been verified locally. Only measured numbers appear here; re-measure on the production URL
after the first Vercel deploy and update the table with those numbers.

**Status today:** built, verified on a local production build (`next start -p 3100`), not deployed.
No public domain has been chosen. LOCATE is still described as running locally, with source on
request — nothing here changes that until
[`locate-publish-checklist.md`](locate-publish-checklist.md) reaches phase 7.

---

## 1. Verified locally (done)

Run against the final production build served at `http://localhost:3100`:

- [x] `npx tsc --noEmit` — exit 0.
- [x] `npx eslint` — exit 0.
- [x] `npm run build` — 11 static pages generated, exit 0.
- [x] Route/status check — `/`, `/work/locate`, `/work/motion-lab`, `/lab`, `/resume`,
      `/resume.pdf`, `/sitemap.xml`, `/robots.txt`, `/opengraph-image`, `/icon.svg` all 200 with the
      expected content type; `/about` returns 404 and is absent from the header, footer and sitemap.
- [x] Internal links and anchors across all five pages resolve (including `#tour`,
      `#how-it-works`, `#stack` on `/work/locate` and `#how-it-works`, `#a11y`, `#stack` on
      `/work/motion-lab`).
- [x] `og:title` / `og:description` / `og:image` and `twitter:card` / `twitter:image` present on
      every route; every page has one `h1` and a canonical URL.
- [x] Responsive overflow check at 1440, 1024, 768 and 360 px — no horizontal scroll on any page.
- [x] Homepage + shell (dark navy + teal): `body` and page canvas are `#0f172a`; the shared
      header/footer are hidden on `/` and present on inner routes; all four homepage sections
      `#about`, `#experience`, `#work`, `#contact` resolve; both project thumbnails load through
      `next/image`; focus-visible outlines on dark surfaces are teal; the cursor spotlight is
      hidden on coarse pointers and skipped under reduced motion.
- [x] Homepage content: exactly two Experience entries (LOCATE and INVIA); the university entry is
      removed; INVIA includes the resume-based summary and tech pills; the About section stays on
      `/`; “Resume” is plain English everywhere (no accented “Résumé”); project links to
      `/work/locate#tour` and `/work/motion-lab#a11y` resolve; no link points to `/about`.
- [x] Brief case studies (`/work/locate`, `/work/motion-lab`): navy `#0f172a` canvas with slate
      surfaces and teal accents; no EngineeringCards, tables, code blocks, schemas or deep-dive
      sections. LOCATE shows the status callout, 85 s chaptered walkthrough, 15 screenshots across
      three screenshot tab groups, six “How it works” bullets and the tech stack. Motion Lab has no
      screenshots and shows eight “How it works” entries, accessibility notes and its tech stack.
      A 167-check Chrome pass (routes, content, tabs, anchors, overflow, print fit, console/network
      health) passed with no console errors, page errors or failed resource loads.
- [x] `/resume` remains light with the dark header/footer; `/lab` remains dark with its local
      light/dark lab palette switch.
- [x] Mobile menu at 360 px: opens with `aria-expanded="true"`, locks body scroll, lists Work, Lab
      and Resume (no About), closes on Escape with focus returned to the button and closes on
      navigation.
- [x] Keyboard: first Tab shows the skip link and moves focus to `#main`; LOCATE screenshot tabs
      work with click and arrow keys and swap the image; tab-panel images load after scrolling into
      view.
- [x] Walkthrough video: loads the real 84.8 s 1280×720 MP4 with poster and plays.
- [x] Motion Lab: all eight labs passed the interaction script earlier in this verification cycle
      (keyboard, focus trap, Escape, optimistic rollback, stale-response guard, toasts,
      reduced-motion switch), zero issues; the final edit to `components/lab/motion-lab.tsx` only
      changed footer link text.
- [x] Resume: `npm run resume:pdf` verifies `.no-print` chrome is hidden, the sheet fits one A4
      page (`695 × 845` px inside a `695 × 1032` px page box) and `public/resume.pdf` is one page
      (123,968 bytes). Content matches the supplied resume: contact header, 6 INVIA bullets, 5
      LOCATE project bullets, 4 skill groups and education.

### Measured Lighthouse results

Lighthouse 13.9.1 (Node CLI), mobile default preset, categories performance / accessibility /
best-practices / SEO, run against the local production build at `http://localhost:3100`. Three
consecutive runs per route; the table shows the **median** of the three runs and the range of the
performance score. Local timings vary between runs (simulated throttling on a local machine, CPU
spikes), so treat these as local baselines, not production guarantees.

| Route | Performance (3 runs) | Median perf | Accessibility | Best practices | SEO | FCP | LCP | TBT | CLS | Speed Index |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `/` | 100, 100, 100 | 100 | 100 | 100 | 100 | 0.9 s | 0.9 s | 40 ms | 0 | 0.9 s |
| `/work/locate` | 100, 100, 100 | 100 | 100 | 100 | 100 | 0.9 s | 0.9 s | 51 ms | 0 | 0.9 s |
| `/work/motion-lab` | 100, 99, 100 | 100 | 100 | 100 | 100 | 0.8 s | 0.8 s | 79 ms | 0 | 0.8 s |
| `/lab` | 100, 100, 100 | 100 | 100 | 100 | 100 | 0.9 s | 0.9 s | 45 ms | 0 | 1.2 s |
| `/resume` | 100, 99, 100 | 100 | 100 | 100 | 100 | 0.8 s | 0.8 s | 76 ms | 0 | 0.8 s |

Measured after trimming the case studies, removing the lab screenshots, removing `/about` and
updating the resume, on the final local production build (25 December 2026).

Notes:

- Accessibility, best practices and SEO measured 100 on every route in every run; CLS was 0 on
  every run.
- Every route's median performance score is 100. `/work/motion-lab` and `/resume` each had one 99
  run (scores 100, 99, 100); `/`, `/work/locate` and `/lab` scored 100 in all three runs. Median TBT
  ranged from 40 to 79 ms and median LCP was 0.8–0.9 s.
- All medians are local baselines. Re-measure on the production URL and replace these numbers
  before treating them as stable.
- LOCATE itself has no Lighthouse scores: it has no public deployment yet. Do not quote any until
  it does.

---

## 2. Pre-deploy (owner actions)

- [ ] Decide the production domain (for example `mohanadalfy.com` or a `*.vercel.app` URL). Note it
      without a trailing slash.
- [ ] In Vercel, set `NEXT_PUBLIC_SITE_URL` to that origin for Production (and Preview if wanted;
      previews can fall back to localhost or use the preview URL).
- [ ] If you want the portfolio URL on the resume, add it to the header of `app/resume/page.tsx`,
      run `npm run resume:pdf` with a server on port 3100, and commit the refreshed
      `public/resume.pdf`. Only add it once the URL actually resolves.
- [ ] Confirm `.env.local` (if you created one) is not tracked: `git status --short` must not list
      it. Only `.env.example` is committed.
- [ ] Optional: add a `LICENSE` before making the repository public (see README).

## 3. Deploy to Vercel

- [ ] Push this repository to GitHub (private or public — the site is static and contains no
      secrets; make it public if you want the source to be part of the portfolio).
- [ ] Import the repository in Vercel. Framework preset: Next.js. Build command `next build`, output
      and install defaults are fine. Node.js 20+.
- [ ] Add the `NEXT_PUBLIC_SITE_URL` environment variable from section 2, then deploy.
- [ ] Attach the custom domain if one was chosen and wait for DNS + certificate to be ready.
- [ ] Redeploy if the variable was added after the first build — `NEXT_PUBLIC_*` values are inlined
      at build time.

## 4. Post-deploy verification

- [ ] Every route returns 200 on the production URL:
      `/`, `/work/locate`, `/work/motion-lab`, `/lab`, `/resume`, `/resume.pdf`,
      `/sitemap.xml`, `/robots.txt`, `/opengraph-image`, `/icon.svg`; `/about` returns 404.
- [ ] View source on `/` and `/work/locate`: canonical, `og:url`, `og:image` and `twitter:image`
      point at the production origin (not `localhost:3100`).
- [ ] `/sitemap.xml` and `/robots.txt` contain the production origin.
- [ ] `/opengraph-image` renders the 1200×630 card; paste the home URL and `/work/locate` into
      LinkedIn's Post Inspector and GitHub's social preview checker to bust caches after changing
      metadata.
- [ ] **Vercel Analytics:** open the project's Analytics tab and enable Web Analytics if prompts
      appear. The `<Analytics />` component is only mounted when `process.env.VERCEL === "1"`, so
      local builds never request `/_vercel/insights`, and real visits are counted only after
      enabling it in the dashboard.
- [ ] Run Lighthouse (mobile, all four categories) against the production URL three times per
      route, replace the table in section 1 with those production numbers (or add a production
      table alongside the local baseline), and keep only measured values.
- [ ] Repeat the smoke checks on the live site: 360 px mobile menu, skip link, screenshot tabs,
      video playback, resume download, all eight labs.
- [ ] Open the site on a real phone (iOS Safari and Android Chrome if possible) and confirm the
      layout, tap targets and video controls.

## 5. Sync resume, GitHub profile and LinkedIn

- [ ] Replace every `YOUR-PORTFOLIO-URL` placeholder in
      [`linkedin.md`](linkedin.md) and [`github-profile-README.md`](github-profile-README.md) with
      the live origin (no trailing slash).
- [ ] Publish the GitHub profile README to the `moalfy7/moalfy7` repository.
- [ ] Update LinkedIn: headline, About, Featured links (portfolio, LOCATE case study, lab, resume
      PDF), Experience, Skills. Re-check the checklists at the bottom of `linkedin.md`.
- [ ] Decide whether the portfolio repository itself is pinned next to the LOCATE repos.
- [ ] Keep the "runs locally / source on request" wording for LOCATE until
      `locate-publish-checklist.md` phase 7 passes; then follow its phase 5 to update the
      portfolio, both copy docs and the resume together.

## 6. Open verification items

- [ ] **Manual screen-reader pass:** NVDA on Windows (Chrome and Firefox) and VoiceOver on macOS/iOS
      through `/`, `/work/locate`, `/lab`, `/resume`. Automated audits (Lighthouse/axe) are at 100,
      but they do not replace a real reader. Check in particular: header menu open/close
      announcements, the screenshot tabs, the video chapter list and the lab control bar.
- [ ] **Zoom and text spacing:** view `/` and `/work/locate` at 200% zoom and 320 px width to
      confirm no clipped text.
- [ ] **Optional Playwright suite:** the verification scripts used during development live outside
      the repository. If the project grows, move the route/overflow/interaction checks into a
      committed `tests/` folder with a `test:e2e` script so they run in CI.

## 7. Known limits (not blocking launch)

- LOCATE has no public demo or public repository yet; the case study states that plainly and shows
  real local captures instead. See [`locate-publish-checklist.md`](locate-publish-checklist.md).
- Analytics data is empty until the site is on Vercel and Web Analytics is enabled.
- Lighthouse scores above are from `next start` on a local machine; production numbers will differ
  and should be measured, not assumed.
