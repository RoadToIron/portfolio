import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Download } from "lucide-react";
import PrintButton from "@/components/print-button";
import { ogImage, siteConfig } from "@/lib/site";

const description =
  "One-page resume for Mohanad Alfy, full-stack engineer focused on frontend — LOCATE, Motion & Interaction Lab, skills and education. View online or download the PDF.";
const ogTitle = "Resume — Mohanad Alfy";

export const metadata: Metadata = {
  title: "Resume",
  description,
  alternates: { canonical: "/resume" },
  openGraph: {
    title: ogTitle,
    description,
    url: "/resume",
    type: "profile",
    images: [ogImage],
  },
  twitter: {
    card: "summary_large_image",
    title: ogTitle,
    description,
    images: [ogImage],
  },
};

const locateBullets = [
  "Built a production-style multi-vendor e-commerce platform with three role-based portals (customer storefront, brand seller dashboard and admin console) using Next.js 16 App Router and a Python FastAPI backend.",
  "Implemented end-to-end authentication and authorization with Clerk: RS256 JWT verification against a cached JWKS on the API, role-based access control, server-side admin allowlisting and self-serve brand onboarding.",
  "Built a fully bilingual English/Arabic UI with RTL layout switching, localized dictionaries, cookie-persisted preferences and reduced-motion-aware, keyboard-accessible interactions.",
  "Implemented optimistic cart and wishlist updates with rollback, skeleton loading states, responsive mobile-first layouts, and SEO metadata, sitemap and robots configuration.",
  "Optimized catalog performance with batch relationship prefetching to eliminate N+1 queries, debounced client fetching, TTL caching, request de-duplication and paginated load-more.",
  "Designed a 15-table PostgreSQL schema with SQLAlchemy 2.0 and delivered 63 REST route handlers across 7 routers covering catalog, variants, search, cart, wishlist, checkout, orders, addresses, analytics and moderation.",
  "Built variant-level inventory and a concurrency-safe checkout transaction that prevents overselling, plus an order state machine with per-item fulfillment, cancellation rules and automatic stock restoration.",
  "Engineered a hierarchical SKU generation system (category + color + size codes) with per-brand uniqueness and collision handling, and a Shopify CSV import pipeline with taxonomy-based category and gender inference.",
  "Developed brand sales analytics with SQL aggregation, date_trunc time series, window functions, period-over-period KPIs and CSV export, visualized with Recharts.",
  "Hardened the API with per-IP rate limiting, CORS, Pydantic validation, escaped search queries, soft deletes, audit logging and idempotent startup migrations.",
];

const labBullets = [
  "Built an interactive lab of eight keyboard-operable UI patterns with React 19, TypeScript and Framer Motion: optimistic save with rollback, stale-response search guard, focus-trapped drawer, shared-layout tabs, spring vs tween, reduced motion and a pausable toast queue.",
  "Drove every lab from one shared control bar (duration, distance, easing, reduced motion, light/dark) and verified focus trapping, keyboard navigation, timers and reduced-motion behaviour with a scripted Chrome pass.",
];

const skillGroups = [
  {
    label: "Frontend",
    items: "TypeScript, React 19, Next.js 16 (App Router), Tailwind CSS v4, Framer Motion, Clerk, Recharts, HTML, CSS",
  },
  {
    label: "Backend & data",
    items: "Python, FastAPI, SQLAlchemy 2.0, PostgreSQL, Pydantic, REST APIs, SQL",
  },
  {
    label: "Practices",
    items: "Accessibility (ARIA, keyboard, reduced motion), i18n & RTL, Git",
  },
];

function SectionHeading({ children }: { children: ReactNode }) {
  return (
    <h2 className="flex items-center gap-3 border-b border-[#d9d8d5] pb-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-ink">
      <span aria-hidden="true" className="inline-block h-1.5 w-1.5 bg-cobalt" />
      {children}
    </h2>
  );
}

