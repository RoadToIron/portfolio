import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, CircleDot, FlaskConical, Mail, Play } from "lucide-react";
import Callout from "@/components/callout";
import CodeBlock from "@/components/code-block";
import EngineeringCard from "@/components/engineering-card";
import Figure from "@/components/figure";
import { ogImage } from "@/lib/site";

const description =
  "Motion & Interaction Lab build notes: eight keyboard-operable interaction labs driven by one control bar — optimistic rollback, a stale-response guard, a focus-trapped drawer, shared-layout tabs, spring vs tween, reduced motion and a pausable toast queue.";
const ogTitle = "Motion & Interaction Lab — build notes";

export const metadata: Metadata = {
  title: "Motion & Interaction Lab — build notes",
  description,
  alternates: { canonical: "/work/motion-lab" },
  openGraph: {
    title: ogTitle,
    description,
    url: "/work/motion-lab",
    type: "article",
    images: [ogImage],
  },
  twitter: {
    card: "summary_large_image",
    title: ogTitle,
    description,
    images: [ogImage],
  },
};

const meta = [
  { label: "Role", value: "Solo — design, build, copy" },
  { label: "Timeline", value: "Dec 2026 · built inside this portfolio" },
  { label: "Runtime", value: "Next.js 16.5 · React 19.3 · Framer Motion 15.0 · Tailwind CSS v4" },
  { label: "Surface", value: "8 live labs · 1 sticky control bar · runs at /lab" },
];

const toc = [
  { href: "#overview", label: "Overview" },
  {
    href: "#labs",
    label: "The labs, decision by decision",
    children: [
      { href: "#controls", label: "M-01 · One control bar" },
      { href: "#optimistic", label: "M-02 · Optimistic rollback" },
      { href: "#race", label: "M-03 · Stale-response guard" },
      { href: "#focus", label: "M-04 · Focus-trapped drawer" },
      { href: "#layout", label: "M-05 · Shared layout & spring" },
      { href: "#reduced", label: "M-06 · Reduced motion" },
      { href: "#toasts", label: "M-07 · Pausable toast queue" },
    ],
  },
  { href: "#a11y", label: "Accessibility contract" },
  { href: "#build", label: "Build notes" },
  { href: "#tradeoffs", label: "Tradeoffs & what I'd change" },
  { href: "#results", label: "Try it & verification" },
];

/* ------------------------------------------------------------------ */
/*  Code excerpts — kept in sync with components/lab/motion-lab.tsx    */
/* ------------------------------------------------------------------ */

const TRANSITION_SNIPPET = `function effectiveEase(easing: EasingKey): Cubic {
  return easing === "spring" ? CUBIC.standard : CUBIC[easing];
}

/** Transition for transform / layout motion, honouring reduced motion. */
function motionTransition(settings: Settings, reduce: boolean, delay = 0): Transition {
  if (reduce) return { duration: 0, delay: 0 };
  if (settings.easing === "spring") {
    return { type: "spring", stiffness: 240, damping: 24, delay };
  }
  return { duration: settings.duration / 1000, ease: effectiveEase(settings.easing), delay };
}

/** Transition for opacity-only motion. */
function fadeTransition(settings: Settings, reduce: boolean): Transition {
  return { duration: reduce ? 0 : Math.min(settings.duration, 360) / 1000, ease: CUBIC.standard };
}`;

const OPTIMISTIC_SNIPPET = `const save = () => {
  const next = draft.trim();
  if (!next || phase === "saving") return;
  const id = ++attempt.current;
  const previous = shown; // rollback target = what the user last saw accepted
  setSnapshot(previous);
  setShown(next); // optimistic: UI updates before the request resolves
  setPhase("saving");
  clearTimer();
  timer.current = window.setTimeout(() => {
    if (attempt.current !== id) return;
    if (next.toLowerCase().includes("fail")) {
      setShown(previous); // rollback
      setPhase("rolled-back");
    } else {
      setServerValue(next);
      setPhase("saved");
    }
  }, reduceDelay);
};`;

const SEARCH_SNIPPET = `useEffect(() => {
  const q = query.trim();
  const debounce = window.setTimeout(() => {
    const id = ++seq.current;
    // Short queries are artificially slow so a stale reply is easy to trigger.
    const latency = q.length <= 3 ? 1400 : 350;
    const reply = window.setTimeout(() => {
      if (!alive.current) return;
      if (guardRef.current && seq.current !== id) return; // stale reply: drop it
      setResults(runSearch(q));
      setApplied(q || "all");
    }, latency);
    timers.current.push(reply);
  }, 300);
  timers.current.push(debounce);
  return () => window.clearTimeout(debounce);
  // eslint-disable-next-line react-hooks/exhaustive-deps
}, [query]);`;

const DRAWER_SNIPPET = `const onKeyDown = (event: globalThis.KeyboardEvent) => {
  if (event.key === "Escape") {
    event.preventDefault();
    close();
    return;
  }
  if (event.key !== "Tab") return;
  const root = panelRef.current;
  if (!root) return;
  const nodes = Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
    (el) => el.offsetParent !== null
  );
  if (nodes.length === 0) {
    event.preventDefault();
    return;
  }
  const first = nodes[0];
  const last = nodes[nodes.length - 1];
  const active = document.activeElement as HTMLElement | null;
  if (event.shiftKey) {
    if (active === first || !root.contains(active)) {
      event.preventDefault();
      last.focus();
    }
  } else if (active === last) {
    event.preventDefault();
    first.focus();
  }
};`;

const TABS_SNIPPET = `const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
  let next = index;
  if (event.key === "ArrowRight") next = (index + 1) % TAB_DATA.length;
  else if (event.key === "ArrowLeft") next = (index - 1 + TAB_DATA.length) % TAB_DATA.length;
  else if (event.key === "Home") next = 0;
  else if (event.key === "End") next = TAB_DATA.length - 1;
  else return;
  event.preventDefault();
  setActive(next);
  tabRefs.current[next]?.focus();
};`;

const REDUCED_SNIPPET = `useEffect(() => {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  const update = () => setSystemReduce(mq.matches);
  update();
  mq.addEventListener("change", update);
  return () => mq.removeEventListener("change", update);
}, []);

const reduce = settings.reduced || systemReduce || Boolean(prefersReduced);`;

