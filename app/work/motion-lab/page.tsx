import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Play } from "lucide-react";
import { ogImage } from "@/lib/site";

const description =
  "A quick overview of the Motion & Interaction Lab: eight small, keyboard-operable UI labs, how they work and the technologies used.";
const ogTitle = "Motion & Interaction Lab — case study";

export const metadata: Metadata = {
  title: "Motion & Interaction Lab — case study",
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
  { label: "Runtime", value: "Next.js 16.5 · React 19.3 · Framer Motion 15 · Tailwind CSS v4" },
  { label: "Surface", value: "8 live labs · 1 sticky control bar · runs at /lab" },
];

const labs = [
  {
    name: "Optimistic save with rollback",
    body: "Updates the UI immediately, keeps the previous value as a snapshot, and restores it when the simulated request fails.",
  },
  {
    name: "Debounced search with a stale-response guard",
    body: "Waits for typing to settle, then drops late replies from older queries so a slow response can never overwrite newer results.",
  },
  {
    name: "Staggered entrance and shared-layout reorder",
    body: "Items enter one after another and smoothly reorder when the list is shuffled, using Framer Motion layout animations.",
  },
  {
    name: "Drawer with a focus trap",
    body: "Tab and Shift+Tab stay inside the open drawer, Escape closes it, and focus returns to the trigger.",
  },
  {
    name: "Tabs with a shared-layout indicator",
    body: "One indicator travels between tabs while arrow keys, Home and End move selection with the ARIA tabs pattern.",
  },
  {
    name: "Spring vs tween, side by side",
    body: "Two dots travel the same distance with different transition models so the feel can be compared directly.",
  },
  {
    name: "Reduced motion, honoured everywhere",
    body: "The OS preference and a manual switch zero out transforms and fall back to opacity across every lab.",
  },
  {
    name: "Pausable toast queue",
    body: "Each toast keeps its own remaining time; pausing freezes every countdown and resuming finishes only what is left.",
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
            Motion &amp; Interaction Lab: eight UI patterns you can try.
          </h1>
          <p className="mt-6 max-w-[64ch] text-pretty text-[17px] leading-[1.7] text-slate-400">
            A live route on this portfolio with eight small, keyboard-operable interaction labs.
            One shared control bar drives duration, distance, easing, reduced motion and the
            light/dark theme, so each behaviour can be tried instead of just described.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/lab" className="btn btn-teal">
              <Play className="h-3.5 w-3.5" fill="currentColor" aria-hidden="true" />
              Open the live lab
            </Link>
            <a href="#how-it-works" className="btn btn-teal-outline">
              How it works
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
      <div className="mx-auto max-w-4xl px-5 py-14 sm:px-8 sm:py-16">
        <article className="prose-case min-w-0 max-w-none">
          <h2 id="how-it-works">How it works</h2>
          <p>
            The lab lives at <Link href="/lab">/lab</Link> and runs entirely in the browser. The
            shared control bar feeds one settings object into every lab, and labs that need a
            server simulate latency with timers so failure and race cases happen reliably.
          </p>
          <ul>
            {labs.map((lab) => (
              <li key={lab.name}>
                <strong>{lab.name}.</strong> {lab.body}
              </li>
            ))}
          </ul>

          <h2 id="a11y">Accessibility notes</h2>
          <ul>
            <li>
              <strong>Keyboard first.</strong> Tabs follow the ARIA tabs pattern with roving
              tabIndex and Arrow/Home/End keys; the drawer traps Tab and Shift+Tab, closes on
              Escape and returns focus to its trigger.
            </li>
            <li>
              <strong>State is announced.</strong> Save status, drawer focus and the effective
              transition are exposed through polite live regions; switches expose{" "}
              <code>role=&quot;switch&quot;</code> and <code>aria-checked</code>.
            </li>
            <li>
              <strong>Motion can be turned off.</strong> The OS{" "}
              <code>prefers-reduced-motion</code> setting and a manual switch zero transforms and
              fall back to opacity.
            </li>
            <li>
              <strong>Not yet verified:</strong> keyboard, focus, timer and console checks were run
              in a scripted Chrome pass, but no manual screen-reader pass has been recorded yet.
            </li>
          </ul>

          <h2 id="stack">Technologies</h2>
          <ul>
            <li>
              <strong>Frontend:</strong> Next.js 16 (App Router), React 19, TypeScript, Framer
              Motion, Tailwind CSS v4
            </li>
            <li>
              <strong>Interaction:</strong> ARIA tabs, focus trapping, live regions, shared-layout
              animations, reduced-motion handling
            </li>
            <li>
              <strong>Verification:</strong> Playwright scripted browser pass in Chrome
            </li>
          </ul>
        </article>

        {/* Footer nav */}
        <div className="mt-16 flex flex-col gap-5 rounded-2xl border border-slate-800 bg-slate-800/40 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
          <div>
            <p className="eyebrow">Previous</p>
            <p className="mt-2 max-w-[46ch] text-[1.05rem] font-medium leading-snug tracking-[-0.015em] text-slate-100">
              LOCATE — a multi-brand marketplace with customer, brand and admin portals.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-3">
            <Link href="/work/locate" className="btn btn-teal">
              LOCATE case study
              <ArrowRight className="h-4 w-4" data-arrow aria-hidden="true" />
            </Link>
            <Link href="/lab" className="btn btn-teal-outline">
              Open the lab
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