export default function ResumePage() {
  return (
    <div className="resume-page bg-[#f4f3f1] py-10 sm:py-14 print:bg-white print:py-0">
      {/* Screen-only toolbar */}
      <div className="no-print mx-auto mb-7 flex max-w-[860px] flex-col gap-5 px-5 sm:px-0 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="eyebrow flex items-center gap-2.5">
            <span aria-hidden="true" className="inline-block h-[2px] w-6 bg-cobalt" />
            Resume
          </p>
          <h1 className="display mt-3 text-balance text-[clamp(2rem,4.4vw,2.9rem)]">
            One page. The same story as the rest of this site.
          </h1>
          <p className="mt-3 max-w-[58ch] text-[15px] leading-relaxed text-muted">
            The PDF is rendered from this page, so the download and the web version cannot drift
            apart. Print it directly if you prefer.
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap gap-3">
          <a href="/resume.pdf" download className="btn btn-primary">
            <Download className="h-4 w-4" aria-hidden="true" />
            Download PDF
          </a>
          <PrintButton />
        </div>
      </div>

      {/* The sheet — this is what gets printed / exported to PDF */}
      <article
        aria-label="Resume of Mohanad Alfy"
        className="resume-sheet mx-auto max-w-[860px] border border-line-strong/70 bg-white px-6 py-8 text-[13.5px] leading-[1.5] text-[#262626] shadow-[0_30px_80px_-55px_rgba(10,10,10,0.5)] sm:px-12 sm:py-11 print:max-w-none print:px-0 print:py-0 print:text-[9.6pt] print:leading-[1.42] print:text-[#1a1a1a]"
      >
        {/* Header */}
        <header className="print-break-avoid">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[26px] font-semibold leading-none tracking-[-0.035em] text-ink print:text-[23pt]">
                Mohanad Alfy
              </p>
              <p className="mt-2 text-[14px] font-medium leading-snug text-cobalt-strong print:text-[10.5pt]">
                Full-stack engineer focused on frontend
              </p>
            </div>
            <address className="not-italic text-[12px] leading-[1.55] text-muted sm:text-right print:text-[8.6pt]">
              <span className="block">Cairo, Egypt</span>
              <span className="block">
                <a href={`mailto:${siteConfig.email}`} className="text-inherit">
                  {siteConfig.email}
                </a>
                {" | "}
                <a href={siteConfig.phoneHref} className="text-inherit">
                  {siteConfig.phone}
                </a>
              </span>
              <span className="block">
                <a href={siteConfig.github} className="text-inherit">
                  github.com/moalfy7
                </a>
                {" | "}
                <a href={siteConfig.linkedin} className="text-inherit">
                  linkedin.com/in/mohanad-alfy-949157325
                </a>
              </span>
            </address>
          </div>

          <p className="mt-4 max-w-none border-t border-[#e6e5e2] pt-3.5 text-[13px] leading-[1.55] text-[#404040] print:mt-3 print:pt-3 print:text-[9.4pt] print:leading-[1.42]">
            Full-stack engineer focused on frontend: I build fast, accessible commerce interfaces,
            and the APIs and databases behind them. Flagship project:{" "}
            <strong className="font-semibold text-ink">LOCATE</strong>, a multi-brand fashion
            marketplace with customer, brand and admin portals, built on Next.js 16, FastAPI and
            PostgreSQL.
          </p>
        </header>

        {/* Experience */}
        <section className="mt-5 print:mt-3">
          <SectionHeading>Experience</SectionHeading>

          <div className="mt-3 print:mt-2">
            <div className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:justify-between">
              <h3 className="text-[14.5px] font-semibold tracking-[-0.015em] text-ink print:text-[10.6pt]">
                Independent Software Engineer, LOCATE
              </h3>
              <p className="shrink-0 font-mono text-[10.5px] uppercase tracking-[0.08em] text-muted print:text-[8.4pt]">
                Sep 2026 - Present
              </p>
            </div>
            <p className="mt-0.5 text-[12px] leading-snug text-muted print:text-[8.6pt]">
              Multi-vendor fashion marketplace | Next.js 16, React 19, TypeScript, Tailwind CSS v4,
              Clerk, FastAPI, SQLAlchemy 2.0, PostgreSQL
            </p>
            <ul className="mt-2 list-disc space-y-[5px] pl-[18px] marker:text-cobalt print:mt-1.5 print:space-y-[2px] print:pl-[15px]">
              {locateBullets.map((bullet) => (
                <li key={bullet} className="pl-0.5">
                  {bullet}
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-3.5 flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:justify-between print:mt-2.5">
            <h3 className="text-[14.5px] font-semibold tracking-[-0.015em] text-ink print:text-[10.6pt]">
              Front-End Developer Intern, INVIA
            </h3>
            <p className="shrink-0 font-mono text-[10.5px] uppercase tracking-[0.08em] text-muted print:text-[8.4pt]">
              Jun 2025 - Feb 2026
            </p>
          </div>
        </section>

        {/* Project */}
        <section className="mt-5 print:mt-3">
          <SectionHeading>Project</SectionHeading>

          <div className="mt-3 print:mt-2">
            <div className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:justify-between">
              <h3 className="text-[14.5px] font-semibold tracking-[-0.015em] text-ink print:text-[10.6pt]">
                Motion &amp; Interaction Lab (personal portfolio)
              </h3>
              <p className="shrink-0 font-mono text-[10.5px] uppercase tracking-[0.08em] text-muted print:text-[8.4pt]">
                Dec 2026
              </p>
            </div>
            <p className="mt-0.5 text-[12px] leading-snug text-muted print:text-[8.6pt]">
              Next.js 16, React 19, TypeScript, Framer Motion, Tailwind CSS v4 | live at /lab on
              this site
            </p>
            <ul className="mt-2 list-disc space-y-[5px] pl-[18px] marker:text-cobalt print:mt-1.5 print:space-y-[2px] print:pl-[15px]">
              {labBullets.map((bullet) => (
                <li key={bullet} className="pl-0.5">
                  {bullet}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Skills */}
        <section className="mt-5 print:mt-3">
          <SectionHeading>Technical Skills</SectionHeading>
          <dl className="mt-2.5 space-y-1 print:mt-2 print:space-y-[3px]">
            {skillGroups.map((group) => (
              <div key={group.label} className="grid grid-cols-[104px_1fr] gap-3 print:grid-cols-[92px_1fr]">
                <dt className="font-semibold text-ink">{group.label}</dt>
                <dd>{group.items}</dd>
              </div>
            ))}
          </dl>
        </section>

        {/* Education */}
        <section className="mt-5 print:mt-3">
          <SectionHeading>Education</SectionHeading>
          <div className="mt-2.5 flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:justify-between print:mt-2">
            <h3 className="text-[14.5px] font-semibold tracking-[-0.015em] text-ink print:text-[10.6pt]">
              Bachelor of Law, Ain Shams University, Cairo
            </h3>
            <p className="shrink-0 font-mono text-[10.5px] uppercase tracking-[0.08em] text-muted print:text-[8.4pt]">
              2025
            </p>
          </div>
        </section>
      </article>

      <p className="no-print mx-auto mt-6 max-w-[860px] px-5 text-[13px] leading-relaxed text-muted sm:px-0">
        Prefer the long version? The <a href="/work/locate" className="underline decoration-line-strong underline-offset-4 hover:decoration-ink">LOCATE case study</a> and the{" "}
        <a href="/work/motion-lab" className="underline decoration-line-strong underline-offset-4 hover:decoration-ink">Motion Lab build notes</a>{" "}
        explain the decisions behind these bullets, with screenshots and code.
      </p>
    </div>
  );
}