const TOAST_SNIPPET = `useEffect(() => {
  if (paused) return;
  startedAt.current = Date.now();
  const timer = window.setTimeout(() => onDismiss(toast.id), remaining.current);
  return () => {
    window.clearTimeout(timer);
    remaining.current = Math.max(0, remaining.current - (Date.now() - startedAt.current));
  };
}, [paused, onDismiss, toast.id]);`;

/* ------------------------------------------------------------------ */

const labIndex = [
  {
    index: "01",
    name: "Optimistic save with snapshot rollback",
    pattern: "Optimistic write, rollback on rejection",
    note: "Type “please fail” to see the rollback.",
    where: "LOCATE cart quantities (#cart)",
  },
  {
    index: "02",
    name: "Debounced search with a stale-response guard",
    pattern: "Debounce + sequence guard",
    note: "Type “sh”, pause, then finish “shirt”.",
    where: "LOCATE useProductList (#search)",
  },
  {
    index: "03",
    name: "Staggered entrance and shared-layout reorder",
    pattern: "Stagger + layout projection",
    note: "Replay the entrance or shuffle the list.",
    where: "Section reveals on this site",
  },
  {
    index: "04",
    name: "Drawer with a focus trap",
    pattern: "Modal dialog keyboard contract",
    note: "Tab, Shift+Tab and Escape inside the drawer.",
    where: "Shopify-style cart drawers",
  },
  {
    index: "05",
    name: "Tabs with a shared-layout indicator",
    pattern: "layoutId + ARIA tabs pattern",
    note: "Arrow keys, Home and End move selection.",
    where: "Screenshot tabs in the LOCATE tour",
  },
  {
    index: "06",
    name: "Spring vs tween, side by side",
    pattern: "Two transition models, same distance",
    note: "Release both dots and compare settling.",
    where: "Choosing how motion should feel",
  },
  {
    index: "07",
    name: "Reduced motion, honoured everywhere",
    pattern: "OS preference + manual override",
    note: "Watch the effective transition line.",
    where: "Every site animation on this portfolio",
  },
  {
    index: "08",
    name: "Pausable toast queue",
    pattern: "Remaining-time timers",
    note: "Pause with toasts visible, then resume.",
    where: "Cart and wishlist confirmations",
  },
];

const verification = [
  {
    check: "Optimistic save",
    expected: "Pending state shows the snapshot; “please fail” rolls back to the last accepted value.",
    observed: "Pending: “Saving ‘Draft v2’ · snapshot kept: ‘Draft v1’”. Rejected: “Rolled back to ‘Draft v2’”. Input text kept.",
  },
  {
    check: "Stale-response guard off",
    expected: "Slow reply for “sh” overwrites newer “shirt” results.",
    observed: "Result line read “1 result for ‘sh’”.",
  },
  {
    check: "Stale-response guard on",
    expected: "Slow reply is dropped; newer results stay.",
    observed: "Result line read “1 result for ‘shirt’” and log showed “#4 ✕ ignored — #5 is newer”.",
  },
  {
    check: "Drawer focus trap",
    expected: "Focus moves to Close, never leaves the dialog, Escape closes, focus returns to the trigger.",
    observed: "8 Tab and 4 Shift+Tab presses stayed inside; Escape closed it; focus landed back on “Open bag drawer”.",
  },
  {
    check: "Tabs keyboard model",
    expected: "ArrowRight moves to the next tab; End jumps to the last and focuses it.",
    observed: "aria-selected moved to “Details”, then “Notes”; focus finished on “Notes”.",
  },
  {
    check: "Toast pause/resume",
    expected: "Nothing dismisses while paused; resumed toasts finish their remaining time only.",
    observed: "2 toasts added, still 2 after 4.2 s paused, still 2 after 1.2 s running, 0 after the 3.6 s TTL elapsed.",
  },
  {
    check: "Reduced motion switch",
    expected: "Switch turns on; effective-transition line reports opacity only, 0 ms.",
    observed: "aria-checked read true; “Reduced motion simulated” notice present.",
  },
  {
    check: "Console health",
    expected: "No runtime errors during the whole pass.",
    observed: "0 console errors, 0 page errors, 0 failed requests.",
  },
];

