# Motion & Interaction Lab

Eight small, keyboard-operable interaction labs with one shared control bar — built with React 19,
TypeScript and Framer Motion inside this portfolio. **Live at `/lab`.**

Most motion demos show a happy path and hide the parameters. This one puts the parameters on the
surface: change the duration, distance, easing or reduced-motion switch and every lab on the page
changes with it. It is the second project on the portfolio and the place where the interaction
decisions used in LOCATE (optimistic rollback, stale-response guard, reduced motion, keyboard
handling) can be triggered on demand.

![Motion & Interaction Lab — default dark theme](../../public/screenshots/lab-overview.webp)

## The eight labs

| # | Lab | What it demonstrates | Try this |
| --- | --- | --- | --- |
| 01 | Optimistic save with snapshot rollback | UI updates before a simulated 1.5 s save resolves; text containing `fail` rejects and rolls the UI back to the last accepted value without overwriting the draft. | Save “Draft v2”, then save “please fail”. |
| 02 | Debounced search with a stale-response guard | 300 ms debounce; short queries (≤ 3 chars) reply slowly (1400 ms), longer ones quickly (350 ms). Toggle the guard to see a stale reply overwrite newer results vs. being ignored. | Type `sh`, pause, then finish `shirt`. |
| 03 | Staggered entrance and shared-layout reorder | Items enter from the global distance with `index × 55 ms` delay; Shuffle reorders them with Framer `layout` projection (no CSS transitions). | Replay entrance, then Shuffle. |
| 04 | Drawer with a focus trap, Escape and focus return | Modal bag drawer: focus moves to Close on open, Tab / Shift+Tab cycle inside, Escape and the overlay close it, focus returns to the trigger. | Tab past the last control, Shift+Tab before the first, press Escape. |
| 05 | Tabs with a shared-layout indicator | ARIA tabs pattern with roving `tabIndex`, ArrowLeft / ArrowRight / Home / End, one `layoutId` pill travelling between tabs, keyed panels swapping under `AnimatePresence mode="wait"`. | Focus a tab and use ← → Home End. |
| 06 | Spring vs tween, side by side | The same travel distance twice: a physical spring (stiffness 170, damping 16, mass 0.9) and a tween driven by the global duration and curve. | Release both dots; switch easing to “Spring”. |
| 07 | Reduced motion, honoured everywhere | `reduce = manual switch OR prefers-reduced-motion OR Framer useReducedMotion()`. Transforms are zeroed; fades still run (≤ 360 ms). The status line reports the transition actually used. | Toggle the switch and press Run entrance. |
| 08 | Pausable toast queue | Each toast keeps its own remaining time; Pause freezes every countdown mid-flight and Resume finishes only what was left. Layout + `popLayout` animate entering, stacking and exiting. | Send 3–4 toasts, Pause, wait, Resume. |

Latency in labs 01 and 02 is simulated with timers — no network request leaves the browser. That
is deliberate so the failure case and the race condition happen on demand.

## Global controls

The sticky control bar owns every transition in the lab:

| Control | Range / values | Default |
| --- | --- | --- |
| Duration | 120–1000 ms, step 20 | 320 ms |
| Distance | 0–32 px, step 2 | 12 px |
| Easing | `expo` (0.22, 1, 0.36, 1), `standard` (0.4, 0, 0.2, 1), `spring` (stiffness 240, damping 24) | `expo` |
| Reduced motion | On / off (also forced on by the OS preference) | Off |
| Theme | Light / Dark (lab-local palettes) | Dark |
| Defaults | Resets the control bar | — |

Each lab also has its own Reset button so changing global settings never wipes another lab's
state. Sliders are native `<input type="range">` controls with `aria-valuetext`; the easing
`<select>` and all switches are labelled.

## Keyboard and screen-reader support

- Native `<button>`, `<input type="range">`, `<select>` and `<a>` for every interaction.
- Tabs: `role="tablist"`, `role="tab"`, `role="tabpanel"`, `aria-selected`, `aria-controls`,
  `aria-labelledby`, roving `tabIndex`, ArrowLeft/Right/Home/End.
- Drawer: `role="dialog"`, `aria-modal="true"`, `aria-labelledby`, `data-autofocus` on Close,
  Tab/Shift+Tab trap over visible focusable elements, Escape to close, focus returned to the
  trigger, `aria-haspopup="dialog"` + `aria-expanded` on the trigger.
- Live regions: `role="status"` with `aria-live="polite"` for the save phase (01), drawer focus log
  (04) and effective-transition line (07); the toast list (08) is `aria-live="polite"`.
