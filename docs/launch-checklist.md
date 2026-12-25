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
- [x] `npm run build` — 12 static routes generated, exit 0.
- [x] Route/status check — `/`, `/work/locate`, `/work/motion-lab`, `/lab`, `/about`, `/resume`,
      `/resume.pdf`, `/sitemap.xml`, `/robots.txt`, `/opengraph-image`, `/icon.svg` all 200 with the
      expected content type.
- [x] Internal links and anchors across all six pages resolve (including `#cart`, `#search`,
      `#results` on `/work/locate` and `#build`, `#a11y` on `/work/motion-lab`).
- [x] `og:title` / `og:description` / `og:image` and `twitter:card` / `twitter:image` present on
      every route; every page has one `h1` and a canonical URL.
- [x] Responsive overflow check at 1440, 1024, 768 and 360 px — no horizontal scroll on any page.
- [x] Homepage + shell redesign (dark navy + teal): `body` and page canvas are `#0f172a`; the shared
      header/footer are hidden on `/` and present on inner routes; sidebar scroll-spy nav marks
      `aria-current="location"` on click, on scroll and on a direct `/#work` load (all four
      sections `#about`, `#experience`, `#work`, `#contact` resolve); both project thumbnails load
      through `next/image`; focus-visible outlines on dark surfaces are teal; the cursor spotlight
      is hidden on coarse pointers and skipped under reduced motion; the inner-page mobile menu
      still opens, traps initial focus, closes on Escape with focus restored and closes on
      navigation.
- [x] Inner dark pages redesign (`/lab`, `/work/locate`, `/work/motion-lab`): navy `#0f172a` canvas
      with slate surfaces and teal accents; `/lab` defaults to dark and its theme switch restores the
      original light lab palette while the page body stays navy; all eight lab interactions, the 10
      LOCATE copy buttons, screenshot tabs, chaptered video, schema map, four Motion Lab tables,
      9 + 7 EngineeringCards and both Motion Lab callouts render dark and pass an 89/89 Chrome
      verification pass with no console errors, page errors or failed requests; no horizontal
      overflow at 1440, 1024, 768 or 360 px. `/about` and `/resume` remain light with the dark
      header/footer. Lab screenshots were re-captured from the redesigned `/lab` (`lab-overview`,
      `lab-light`, `lab-drawer`, `lab-tabs`, `lab-toasts`, `lab-mobile`).
- [x] Mobile menu at 360 px: opens with `aria-expanded="true"`, locks body scroll, keeps focus
      inside, closes on Escape with focus returned to the button, closes after navigation.
- [x] Keyboard: first Tab shows the skip link and moves focus to `#main`; LOCATE screenshot tabs
      work with click and arrow keys and swap the image.
- [x] Walkthrough video: loads the real 84.8 s 1280×720 MP4 with poster and plays.
- [x] Code copy buttons (10 on `/work/locate`): clicked and keyboard-activated buttons copy the
      exact snippet to the clipboard, swap to the copied state, announce through a single live
      region, reset after 1.8 s and show a failure hint when clipboard access is denied.
- [x] Motion Lab: all eight labs pass the interaction script (keyboard, focus trap, Escape,
      optimistic rollback, stale-response guard, toasts, reduced-motion switch), zero issues.
- [x] Resume: `npm run resume:pdf` verifies `.no-print` chrome is hidden, the sheet fits one A4
      page (`695 × 1010` px inside a `695 × 1032` px page box) and `public/resume.pdf` is one page.

### Measured Lighthouse results

Lighthouse 12 (Node CLI), mobile default preset, categories performance / accessibility /
best-practices / SEO, run against the local production build at `http://localhost:3100`. Three
consecutive runs per route; the table shows the **median** of the three runs and the range of the
performance score. Local timings vary between runs (simulated throttling on a local machine, CPU
spikes), so treat these as local baselines, not production guarantees.

| Route | Performance (3 runs) | Median perf | Accessibility | Best practices | SEO | FCP | LCP | TBT | CLS | Speed Index |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `/` | 94, 96, 96 | 96 | 100 | 100 | 100 | 0.9 s | 2.8 s | 41 ms | 0 | 0.9 s |
| `/work/locate` | 92, 93, 86 | 92 | 100 | 100 | 100 | 1.1 s | 3.3 s | 93 ms | 0 | 1.2 s |
| `/work/motion-lab` | 91, 94, 95 | 94 | 100 | 100 | 100 | 1.1 s | 3.0 s | 68 ms | 0 | 1.1 s |
| `/lab` | 94, 94, 95 | 94 | 100 | 100 | 100 | 0.9 s | 2.9 s | 68 ms | 0 | 1.5 s |
| `/about` | 95, 95, 96 | 95 | 100 | 100 | 100 | 0.9 s | 2.9 s | 75 ms | 0 | 0.9 s |
| `/resume` | 97, 97, 97 | 97 | 100 | 100 | 100 | 0.9 s | 2.5 s | 74 ms | 0 | 0.9 s |

Measured after the dark homepage and inner-page redesign, on the final local production build
(25 December 2026).

Notes:

- Accessibility, best practices and SEO measured 100 on every route in every run; CLS was 0 on
  every run.
- Every route's median is 92 or higher. The routes below 95 are `/work/locate` (92) and
  `/work/motion-lab` and `/lab` (94 each). Their LCP element is the hero paragraph rendered in
  Geist Sans, so under Lighthouse's simulated throttling the LCP lands when the web font swaps in
  (2.9–3.3 s) rather than on a blocking script; median TBT is 68–93 ms.
- One `/work/locate` run scored 86 with 284 ms TBT against 92–93 and 51–93 ms in the other two.
  That spread is consistent with local CPU noise rather than a repeatable main-thread regression;
  re-measure on the production URL and replace these baselines before treating them as stable.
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
      `/`, `/work/locate`, `/work/motion-lab`, `/lab`, `/about`, `/resume`, `/resume.pdf`,
      `/sitemap.xml`, `/robots.txt`, `/opengraph-image`, `/icon.svg`.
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
- [ ] Repeat the smoke checks on the live site: 360 px mobile menu, skip link, LOCATE tabs, video
      playback, copy buttons, resume download, all eight labs.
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
      announcements, the screenshot tabs, the video chapter list, the lab control bar and the
      code copy live-region message.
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
