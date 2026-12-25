import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ogImage } from "@/lib/site";

const description =
  "Motion Lab: eight small interaction demos with the failure cases built in, one set of motion controls, and notes on keyboard and reduced-motion support.";
const ogTitle = "Motion Lab case study | Mohanad Alfy";

export const metadata: Metadata = {
  title: "Motion Lab case study",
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

const labs = [
  {
    name: "Optimistic save with rollback.",
    body: "The screen updates at once and keeps the previous value. If the fake request fails, the old value comes back.",
  },
  {
    name: "Search with a stale-reply guard.",
    body: "Waits for typing to settle, then ignores replies to older queries, so a slow answer can't overwrite a newer one.",
  },
  {
    name: "Staggered list and reorder.",
    body: "Items enter one after another and slide to their new places when the list is shuffled.",
  },
  {
    name: "Drawer with a focus trap.",
    body: "Tab and Shift+Tab stay inside, Escape closes it, and focus goes back to the button that opened it.",
  },
  {
    name: "Tabs with a moving indicator.",
    body: "One indicator travels between tabs. Arrow keys, Home and End follow the ARIA tabs pattern.",
  },
  {
    name: "Spring against tween.",
    body: "Two dots travel the same distance with different transition models, side by side.",
  },
  {
    name: "Reduced motion.",
    body: "The system setting and a manual switch both turn off transforms across every lab.",
  },
  {
    name: "Toasts that pause.",
    body: "Each toast keeps its own remaining time. Pause freezes every countdown and resume finishes only what was left.",
  },
];

export default function MotionLabCaseStudyPage() {
  return (
    <>
      <header className="mx-auto max-w-site px-4 pb-10 pt-8 sm:px-8 sm:pt-12">
        <nav aria-label="Breadcrumb" className="text-[15px]">
          <ol className="flex flex-wrap items-center gap-2 text-muted">
            <li>
              <Link href="/#work" className="link text-body">
                Work
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="text-ink">
              Motion Lab
            </li>
          </ol>
        </nav>
        <div className="mt-6 grid gap-6 lg:grid-cols-12 lg:items-end">
          <h1 className="display text-[clamp(3.25rem,11vw,6rem)] text-ink lg:col-span-7">Motion Lab</h1>
          <div className="lg:col-span-5 lg:pb-3">
            <p className="text-[20px] leading-snug sm:text-[22px]">
              Eight interaction demos with the failure cases built in. Change the timing, then try to
              make each one go wrong.
            </p>
            <Link href="/lab" prefetch={false} className="btn btn-teal mt-6">
              Open the lab
            </Link>
          </div>
        </div>
      </header>

      <div className="border-y border-line bg-panel">
        <div className="mx-auto max-w-site px-4 py-8 sm:px-8 sm:py-12">
          <Image
            src="/screenshots/motion-lab-page.webp"
            alt="The Motion Lab page: a control bar for duration, distance, easing, reduced motion and theme above the optimistic save and stale-reply search demos."
            width={1440}
            height={900}
            priority
            sizes="(min-width: 1200px) 1136px, 100vw"
            className="h-auto w-full rounded-md border border-line-strong"
          />
        </div>
      </div>

      <div className="mx-auto max-w-[860px] px-4 py-12 sm:px-8 sm:py-16">
        <article className="prose-case min-w-0">
          <h2 id="why">Why it exists</h2>
          <p>
            These are the interaction patterns I keep coming back to in product work. A save that
            fails after the screen already changed. A slow search reply landing after a newer one. A
            drawer that lets focus wander off behind it. Reading about them is less useful than
            causing them, so each demo has the failure case built in.
          </p>
          <p>
            It lives at <Link href="/lab" prefetch={false}>/lab</Link> and runs in the browser. One control bar feeds
            the same settings into every lab, and the labs that need a server fake the latency with
            timers, so the failure and race cases happen every time.
          </p>

          <h2 id="how-it-works">The eight labs</h2>
          <ul>
            {labs.map((lab) => (
              <li key={lab.name}>
                <strong>{lab.name}</strong> {lab.body}
              </li>
            ))}
          </ul>

          <h2 id="a11y">Keyboard and screen readers</h2>
          <ul>
            <li>
              Tabs use roving tabIndex with Arrow, Home and End. The drawer traps Tab and Shift+Tab,
              closes on Escape and hands focus back to its trigger.
            </li>
            <li>
              Save status, drawer focus and the transition in use are announced through polite live
              regions. Switches use <code>role=&quot;switch&quot;</code> with{" "}
              <code>aria-checked</code>.
            </li>
            <li>
              The system <code>prefers-reduced-motion</code> setting and the manual switch both drop
              transforms and fall back to opacity.
            </li>
            <li>
              Keyboard, focus, timer and console checks ran in a scripted Chrome pass. I haven&apos;t
              done a manual screen reader pass yet.
            </li>
          </ul>

          <h2 id="stack">Stack</h2>
          <p>
            Next.js 16, React 19, TypeScript, Framer Motion and Tailwind CSS v4. Checked with a
            Playwright script in Chrome.
          </p>
        </article>

        <div className="mt-16 border-t border-line-strong pt-8">
          <p className="text-[15px] text-muted">Previous</p>
          <Link href="/work/locate" className="link heading mt-1 inline-block text-[clamp(1.8rem,5vw,2.6rem)] text-ink">
            LOCATE
          </Link>
          <p className="mt-2 max-w-[52ch] text-[17px] leading-relaxed">
            The marketplace the demo products are borrowed from.
          </p>
        </div>
      </div>
    </>
  );
}
