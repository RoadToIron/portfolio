import type { Metadata } from "next";
import Link from "next/link";
import MotionLab from "@/components/lab/motion-lab";
import { ogImage } from "@/lib/site";

const description =
  "Eight small interaction demos built with Framer Motion: optimistic rollback, stale-reply search, a staggered list, a focus-trapped drawer, tabs, spring against tween, reduced motion and toasts that pause.";
const ogTitle = "Motion Lab | Mohanad Alfy";

export const metadata: Metadata = {
  title: "Motion Lab",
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

export default function LabPage() {
  return (
    <>
      <header className="mx-auto max-w-site px-4 pb-10 pt-8 sm:px-8 sm:pb-12 sm:pt-12">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <h1 className="display text-[clamp(3.25rem,11vw,6rem)] text-ink lg:col-span-6">Motion Lab</h1>
          <div className="lg:col-span-6 lg:pb-3">
            <p className="max-w-[46ch] text-[19px] leading-snug sm:text-[21px]">
              Eight small labs. Set the timing with the bar below, then try to make each one fail.
              Everything works with a keyboard.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-4">
              <a href="#lab-controls" className="btn btn-teal">
                Go to the controls
              </a>
              <Link href="/work/motion-lab" className="link text-[16px] font-semibold text-ink">
                Why I built it
              </Link>
            </div>
          </div>
        </div>
      </header>

      <div id="lab-controls" className="scroll-mt-0 border-t border-line">
        <MotionLab />
      </div>
    </>
  );
}
