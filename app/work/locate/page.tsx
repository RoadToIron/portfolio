import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, CircleDot, Mail, Play } from "lucide-react";
import LocateCaseStudy from "@/content/work/locate.mdx";
import { ogImage } from "@/lib/site";

const description =
  "LOCATE engineering case study: how a multi-brand fashion marketplace was built frontend-first — optimistic cart, race-safe catalog search, Clerk session handling on both sides, guarded checkout, and PostgreSQL analytics.";
const ogTitle = "LOCATE — multi-brand marketplace case study";

export const metadata: Metadata = {
  title: "LOCATE — multi-brand marketplace case study",
  description,
  alternates: { canonical: "/work/locate" },
  openGraph: {
    title: ogTitle,
    description,
    url: "/work/locate",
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
  { label: "Role", value: "Solo — frontend, API, database" },
  { label: "Timeline", value: "Sep 2026 – present" },
  { label: "Frontend", value: "Next.js 16.2 · React 19.2 · Clerk 7.6 · Tailwind CSS v4" },
  { label: "Backend", value: "FastAPI 0.115 · SQLAlchemy 2.0 · PostgreSQL · python-jose" },
];

const toc = [
  { href: "#status", label: "Status & honesty note" },
  { href: "#context", label: "Context and constraints" },
  { href: "#tour", label: "Product tour" },
  {
    href: "#frontend",
    label: "Frontend architecture",
    children: [
      { href: "#cart", label: "F-01 · Optimistic cart" },
      { href: "#search", label: "F-02 · Search sequence guard" },
      { href: "#shopper-mode", label: "F-03 · Shopper-mode cache" },
      { href: "#auth-client", label: "F-04 · Profile retry & dedupe" },
      { href: "#portals", label: "F-05 · Three consoles, one app" },
    ],
  },
  {
    href: "#backend",
    label: "Backend depth",
    children: [
      { href: "#auth-server", label: "B-01 · Clerk verification" },
      { href: "#checkout", label: "B-02 · Checkout & stock" },
      { href: "#catalog", label: "B-03 · Query budget & SKUs" },
      { href: "#analytics", label: "B-04 · Analytics in SQL" },
      { href: "#schema", label: "Schema map · 15 tables" },
    ],
  },
  { href: "#quality", label: "Performance & quality" },
  { href: "#tradeoffs", label: "Tradeoffs & limitations" },
  { href: "#results", label: "Results & links" },
];

export default function LocatePage() {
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
                LOCATE
              </li>
            </ol>
          </nav>

          <p className="eyebrow mt-8 flex items-center gap-2.5">
            <span aria-hidden="true" className="inline-block h-[2px] w-6 bg-teal" />
            Case study · Flagship project · Frontend-first
          </p>
          <h1 className="display mt-5 max-w-[22ch] text-balance text-[clamp(2.4rem,5.6vw,4rem)] text-slate-100">
            LOCATE: a marketplace where three portals share one source of truth.
          </h1>
          <p className="mt-6 max-w-[64ch] text-pretty text-[17px] leading-[1.7] text-slate-400">
            A multi-brand fashion marketplace for the Egyptian market: a bilingual customer
            storefront, a brand console for catalogue, orders and analytics, and an admin console
            for moderation. This is how it works — starting at the interface, then following each
            decision down into the API and the database.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#tour" className="btn btn-teal">
              <Play className="h-3.5 w-3.5" fill="currentColor" aria-hidden="true" />
              Jump to the product tour
            </a>
            <a href="#results" className="btn btn-teal-outline">
              Status &amp; links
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
                  Source on request
                </p>
                <p className="mt-2 text-[13px] leading-relaxed text-slate-400">
                  The two LOCATE repositories are private while deployment is pending. I share
                  read access or a walkthrough of any file referenced here.
                </p>
                <a
                  href="mailto:mohanadelalfy@gmail.com?subject=LOCATE%20source%20access"
                  className="arrow-link mt-3 !text-[13px]"
                >
                  <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                  Request access
                </a>
              </div>
            </nav>
          </aside>

          {/* Article */}
          <article className="prose-case min-w-0 max-w-none">
            <LocateCaseStudy />
          </article>
        </div>

        {/* Footer nav */}
        <div className="mt-20 flex flex-col gap-5 rounded-2xl border border-slate-800 bg-slate-800/40 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
          <div>
            <p className="eyebrow">Next</p>
            <p className="mt-2 max-w-[46ch] text-[1.05rem] font-medium leading-snug tracking-[-0.015em] text-slate-100">
              See interaction decisions you can try in the browser: Motion &amp; Interaction Lab.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-3">
            <Link href="/work/motion-lab" className="btn btn-teal">
              Lab build notes
              <ArrowRight className="h-4 w-4" data-arrow aria-hidden="true" />
            </Link>
            <Link href="/lab" className="btn btn-teal-outline">
              Open the lab
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