- Switches use `role="switch"` + `aria-checked`; Pause uses `aria-pressed`; icon-only buttons have
  descriptive `aria-label`s.
- Reduced motion: transforms are skipped, exits fall back to opacity, stagger step becomes 0, and
  the manual switch is disabled when the OS preference is on.
- Interactive targets are 32–44 px tall (≥ 24 px, WCAG 2.2 AA target size 2.5.8).

### What is verified, and what is not

A scripted Chrome pass on 22 December 2026 exercised the labs end to end: optimistic save and
rollback, stale-response guard off vs. on, drawer focus trap (8 Tab + 4 Shift+Tab), Escape and
focus return, tabs with ArrowRight and End, spring/tween toggle, toast pause/resume timing,
reduced-motion switch, plus zero console errors, page errors or failed requests.

Not done yet: no automated test suite is committed to this repository, and there has been no
recorded manual screen-reader pass (NVDA / VoiceOver). Both are tracked in the portfolio launch
checklist.

## Running it

The lab is a route in this portfolio repo:

```bash
npm install
npm run dev            # http://localhost:3000/lab
# or: npm run dev -- -p 3100
```

Open `/lab`. No accounts, API keys or environment variables are required.

## Files

| Path | Role |
| --- | --- |
| `app/lab/page.tsx` | Server page shell for `/lab`: hero, facts, metadata and the mount point for the client component |
| `components/lab/motion-lab.tsx` | `"use client"` component with `Settings`, palette, transition helpers, the control bar and all eight labs (~1,360 lines) |
| `app/work/motion-lab/page.tsx` | Build notes / case study for the lab with decision cards, code excerpts, accessibility contract and verification table |
| `public/screenshots/lab-overview.webp` | Default dark workspace: header, sticky control bar, labs 01–02, 1440×900 |
| `public/screenshots/lab-light.webp` | Light lab palette on the dark route chrome, 1440×900 |
| `public/screenshots/lab-drawer.webp` | Lab 04 with the drawer open (default dark), 1440×900 |
| `public/screenshots/lab-tabs.webp` | Lab 05 with the middle tab selected (default dark), 508×528 |
| `public/screenshots/lab-toasts.webp` | Lab 08 paused with two toasts (default dark), 508×609 |
| `public/screenshots/lab-mobile.webp` | Default dark workspace at 390×844 |

## Screenshots

| Dark default, desktop | Light lab palette, desktop |
| --- | --- |
| ![Default dark overview](../../public/screenshots/lab-overview.webp) | ![Light palette overview](../../public/screenshots/lab-light.webp) |

| Focus-trapped drawer | Shared-layout tabs | Pausable toasts |
| --- | --- | --- |
| ![Drawer open](../../public/screenshots/lab-drawer.webp) | ![Tabs](../../public/screenshots/lab-tabs.webp) | ![Toasts](../../public/screenshots/lab-toasts.webp) |

## Design and implementation notes

- **State:** one `useState<Settings>` in `MotionLab()`; everything else is local to each lab with
  `useState` and refs. No state library, no global store.
- **Transitions:** `motionTransition(settings, reduce, delay)` builds spring, tween or zero-duration
  transitions; `fadeTransition()` builds opacity-only transitions capped at 360 ms.
- **Palettes:** `PALETTE.light` and `PALETTE.dark` are objects of complete Tailwind class strings
  (the Tailwind v4 scanner needs literal class names), switched by the theme setting. Dark is the
  default so `/lab` matches the site; Light restores the original light palette for the lab only.
- **Timers:** the optimistic-save and search labs clear their timers on reset and unmount and
  invalidate stale attempts with refs (`attempt`, `seq`, `alive`). Each toast tracks `remaining`
  and `startedAt` so pause/resume is exact.
- **Drawer:** the focus trap queries a `FOCUSABLE` selector and filters to elements with a non-null
  `offsetParent`, wrapping first ↔ last on Tab / Shift+Tab.
- **Spring vs tween:** a `ResizeObserver` measures the lane width so travel is `width − 36 px` at
  any viewport size.

## Tradeoffs and known limits

- Simulated latency instead of a mock HTTP layer; no `AbortController` demo.
- Hand-rolled focus trap (no native `<dialog>`, background is not `inert`, panel is not portalled).
- One large client component; fine for eight labs, would be split before growing further.
- Toasts pause only via the Pause button (no hover/focus pause); at most three are visible.
- The lab theme is local; the site fixes navy for its content routes and light for `/about` and
  `/resume`, with no site-wide user toggle.
- The manual reduced-motion switch is intentionally not persisted across visits.

## License

No license has been added yet — see the repository README before reusing the code. The build
notes live at `/work/motion-lab` in the running site.
