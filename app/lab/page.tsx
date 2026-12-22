import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Keyboard, SlidersHorizontal, Sparkles } from "lucide-react";
import MotionLab from "@/components/lab/motion-lab";
import { ogImage } from "@/lib/site";

const description =
  "Eight small, keyboard-operable interaction labs built with Framer Motion: optimistic rollback, stale-response search, staggered lists, a focus-trapped drawer, shared-layout tabs, spring vs tween, reduced motion and a pausable toast queue — all driven by one set of motion controls.";
const ogTitle = "Motion & Interaction Lab — Mohanad Alfy";

export const metadata: Metadata = {
  title: "Motion & Interaction Lab",
  description,
  alternates: { canonical: "/lab" },
  openGraph: {
    title: ogTitle,
    description,
    url: "/lab",
    type: "website",
    images: [ogImage],
  },
  twitter: {
    card: "summary_large_image",
    title: ogTitle,
    description,
    images: [ogImage],
  },
};

const facts = [
  { icon: Sparkles, label: "8 live labs", note: "Nothing recorded — every demo runs in this page." },
  { icon: SlidersHorizontal, label: "One control bar", note: "Duration, easing, distance, reduced motion, light/dark." },
  { icon: Keyboard, label: "Keyboard first", note: "Tabs, switches, focus trap and Escape handled." },
];

export default function LabPage() {
  return (
    <>
      <header className="relative overflow-hidden border-b border-line">
        <div
          aria-hidden="true"
          className="bg-grid pointer-events-none absolute inset-0 opacity-70 [mask-image:linear-gradient(to_bottom,black,transparent_92%)]"
        />
        <div className="relative mx-auto max-w-site px-5 pb-10 pt-12 sm:px-8 sm:pb-12 sm:pt-16">
          <p className="eyebrow flex items-center gap-2.5">
            <span aria-hidden="true" className="inline-block h-[2px] w-6 bg-cobalt" />
            Motion &amp; Interaction Lab · Runs in your browser
          </p>
          <div className="mt-5 grid gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-end">
            <div>
              <h1 className="display max-w-[16ch] text-balance text-[clamp(2.4rem,5.6vw,3.9rem)]">
                Eight small labs. Turn the knobs.
              </h1>
              <p className="mt-5 max-w-[60ch] text-pretty text-[16.5px] leading-[1.7] text-muted">
                These are the interaction patterns I keep coming back to in product work — optimistic
                writes that roll back, search that ignores stale replies, drawers that trap focus,
                toasts that pause. Each one is a real, working demo with one shared control bar, so
                you can change the timing and see the behaviour change.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <a href="#lab-controls" className="btn btn-primary">
                  Skip to the controls
                  <ArrowRight className="h-4 w-4" data-arrow aria-hidden="true" />
                </a>
                <Link href="/work/motion-lab" className="btn btn-secondary">
                  Read the build notes
                </Link>
              </div>
            </div>

            <dl className="grid gap-3">
              {facts.map((fact) => (
                <div
                  key={fact.label}
                  className="grid grid-cols-[auto_1fr] gap-x-3 rounded-xl border border-line bg-white/80 px-4 py-3 backdrop-blur"
                >
                  <fact.icon className="row-span-2 mt-0.5 h-4 w-4 shrink-0 text-cobalt" aria-hidden="true" />
                  <dt className="text-[14px] font-medium text-ink">{fact.label}</dt>
                  <dd className="mt-0.5 text-[12.5px] leading-snug text-muted">{fact.note}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </header>

      <div id="lab-controls" className="scroll-mt-16">
        <MotionLab />
      </div>
    </>
  );
}