export default function MotionLabCaseStudyPage() {
  return (
    <div data-dark-page data-dark-surface className="bg-navy text-slate-400">
      {/* Hero */}
      <header className="relative overflow-hidden border-b border-slate-800 bg-navy text-slate-200">
        <div
          aria-hidden="true"
          className="bg-grid-dark pointer-events-none absolute inset-0 opacity-50 [mask-image:linear-gradient(to_bottom,black,transparent_92%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-40 -top-48 h-[520px] w-[520px] rounded-full bg-[radial-gradient(circle,rgba(100,255,218,0.12)_0%,rgba(100,255,218,0)_68%)]"
        />
        <div className="relative mx-auto max-w-site px-5 pb-14 pt-12 sm:px-8 sm:pb-16 sm:pt-16">
          <nav aria-label="Breadcrumb" className="font-mono text-[11px] uppercase tracking-[0.14em] text-slate-400">
            <ol className="flex flex-wrap items-center gap-2">
              <li>
                <Link href="/" className="transition-colors hover:text-teal">
                  Home
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li>
                <Link href="/#work" className="transition-colors hover:text-teal">
                  Work
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li className="text-slate-300" aria-current="page">
                Motion &amp; Interaction Lab
              </li>
            </ol>
          </nav>

          <p className="eyebrow mt-8 flex items-center gap-2.5">
            <span aria-hidden="true" className="inline-block h-[2px] w-6 bg-teal" />
            Case study · Second project · Live on this site
          </p>
          <h1 className="display mt-5 max-w-[24ch] text-balance text-[clamp(2.4rem,5.6vw,4rem)] text-slate-100">
            Motion &amp; Interaction Lab: eight patterns you can turn the knobs on.
          </h1>
          <p className="mt-6 max-w-[64ch] text-pretty text-[17px] leading-[1.7] text-slate-400">
            LOCATE shows how I build a commerce product. This lab isolates the interaction decisions
            inside it — optimistic writes that roll back, search that ignores stale replies, drawers
            that keep keyboard focus, tabs with one travelling indicator, spring versus tween,
            reduced motion, and toasts that pause — and puts them behind one control bar so the
            timing is visible instead of buried in a recording.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/lab" className="btn btn-teal">
              <Play className="h-3.5 w-3.5" fill="currentColor" aria-hidden="true" />
              Open the live lab
            </Link>
            <a href="#build" className="btn btn-teal-outline">
              Jump to the build notes
              <ArrowRight className="h-4 w-4" data-arrow aria-hidden="true" />
            </a>
          </div>

          <dl className="mt-10 grid gap-x-8 gap-y-5 border-t border-slate-800 pt-7 sm:grid-cols-2 lg:grid-cols-4">
            {meta.map((item) => (
              <div key={item.label}>
                <dt className="eyebrow">{item.label}</dt>
                <dd className="mt-1.5 text-[14px] leading-snug text-slate-300">{item.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </header>

      {/* Body */}
      <div className="mx-auto max-w-site px-5 py-14 sm:px-8 sm:py-16">
        {/* Mobile / tablet TOC */}
        <nav aria-label="On this page" className="no-print mb-12 lg:hidden">
          <p className="eyebrow mb-3">On this page</p>
          <ul className="scroll-x -mx-1 flex gap-2 px-1 pb-2">
            {toc.map((item) => (
              <li key={item.href} className="shrink-0">
                <a
                  href={item.href}
                  className="inline-flex items-center rounded-full border border-slate-800 bg-slate-800/40 px-3.5 py-2 text-[12.5px] font-medium text-slate-300 transition-colors hover:border-teal/60 hover:text-teal"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="grid gap-12 lg:grid-cols-[230px_minmax(0,1fr)] lg:gap-14">
          {/* Desktop TOC */}
          <aside className="no-print hidden lg:block">
            <nav aria-label="On this page" className="sticky top-24">
              <p className="eyebrow">On this page</p>
              <ul className="mt-4 space-y-1 border-l border-slate-800">
                {toc.map((item) => (
                  <li key={item.href}>
                    <a
                      href={item.href}
                      className="-ml-px block border-l-2 border-transparent py-1.5 pl-4 text-[13.5px] text-slate-400 transition-colors hover:border-teal hover:text-slate-100"
                    >
                      {item.label}
                    </a>
                    {item.children ? (
                      <ul className="mb-2 space-y-0.5">
                        {item.children.map((child) => (
                          <li key={child.href}>
                            <a
                              href={child.href}
                              className="-ml-px block border-l-2 border-transparent py-[5px] pl-7 font-mono text-[11.5px] leading-snug text-slate-400 transition-colors hover:border-teal hover:text-slate-100"
                            >
                              {child.label}
                            </a>
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </li>
                ))}
              </ul>

              <div className="mt-8 rounded-xl border border-slate-800 bg-slate-800/40 p-4">
                <p className="flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-[0.14em] text-slate-400">
                  <CircleDot className="h-3 w-3 text-teal" aria-hidden="true" />
                  Runs in this tab
                </p>
                <p className="mt-2 text-[13px] leading-relaxed text-slate-400">
                  Everything described here is the live component on <code>/lab</code> — not a
                  mockup or a screen recording. No account, no API keys.
                </p>
                <Link href="/lab" className="arrow-link mt-3 !text-[13px]">
                  <FlaskConical className="h-3.5 w-3.5" aria-hidden="true" />
                  Open /lab
                </Link>
              </div>
            </nav>
          </aside>

          {/* Article */}
          <article className="prose-case min-w-0 max-w-none">
            <h2 id="overview">Overview</h2>
            <p>
              A recording can show that a drawer opens; it cannot show what happens after eight Tab
              presses, or what a list does when you shuffle it at 1000 ms, or whether the tabs still
              work when animation is switched off. So the second project on this portfolio is not a
              video. It is a route — <Link href="/lab">/lab</Link> — with eight small labs that run
              client-side, share one control bar, and let you change the parameters that usually stay
              hard-coded.
            </p>
            <p>
              Most of the patterns come straight out of LOCATE&apos;s storefront: optimistic cart
              writes, the debounced catalog hook with its sequence guard, the cart drawer, and the
              reduced-motion handling. The lab strips them of business logic so each behaviour can be
              triggered on demand, and adds the ones that are easier to judge side by side: a
              shared-layout tab indicator, a spring and a tween released at the same moment, and a
              toast queue with a pause button.
            </p>

            <Callout tone="note" title="Everything is real; the latency is simulated.">
              Labs 01 and 02 simulate a server with timers — no request leaves the browser. That is
              deliberate: the failure case (&ldquo;please fail&rdquo;) and the slow short query
              (&ldquo;sh&rdquo;) have to happen every time, not when the network feels like it. The
              keyboard, layout, motion and timer behaviour is the real implementation.
            </Callout>

            <Figure
              src="/screenshots/lab-overview.webp"
              alt="The Motion & Interaction Lab in its default dark theme: site header and sticky control bar with duration, distance, easing, reduced motion and light/dark controls above lab cards 01 optimistic save and 02 debounced search."
              width={1440}
              height={900}
              url="this portfolio — /lab"
              frame
              caption="The lab in its default dark theme at 1440×900: sticky control bar, lab 01 (optimistic save) and lab 02 (debounced search with request log)."
            />

            <div className="not-prose my-8 overflow-x-auto rounded-xl border border-slate-800 bg-slate-800/40">
              <table className="w-full min-w-[720px] border-collapse text-left text-[13.5px]">
                <thead>
                  <tr className="border-b border-slate-800 bg-slate-950/40 font-mono text-[10.5px] uppercase tracking-[0.12em] text-slate-400">
                    <th scope="col" className="px-4 py-3 font-medium">Lab</th>
                    <th scope="col" className="px-4 py-3 font-medium">Pattern</th>
                    <th scope="col" className="px-4 py-3 font-medium">Try this</th>
                    <th scope="col" className="px-4 py-3 font-medium">Seen in</th>
                  </tr>
                </thead>
                <tbody>
                  {labIndex.map((row) => (
                    <tr key={row.index} className="border-b border-slate-800 last:border-0 align-top">
                      <td className="px-4 py-3.5">
                        <span className="mr-2 font-mono text-[11px] font-medium text-teal">{row.index}</span>
                        <span className="font-medium text-slate-100">{row.name}</span>
                      </td>
                      <td className="px-4 py-3.5 text-slate-400">{row.pattern}</td>
                      <td className="px-4 py-3.5 text-slate-400">{row.note}</td>
                      <td className="px-4 py-3.5 text-slate-400">{row.where}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <h2 id="labs">The labs, decision by decision</h2>
            <p>
              Seven cards, one per engineering decision; labs 03, 05 and 06 share the layout-and-motion
              card. Each follows the same format as the LOCATE case study — <strong>Problem →
              Decision → Tradeoff → Evidence</strong> — and the code excerpts are copied from{" "}
              <code>components/lab/motion-lab.tsx</code> in this repository.
            </p>

            <EngineeringCard
              id="controls"
              index="M-01"
              title="One control bar owns every transition"
              tags={["Typed settings", "Framer Motion", "Tailwind v4"]}
              problem={
                <>
                  Motion parameters scattered as magic numbers across components are impossible to
                  judge: you cannot tell whether 320 ms or 600 ms feels right, whether 12 px is too
                  far, or how the same curve reads in light and dark. Reduced motion and theming are
                  usually bolted on afterwards, so individual demos quietly ignore them.
                </>
              }
              decision={
                <>
                  A single <code>Settings</code> object — duration (120–1000 ms, step 20), distance
                  (0–32 px, step 2), easing (<code>expo</code>, <code>standard</code>,{" "}
                  <code>spring</code>), a reduced-motion switch and a light/dark theme — is held once
                  in <code>MotionLab</code> and passed to every lab as props. Two helpers turn it into
                  Framer Motion transitions: <code>motionTransition()</code> for transforms and
                  layout, and <code>fadeTransition()</code> for opacity. A complete palette object
                  per theme keeps every class name literal so Tailwind can see it.
                </>
              }
              tradeoff={
                <>
                  Because Tailwind only generates classes it can find in source, the palette has to
                  be an object of complete class strings rather than computed names — verbose, but
                  safe under the v4 scanner. The lab theme is local to <code>/lab</code> instead of a
                  site-wide dark mode, and each lab keeps its own small Reset so that changing the
                  global duration never wipes your place in another demo.
                </>
              }
              evidence={
                <>
                  <code>components/lab/motion-lab.tsx</code> — <code>DEFAULTS</code>,{" "}
                  <code>CUBIC</code>, <code>motionTransition()</code>, <code>fadeTransition()</code>,{" "}
                  <code>PALETTE</code>, and the control bar inside <code>MotionLab()</code>. Range
                  inputs expose <code>aria-valuetext</code> in milliseconds and pixels.
                </>
              }
            >
              <CodeBlock>
                <code className="language-ts">{TRANSITION_SNIPPET}</code>
              </CodeBlock>
              <p className="!mb-0 !mt-0 text-[13px] leading-relaxed text-slate-400">
                Every tween in the lab is derived from these two functions. Choosing{" "}
                <code>spring</code> as the global easing gives tween lanes the{" "}
                <code>standard</code> curve and moves transform-based motion to a spring (stiffness
                240, damping 24); lab 06 keeps its own spring parameters so the comparison stays
                physical.
              </p>
            </EngineeringCard>

            <EngineeringCard
              id="optimistic"
              index="M-02"
              title="Optimistic save with a rollback snapshot"
              tags={["useState", "useRef", "aria-live"]}
              problem={
                <>
                  An optimistic update is easy to show when it succeeds. The hard part is failure:
                  the screen must return to the last value the server accepted, without overwriting
                  whatever the person is typing in the meantime, and a screen-reader user needs to
                  hear both the optimistic state and the rollback.
                </>
              }
              decision={
                <>
                  Three values are kept apart: <code>serverValue</code>, the controlled{" "}
                  <code>draft</code> input, and <code>shown</code> (what the UI currently displays).{" "}
                  <code>save()</code> snapshots <code>shown</code>, sets the optimistic value
                  immediately, and waits 1.5 s of simulated latency. Text containing &ldquo;fail&rdquo;
                  rejects: <code>shown</code> returns to the snapshot while the input keeps the
                  user&apos;s draft. An <code>attempt</code> ref makes late timers harmless after a
                  reset. The status line is a <code>role=&quot;status&quot;</code> region with{" "}
                  <code>aria-live=&quot;polite&quot;</code>, so each phase change is announced with
                  the values involved.
                </>
              }
              tradeoff={
                <>
                  Only one save can be in flight — the button is disabled while pending — which keeps
                  the rollback target unambiguous (the snapshot always equals what the server has).
                  A real queue would need per-attempt snapshots and ordering. Latency is a timer, not
                  fetch with <code>AbortController</code>: fine for a reproducible demo, but it does
                  not exercise the network layer.
                </>
              }
              evidence={
                <>
                  Lab 01 on <Link href="/lab">/lab</Link>, <code>OptimisticLab</code> in{" "}
                  <code>motion-lab.tsx</code>. During the scripted verification pass the pending line
                  read &ldquo;Saving ‘Draft v2’ · snapshot kept: ‘Draft v1’&rdquo;, the accepted line
                  &ldquo;Accepted. Server and UI both show ‘Draft v2’.&rdquo;, and saving{" "}
                  <em>please fail</em> rolled back to &ldquo;Draft v2&rdquo; with the draft still in
                  the input.
                </>
              }
            >
              <CodeBlock>
                <code className="language-tsx">{OPTIMISTIC_SNIPPET}</code>
              </CodeBlock>
            </EngineeringCard>

            <EngineeringCard
              id="race"
              index="M-03"
              title="Debounced search with a stale-response guard"
              tags={["Sequence ref", "Debounce", "Simulated latency"]}
              problem={
                <>
                  When every keystroke can start a request, an older, slower reply can land after a
                  newer one and overwrite the results grid. It is the same failure mode{" "}
                  <Link href="/work/locate#search">LOCATE&apos;s catalog hook</Link> guards against —
                  and it is almost impossible to demonstrate on a fast local network unless the
                  latency is controlled.
                </>
              }
              decision={
                <>
                  Queries wait 300 ms before &ldquo;sending&rdquo;. Each request takes an id from{" "}
                  <code>++seq.current</code>; queries of three characters or fewer reply in 1400 ms
                  and longer ones in 350 ms, so typing <strong>sh</strong>, pausing, then finishing{" "}
                  <strong>shirt</strong> makes the short query&apos;s reply arrive late. When it
                  does, <code>seq.current !== id</code> marks it stale and it is dropped. The
                  &ldquo;Stale-response guard&rdquo; switch flips a ref that is read at reply time, so
                  turning it off lets the same sequence overwrite the newer results — the bug and the
                  fix from one control. A four-line request log narrates each send, apply and
                  rejection.
                </>
              }
              tradeoff={
                <>
                  Stale requests are not aborted; they finish and are ignored, which is the same
                  trade LOCATE makes (no <code>AbortController</code> plumbing) and costs a little
                  wasted work. The guard is exposed as a switch purely for demonstration — a
                  production hook would not ship an off button — and the timers make the race
                  deterministic rather than realistic.
                </>
              }
              evidence={
                <>
                  Lab 02, <code>SearchLab</code>. Verified in the browser pass: guard off produced
                  &ldquo;1 result for ‘sh’&rdquo;; guard on kept &ldquo;1 result for ‘shirt’&rdquo;
                  and logged &ldquo;#4 ✕ ignored — #5 is newer&rdquo;.
                </>
              }
            >
              <CodeBlock>
                <code className="language-tsx">{SEARCH_SNIPPET}</code>
              </CodeBlock>
              <p className="!mb-0 !mt-0 text-[13px] leading-relaxed text-slate-400">
                Condensed from <code>SearchLab</code> for length — the in-page log lines and the
                pending-state counters are omitted.
              </p>
            </EngineeringCard>

            <EngineeringCard
              id="focus"
              index="M-04"
              title="A drawer that traps focus, closes on Escape and gives focus back"
              tags={["role=dialog", "Keyboard", "AnimatePresence"]}
              problem={
                <>
                  Animated drawers routinely fail the keyboard contract: focus stays on the page
                  behind the overlay, Tab walks out of the panel, Escape does nothing, and closing
                  drops focus to the document body so the next Tab starts from the top of the page.
                  Motion makes it worse when a panel is unmounted before focus is restored.
                </>
              }
              decision={
                <>
                  The trigger is a real button with <code>aria-haspopup=&quot;dialog&quot;</code>{" "}
                  and <code>aria-expanded</code>. Opening moves focus to the Close button (marked{" "}
                  <code>data-autofocus</code>). A document-level keydown listener handles Escape and
                  wraps Tab: it collects the panel&apos;s focusable elements, filters to the visible
                  ones, and sends focus from the last element to the first — or from the first to the
                  last on Shift+Tab. The panel is a <code>role=&quot;dialog&quot;</code> with{" "}
                  <code>aria-modal=&quot;true&quot;</code> and <code>aria-labelledby</code>; the
                  overlay closes on click; <code>AnimatePresence</code> runs the exit slide; and the
                  effect cleanup restores focus to the trigger after closing. With reduced motion
                  the panel fades instead of sliding (x stays 0).
                </>
              }
              tradeoff={
                <>
                  This is a hand-rolled trap rather than native <code>&lt;dialog&gt;</code> or a
                  focus-trap library: it keeps the lab dependency-free and every rule readable, but
                  it does not make the rest of the page inert and it does not handle nested dialogs.
                  The panel is also absolutely positioned inside its lab stage rather than portalled
                  to the body. In a real storefront drawer I would reach for native{" "}
                  <code>&lt;dialog&gt;</code> plus <code>showModal()</code>, or add{" "}
                  <code>inert</code> to the background.
                </>
              }
              evidence={
                <>
                  Lab 04, <code>DrawerLab</code>. In the keyboard pass, focus landed on &ldquo;Close
                  bag drawer&rdquo; on open, stayed inside the dialog across 8 Tab and 4 Shift+Tab
                  presses, Escape closed it, and focus returned to &ldquo;Open bag drawer&rdquo;.
                </>
              }
            >
              <CodeBlock>
                <code className="language-tsx">{DRAWER_SNIPPET}</code>
              </CodeBlock>
              <Figure
                src="/screenshots/lab-drawer.webp"
                alt="Lab 04 in dark theme with the bag drawer open over the lab card: a Close button, three bag items with EGP prices, Continue to checkout and Keep shopping."
                width={1440}
                height={900}
                className="!mb-0"
                caption="Lab 04 with the drawer open in dark theme. The trigger sits in the page underneath; the overlay is click-to-close and the status line reports where focus moved."
              />
            </EngineeringCard>

            <EngineeringCard
              id="layout"
              index="M-05"
              title="Stagger, shared-layout tabs and two transition models"
              tags={["layout", "layoutId", "ResizeObserver"]}
              problem={
                <>
                  Three everyday layout problems: a list that should enter one item after another and
                  reorder smoothly; a tab indicator that should travel as one object rather than
                  blink between two; and a way to feel the difference between a physical spring and a
                  timed curve covering the same distance.
                </>
              }
              decision={
                <>
                  <strong>03 — staggered list.</strong> Items enter from the global distance; each
                  one&apos;s delay is <code>index × 55 ms</code> (zero when reduced), and{" "}
                  <code>layout</code> on the list and items lets Framer project positions after a
                  shuffle — no CSS transitions involved. <strong>05 — tabs.</strong> A roving{" "}
                  <code>tabIndex</code> keeps only the active tab in the tab order; ArrowLeft,
                  ArrowRight, Home and End move selection and focus; the selected pill is one{" "}
                  <code>motion.span</code> with a shared <code>layoutId</code>; panels are keyed
                  under <code>AnimatePresence mode=&quot;wait&quot;</code> and shift by the global
                  distance. <strong>06 — spring vs tween.</strong> One <code>ResizeObserver</code>{" "}
                  measures the lane so travel is <code>width − 36 px</code>; the spring lane uses{" "}
                  <code>stiffness 170, damping 16, mass 0.9</code> while the tween lane uses the
                  global duration and curve.
                </>
              }
              tradeoff={
                <>
                  Layout animations measure DOM boxes, so they cost more than transform-only motion.
                  That is fine for six list rows or three tabs and would not be for a long table.
                  Only the spring lane is observed because both lanes share a width, and each tab
                  group scopes its <code>layoutId</code> with <code>useId</code> so two groups could
                  never trade pills. Tab content uses <code>mode=&quot;wait&quot;</code> — one panel
                  leaves before the next enters — which avoids overlap at the cost of a brief gap at
                  long durations.
                </>
              }
              evidence={
                <>
                  Labs 03, 05 and 06 in <code>motion-lab.tsx</code> — <code>StaggerLab</code>,{" "}
                  <code>TabsLab</code>, <code>SpringTweenLab</code>. In the keyboard pass, ArrowRight
                  selected &ldquo;Details&rdquo; and End selected and focused &ldquo;Notes&rdquo;; the
                  spring/tween button toggled to &ldquo;Send back&rdquo; and returned both dots.
                </>
              }
            >
              <CodeBlock>
                <code className="language-tsx">{TABS_SNIPPET}</code>
              </CodeBlock>
              <div className="mt-6 grid gap-5 sm:grid-cols-2">
                <Figure
                  src="/screenshots/lab-tabs.webp"
                  alt="Lab 05 in dark theme: a three-tab pill control with Details selected, showing the Details panel text and a three-item checklist."
                  width={508}
                  height={528}
                  sizes="(min-width: 640px) 250px, 92vw"
                  className="!my-0"
                  caption="Lab 05 after selecting the middle tab — the pill is a single element that moved with layoutId."
                />
                <Figure
                  src="/screenshots/lab-toasts.webp"
                  alt="Lab 08 in dark theme: two stacked toast notifications, a Send a toast button, Resume and Clear all, and the label Paused · 2 visible."
                  width={508}
                  height={609}
                  sizes="(min-width: 640px) 250px, 92vw"
                  className="!my-0"
                  caption="Lab 08 paused with two toasts in flight — each keeps its own remaining time (see M-07)."
                />
              </div>
            </EngineeringCard>

            <EngineeringCard
              id="reduced"
              index="M-06"
              title="Reduced motion is a state, not a stylesheet afterthought"
              tags={["prefers-reduced-motion", "matchMedia", "useReducedMotion"]}
              problem={
                <>
                  A blanket CSS rule such as <code>motion-reduce:transition-none</code> misses
                  JavaScript-driven transforms entirely, and a manual &ldquo;simulate reduced
                  motion&rdquo; switch usually only affects the one demo it lives in. People also
                  need a way to check the reduced experience without changing an OS setting.
                </>
              }
              decision={
                <>
                  <code>reduce</code> is the OR of three sources: the manual switch, a live{" "}
                  <code>matchMedia(&quot;(prefers-reduced-motion: reduce)&quot;)</code> listener, and
                  Framer&apos;s <code>useReducedMotion()</code>. When it is true every helper returns
                  zero duration: transforms are skipped, layout animations collapse, exits become
                  opacity fades, and the stagger step becomes 0. Opacity-only fades still run (capped
                  at 360 ms) so content appears and disappears without travel. Lab 07&apos;s status
                  line reports the transition actually used — &ldquo;opacity only, 0 ms. Transforms
                  skipped&rdquo; — and when the system preference is on, the manual switch is disabled
                  and labelled accordingly.
                </>
              }
              tradeoff={
                <>
                  Zero-duration transitions still run the enter/exit lifecycle, which keeps{" "}
                  <code>AnimatePresence</code> behaviour consistent, and the manual switch is not
                  persisted across visits because it is meant to simulate an OS preference rather
                  than become a user setting. The site&apos;s own reveal-on-scroll wrapper uses{" "}
                  <code>motion-reduce:</code> utilities and a reduced-motion media query in CSS, so
                  the preference is honoured before this component even hydrates.
                </>
              }
              evidence={
                <>
                  <code>MotionLab()</code> (reduce derivation) and <code>ReducedMotionLab</code>.
                  Verified: toggling the switch read <code>aria-checked=&quot;true&quot;</code> and
                  surfaced the &ldquo;Reduced motion simulated&rdquo; notice. The{" "}
                  <Link href="/work/locate#quality">LOCATE quality notes</Link> cover the same
                  principle in the storefront.
                </>
              }
            >
              <CodeBlock>
                <code className="language-tsx">{REDUCED_SNIPPET}</code>
              </CodeBlock>
            </EngineeringCard>

            <EngineeringCard
              id="toasts"
              index="M-07"
              title="A pausable toast queue with remaining-time timers"
              tags={["AnimatePresence", "popLayout", "aria-live"]}
              problem={
                <>
                  Auto-dismissing toasts vanish while they are being read, and a naive{" "}
                  <code>setTimeout</code> cannot pause: clearing the timer loses how much time was
                  left, and restarting it gives every toast a fresh 3.6 seconds. Stacking several
                  toasts also needs the remaining ones to move without jumping.
                </>
              }
              decision={
                <>
                  Every toast owns two refs: <code>remaining</code> (starting at 3600 ms) and{" "}
                  <code>startedAt</code>. While not paused, an effect records the start time and
                  schedules dismissal after <code>remaining.current</code>. Its cleanup clears the
                  timer and subtracts the elapsed slice from <code>remaining</code> — so pausing
                  freezes each countdown mid-flight and resuming schedules only what is left. At most
                  three toasts are visible (<code>slice(-3)</code>); entering, reflowing and exiting
                  items use <code>layout</code> with <code>AnimatePresence mode=&quot;popLayout&quot;</code>.
                  The list is an <code>aria-live=&quot;polite&quot;</code> region labelled
                  &ldquo;Notifications&rdquo;, Pause exposes <code>aria-pressed</code>, and each close
                  button names its toast in <code>aria-label</code>.
                </>
              }
              tradeoff={
                <>
                  Countdowns pause only through the explicit Pause button, not on hover or focus —
                  the kind of detail I would add in a production toast provider. The queue keeps the
                  last three and drops older ones when more are sent. One timer per toast is simple
                  and accurate at this size; a provider broadcasting dozens of notifications would
                  centralise scheduling instead.
                </>
              }
              evidence={
                <>
                  Lab 08, <code>ToastLab</code> and <code>Toast</code>. Scripted pass: two toasts were
                  still visible after 4.2 s paused, still two 1.2 s after resuming, and zero after
                  the remaining TTL elapsed.
                </>
              }
            >
              <CodeBlock>
                <code className="language-tsx">{TOAST_SNIPPET}</code>
              </CodeBlock>
            </EngineeringCard>

            {/* ------------------------------------------------------------------ */}
            <h2 id="a11y">Accessibility contract</h2>
            <p>
              Keyboard and screen-reader behaviour are part of each lab rather than a later audit
              pass. These are the rules the component follows and where to see them:
            </p>
            <div className="not-prose my-8 overflow-x-auto rounded-xl border border-slate-800 bg-slate-800/40">
              <table className="w-full min-w-[680px] border-collapse text-left text-[13.5px]">
                <thead>
                  <tr className="border-b border-slate-800 bg-slate-950/40 font-mono text-[10.5px] uppercase tracking-[0.12em] text-slate-400">
                    <th scope="col" className="px-4 py-3 font-medium">Commitment</th>
                    <th scope="col" className="px-4 py-3 font-medium">How it is met</th>
                    <th scope="col" className="px-4 py-3 font-medium">Where</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    [
                      "Keyboard operable",
                      "Every control is a native button, range input, select or link. Tabs use a roving tabIndex with ArrowLeft/Right, Home and End; the drawer traps Tab and Shift+Tab and closes on Escape.",
                      "Labs 04, 05; control bar",
                    ],
                    [
                      "Focus is visible and managed",
                      "Teal focus-visible outline and border on inputs; focus moves into the drawer on open, back to the trigger on close; the tab panel is focusable.",
                      "Labs 04, 05",
                    ],
                    [
                      "State is announced",
                      "role=\"status\" + aria-live=\"polite\" lines for save phase, drawer focus log and effective transition; the toast list is aria-live=\"polite\"; switches expose role=\"switch\" + aria-checked; Pause uses aria-pressed.",
                      "Labs 01, 04, 07, 08",
                    ],
                    [
                      "Names for controls",
                      "Icon-only close buttons carry aria-label (\"Close bag drawer\", \"Dismiss notification: …\"); sliders expose aria-valuetext; decorative icons are aria-hidden.",
                      "Throughout",
                    ],
                    [
                      "Tabs pattern wired both ways",
                      "role=\"tablist\" / role=\"tab\" / role=\"tabpanel\", aria-selected, aria-controls and aria-labelledby, generated ids from useId.",
                      "Lab 05",
                    ],
                    [
                      "Motion can be turned off",
                      "OS preference via matchMedia + useReducedMotion, plus a manual switch; transforms are zeroed and exits fall back to opacity.",
                      "Every lab; lab 07 reports it",
                    ],
                    [
                      "No state by colour alone",
                      "Status lines change text as well as tone; switches say on/off in text; the active tab changes label colour and aria-selected.",
                      "Labs 01, 04, 05, 07, 08",
                    ],
                    [
                      "Target size",
                      "Interactive controls are 32–44 px tall, above the 24 px minimum of WCAG 2.2 AA (2.5.8).",
                      "Throughout",
                    ],
                  ].map(([commitment, how, where]) => (
                    <tr key={commitment} className="border-b border-slate-800 align-top last:border-0">
                      <td className="px-4 py-3.5 font-medium text-slate-100">{commitment}</td>
                      <td className="px-4 py-3.5 text-slate-400">{how}</td>
                      <td className="px-4 py-3.5 font-mono text-[11.5px] text-slate-400">{where}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <Callout tone="limit" title="What is not verified yet">
              The checks above were run in Chrome with a scripted Playwright pass on 22 December 2026
              — keyboard, focus, timers and console health. There is no committed automated test suite
              and no recorded manual screen-reader pass (NVDA or VoiceOver) yet. Both are on the
              launch checklist rather than claimed as done. The first pass also caught a real layout
              bug at 390 px — the optimistic-save input collapsed inside a column flex container — now
              fixed by switching to <code>sm:flex-1</code> with a full-width mobile input.
            </Callout>

            {/* ------------------------------------------------------------------ */}
            <h2 id="build">Build notes: how this site is put together</h2>
            <p>
              The lab is not a separate app with its own deployment. It is a route in this portfolio,
              built with the same stack and tokens as everything around it, so the interaction
              decisions and the engineering behind the site can be inspected together.
            </p>

            <div className="not-prose my-8 overflow-x-auto rounded-xl border border-slate-800 bg-slate-800/40">
              <table className="w-full min-w-[680px] border-collapse text-left text-[13.5px]">
                <thead>
                  <tr className="border-b border-slate-800 bg-slate-950/40 font-mono text-[10.5px] uppercase tracking-[0.12em] text-slate-400">
                    <th scope="col" className="px-4 py-3 font-medium">Concern</th>
                    <th scope="col" className="px-4 py-3 font-medium">Choice</th>
                    <th scope="col" className="px-4 py-3 font-medium">Where in the repo</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    [
                      "Framework & routing",
                      "Next.js 16.5 App Router. /lab is a server component page that exports its own metadata and renders the client lab component; /work/locate is a separate route rendering an MDX file; /work/motion-lab is this page.",
                      "app/lab/page.tsx, app/work/*, app/layout.tsx",
                    ],
                    [
                      "Language",
                      "TypeScript in strict mode throughout: typed Settings and palette objects, discriminated easing keys, explicit event types on keyboard handlers, and no any in the lab.",
                      "tsconfig.json, components/lab/motion-lab.tsx",
                    ],
                    [
                      "State",
                      "One client component holds the shared Settings; every other piece of state lives inside its lab with useState and refs. No state library, no global store, no animation config file.",
                      "components/lab/motion-lab.tsx",
                    ],
                    [
                      "Motion",
                      "Framer Motion 15: motion, AnimatePresence, layout and layoutId, useReducedMotion. The site adds CSS-only reduced-motion rules and an IntersectionObserver reveal wrapper with a no-JS fallback.",
                      "components/reveal.tsx, app/globals.css",
                    ],
                    [
                      "Styling",
                      "Tailwind CSS v4 with tokens declared in @theme (ink, paper, navy, teal, cobalt, line, muted); custom utilities for buttons, cards and long-form prose; Geist Sans and Geist Mono loaded through next/font. Dark navy + teal pages (homepage, lab, case studies, header/footer) and light pages (about, résumé) share the same tokens.",
                      "app/globals.css, app/layout.tsx",
                    ],
                    [
                      "Content",
                      "Long-form LOCATE case study in MDX (@next/mdx + remark-gfm + rehype-slug) with custom components for engineering cards, screenshot tabs and the chaptered video player; this lab page and the homepage use typed TSX because they need props, tables and client state.",
                      "content/work/locate.mdx, mdx-components.tsx, app/page.tsx",
                    ],
                    [
                      "SEO & metadata",
                      "Metadata API with canonical URLs, title templates and OpenGraph/Twitter cards; a dynamic opengraph-image route (next/og); sitemap.ts and robots.ts; Person and WebSite JSON-LD.",
                      "app/layout.tsx, app/opengraph-image.tsx, app/sitemap.ts, app/robots.ts",
                    ],
                    [
                      "Deployment & analytics",
                      "Built for Vercel with Vercel Analytics mounted once in the root layout. NEXT_PUBLIC_SITE_URL overrides the metadata base; .env.example documents it and .env* files are gitignored.",
                      "app/layout.tsx, .env.example, .gitignore",
                    ],
                    [
                      "Repository workflow",
                      "A single git repository with small, real commits. Every change is gated on the same three checks before it is committed: tsc --noEmit, eslint, and next build. Media in public/ is generated from real captures, never stock art.",
                      "package.json scripts, public/screenshots, public/demo",
                    ],
                  ].map(([concern, choice, where]) => (
                    <tr key={concern} className="border-b border-slate-800 align-top last:border-0">
                      <td className="px-4 py-3.5 font-medium text-slate-100">{concern}</td>
                      <td className="px-4 py-3.5 text-slate-400">{choice}</td>
                      <td className="px-4 py-3.5 font-mono text-[11.5px] leading-relaxed text-slate-400">{where}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <p>
              A note on size: <code>components/lab/motion-lab.tsx</code> is one file of roughly 1,360
              lines. That is a deliberate trade for this project — the shared settings and palette
              stay visible in one place while the labs are small — but it is the first thing I would
              split if the lab grew. The test harness used during the build is Playwright, already a
              dev dependency for screenshots and video capture.
            </p>

            {/* ------------------------------------------------------------------ */}
            <h2 id="tradeoffs">Tradeoffs and what I&apos;d change</h2>
            <ul>
              <li>
                <strong>Simulated network, not a mock server.</strong> Timers make the optimistic and
                race labs reproducible offline, but they do not exercise fetch, aborts or error
                bodies. If lab 03 grew, I would add a small request layer with{" "}
                <code>AbortController</code> and keep a latency dial on top of it.
              </li>
              <li>
                <strong>Hand-rolled dialog mechanics.</strong> The focus trap in lab 04 is explicit
                and dependency-free, but the background is not <code>inert</code> and the panel is
                not portalled. Native <code>&lt;dialog&gt;</code> with <code>showModal()</code>{" "}
                would give the browser&apos;s top layer and inertness for free in a real product.
              </li>
              <li>
                <strong>Verification lives outside the repo.</strong> The scripted Chrome pass is how
                the interaction claims on this page were checked, but it is not committed and does
                not run in CI. Turning it into a Playwright test suite (with an axe pass) is the
                highest-value next step.
              </li>
              <li>
                <strong>One large client component.</strong> Fine at eight labs; splitting each lab
                into its own module and moving the palette into shared tokens would make the file
                easier to review as the set grows.
              </li>
              <li>
                <strong>No screen-reader recording yet.</strong> ARIA wiring and live regions are in
                place and checked in the accessibility tree, but a manual NVDA or VoiceOver session
                has not been done — so I do not claim it.
              </li>
              <li>
                <strong>The lab theme is local.</strong> The light/dark switch exercises the lab&apos;s
                own palette and contrast on <code>/lab</code>; the site&apos;s navy/teal vs. light
                surfaces are fixed per route rather than a site-wide user toggle.
              </li>
            </ul>

            {/* ------------------------------------------------------------------ */}
            <h2 id="results">Try it, then verify it yourself</h2>
            <p>
              Nothing on this page needs to be taken on trust. Open{" "}
              <Link href="/lab">/lab</Link>, pick any lab, and run the checks below — they are the
              same ones from the scripted pass on 22 December 2026, written as expectations rather
              than scores.
            </p>

            <div className="not-prose my-8 overflow-x-auto rounded-xl border border-slate-800 bg-slate-800/40">
              <table className="w-full min-w-[720px] border-collapse text-left text-[13.5px]">
                <thead>
                  <tr className="border-b border-slate-800 bg-slate-950/40 font-mono text-[10.5px] uppercase tracking-[0.12em] text-slate-400">
                    <th scope="col" className="px-4 py-3 font-medium">Check</th>
                    <th scope="col" className="px-4 py-3 font-medium">Expected</th>
                    <th scope="col" className="px-4 py-3 font-medium">Observed</th>
                  </tr>
                </thead>
                <tbody>
                  {verification.map((row) => (
                    <tr key={row.check} className="border-b border-slate-800 align-top last:border-0">
                      <td className="px-4 py-3.5 font-medium text-slate-100">{row.check}</td>
                      <td className="px-4 py-3.5 text-slate-400">{row.expected}</td>
                      <td className="px-4 py-3.5 text-slate-400">{row.observed}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <Figure
              src="/screenshots/lab-light.webp"
              alt="The /lab route after switching the lab theme to light: the navy hero and header stay dark while the control bar and lab cards use the original light palette, with the Light button active and white cards below."
              width={1440}
              height={900}
              url="this portfolio — /lab (light theme)"
              frame
              caption="Light is still one click away: theme lives in the shared Settings object, so the light toggle restores the original light palette for the control bar and every lab while the route chrome stays navy."
            />

            <div className="not-prose my-10 flex flex-col gap-5 rounded-2xl border border-slate-800 bg-slate-800/40 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
              <div>
                <p className="eyebrow">Links</p>
                <p className="mt-2 max-w-[46ch] text-[1.05rem] font-medium leading-snug tracking-[-0.015em] text-slate-100">
                  The lab is live on this site. The flagship case study shows the same decisions
                  inside a full commerce product.
                </p>
              </div>
              <div className="flex shrink-0 flex-wrap gap-3">
                <Link href="/lab" className="btn btn-teal">
                  <FlaskConical className="h-4 w-4" aria-hidden="true" />
                  Open Motion Lab
                </Link>
                <Link href="/work/locate" className="btn btn-teal-outline">
                  LOCATE case study
                  <ArrowRight className="h-4 w-4" data-arrow aria-hidden="true" />
                </Link>
              </div>
            </div>

            <p>
              Questions about a specific lab, or want the walkthrough live?{" "}
              <a href="mailto:mohanadelalfy@gmail.com?subject=Motion%20Lab%20question">
                <Mail className="mr-1 inline h-3.5 w-3.5" aria-hidden="true" />
                Email me
              </a>{" "}
              or find me on{" "}
              <a href="https://github.com/moalfy7" target="_blank" rel="noopener noreferrer">
                GitHub <ArrowUpRight className="inline h-3 w-3" aria-hidden="true" />
              </a>
              . Source for this portfolio is shared on request until the repository is published.
            </p>
          </article>
        </div>

        {/* Footer nav */}
        <div className="mt-20 flex flex-col gap-5 rounded-2xl border border-slate-800 bg-slate-800/40 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
          <div>
            <p className="eyebrow">Previous</p>
            <p className="mt-2 max-w-[46ch] text-[1.05rem] font-medium leading-snug tracking-[-0.015em] text-slate-100">
              LOCATE — a multi-brand fashion marketplace with three portals, 63 API endpoints and a
              15-table schema.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-3">
            <Link href="/work/locate" className="btn btn-teal">
              Read LOCATE case study
              <ArrowRight className="h-4 w-4" data-arrow aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
