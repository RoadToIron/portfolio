import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  CircleDot,
  FileText,
  Mail,
  Play,
} from "lucide-react";
import { siteConfig } from "@/lib/site";
import Reveal from "@/components/reveal";
import SectionHeading from "@/components/section-heading";
import BrowserFrame from "@/components/browser-frame";
import { GitHubIcon, LinkedInIcon } from "@/components/brand-icons";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

/* ------------------------------------------------------------------ */
/*  Content                                                            */
/* ------------------------------------------------------------------ */

const heroStats = [
  { value: "3", label: "portals in one app", note: "Storefront · Brand console · Admin console" },
  { value: "7", label: "FastAPI routers", note: "public, brands, admin, cart, wishlist, orders, analytics" },
  { value: "15", label: "PostgreSQL tables", note: "Catalog, commerce and platform records" },
  { value: "2", label: "languages, one catalog", note: "English and Arabic with RTL layout" },
];

type DeepDive = {
  tag: string;
  anchor: string;
  category: string;
  title: string;
  problem: string;
  decision: string;
  tradeoff: string;
  evidence: string;
  evidenceLabel: string;
};

const frontendDives: DeepDive[] = [
  {
    tag: "F-01",
    anchor: "cart",
    category: "Client state · React Context",
    title: "An optimistic cart that rolls itself back",
    problem:
      "Stepper clicks feel laggy when every quantity change waits on the API — and a failed write must never leave a wrong number in the cart drawer.",
    decision:
      "Update the line immediately, keep the previous entries as a snapshot, and restore that snapshot if cartSetQty rejects.",
    tradeoff:
      "No mutation queue: rapid clicks on one line can settle on whichever response lands last. Fine for a personal cart, wrong for collaborative editing.",
    evidence:
      "setQty() in CartProvider.tsx — snapshot → optimistic map → rollback on rejection. Guardrails stop quantities below 1 or above stock.",
    evidenceLabel: "Open F-01 in the case study",
  },
  {
    tag: "F-02",
    anchor: "search",
    category: "Data fetching · Race conditions",
    title: "Catalog search that ignores stale responses",
    problem:
      "Filters change every few hundred milliseconds. A slow earlier response can overwrite the newest results, and pagination drifts once colorway cards reshape the list.",
    decision:
      "Debounce queries by 300 ms and tag every request with a sequence number; responses only touch state when their tag is still current. Offsets count raw products, and views expand colorways afterwards.",
    tradeoff:
      "The debounce adds 300 ms before the first request and each list hook guards only itself. Two lists on one page are independent, which is simple but not shared.",
    evidence:
      "useProductList.ts — seq.current, loadedRef and refresh(); first page and load-more share the same guard.",
    evidenceLabel: "Open F-02 in the case study",
  },
  {
    tag: "F-03",
    anchor: "shopper-mode",
    category: "Caching · Provider design",
    title: "Cache keys that understand shopper mode",
    problem:
      "Switching between All, Men, Women and Kids refetched every product section, flashed empty grids, and fired duplicate requests when several sections asked for the same list at once.",
    decision:
      "Key cached fetches by mode + query, hold them for 60 seconds, and deduplicate concurrent loads with an inflight map. Categories are fetched once for the whole app.",
    tradeoff:
      "A 60-second TTL can serve slightly stale data after a catalog edit, and persisted mode is hydrated after mount to keep server HTML stable.",
    evidence:
      "ShopperModeProvider.tsx — productCache, inflight, TTL = 60_000, and a single categories request.",
    evidenceLabel: "Open F-03 in the case study",
  },
];

const backendDives: DeepDive[] = [
  {
    tag: "B-01",
    anchor: "auth-server",
    category: "Auth · Trust boundary",
    title: "Who gets to be an admin is never the client's call",
    problem:
      "Session tokens live in the browser and Clerk's unsafe_metadata is client-editable. Admin access cannot be granted from anything the client sends.",
    decision:
      "FastAPI verifies the RS256 session JWT against a cached JWKS, checks issuer and azp, and reads roles from the database. Admin comes only from the server-side ADMIN_EMAILS allowlist; unsafe_metadata can at most request a brand account.",
    tradeoff:
      "Owning token verification means owning clock skew, key rotation and noisy failures — mitigated with a one-hour JWKS cache, stale-key fallback, 30-second leeway and reason-coded rejection logs.",
    evidence:
      "auth.py — verify_clerk_token(), _find_key(), sync_profile(); deps.py exposes get_current_brand and get_current_admin.",
    evidenceLabel: "Open B-01 in the case study",
  },
  {
    tag: "B-02",
    anchor: "checkout",
    category: "Orders · Inventory integrity",
    title: "Checkout that refuses to oversell",
    problem:
      "Two customers can check out the last unit at the same moment; cancellations must return stock; a multi-brand order needs a status that means something.",
    decision:
      "Decrement with a conditional UPDATE (stock >= quantity) per line. Any miss rolls the whole checkout back with a 409. Order items snapshot title, variant and price, carry their own status, and restore stock when cancelled. Order status is the earliest live line.",
    tradeoff:
      "No reservation holds — units stay available until checkout, and payment is cash on delivery only, so there is no gateway state machine to lean on.",
    evidence:
      "orders.py — checkout(), ALLOWED_TRANSITIONS, _restore_stock(), _order_status(); order numbers are LOC-{id}.",
    evidenceLabel: "Open B-02 in the case study",
  },
  {
    tag: "B-03",
    anchor: "analytics",
    category: "SQL aggregation · Dashboards",
    title: "Analytics built from order lines, not adjectives",
    problem:
      "Brand dashboards need period-over-period deltas, zero-filled time series and best sellers — without one query per chart point and without counting cancelled lines twice.",
    decision:
      "Current and previous periods are each one aggregate. Series are bucketed with date_trunc in SQL and zero-filled in Python; best sellers use ROW_NUMBER() partitioned by brand; one sales filter excludes cancelled lines everywhere.",
    tradeoff:
      "Everything is computed on request — no rollup tables. That is fast at this data size and honest at any size, but it would need materialised aggregates under heavier traffic.",
    evidence:
      "analytics.py — _period_totals(), analytics_timeseries(), analytics_top_products(); results render in Recharts.",
    evidenceLabel: "Open B-03 in the case study",
  },
];

const stack = [
  "Next.js 16",
  "React 19",
  "TypeScript",
  "Tailwind CSS v4",
  "FastAPI",
  "SQLAlchemy 2",
  "PostgreSQL",
  "Clerk",
  "Recharts",
];

const skillGroups: Array<{
  title: string;
  note: string;
  items: Array<{ name: string; evidence: Array<{ label: string; href: string }> }>;
}> = [
  {
    title: "Frontend",
    note: "Where most of my time goes",
    items: [
      {
        name: "TypeScript",
        evidence: [
          { label: "typed API layer + providers", href: "/work/locate#frontend" },
          { label: "this site", href: "/work/motion-lab#build" },
        ],
      },
      {
        name: "React",
        evidence: [
          { label: "optimistic cart", href: "/work/locate#cart" },
          { label: "search hook", href: "/work/locate#search" },
        ],
      },
      {
        name: "Next.js (App Router)",
        evidence: [
          { label: "portals & gating", href: "/work/locate#portals" },
          { label: "this portfolio", href: "/work/motion-lab#build" },
        ],
      },
      {
        name: "Tailwind CSS",
        evidence: [
          { label: "LOCATE storefront & consoles", href: "/work/locate#tour" },
          { label: "this site", href: "/work/motion-lab#build" },
        ],
      },
      {
        name: "Framer Motion",
        evidence: [{ label: "Motion & Interaction Lab", href: "/lab" }],
      },
      {
        name: "Recharts",
        evidence: [{ label: "brand analytics screen", href: "/work/locate#analytics" }],
      },
      { name: "HTML", evidence: [{ label: "semantic screens in the tour", href: "/work/locate#tour" }] },
    ],
  },
  {
    title: "Backend & data",
    note: "Enough to own the contract",
    items: [
      {
        name: "Python",
        evidence: [{ label: "LOCATE backend", href: "/work/locate#backend" }],
      },
      {
        name: "FastAPI",
        evidence: [
          { label: "7 routers", href: "/work/locate#backend" },
          { label: "trust boundary", href: "/work/locate#auth-server" },
        ],
      },
      {
        name: "SQLAlchemy",
        evidence: [
          { label: "15-table schema", href: "/work/locate#schema" },
          { label: "batch prefetch", href: "/work/locate#catalog" },
        ],
      },
      {
        name: "PostgreSQL",
        evidence: [
          { label: "schema map", href: "/work/locate#schema" },
          { label: "guarded stock updates", href: "/work/locate#checkout" },
        ],
      },
      {
        name: "SQL",
        evidence: [{ label: "date_trunc analytics + ROW_NUMBER", href: "/work/locate#analytics" }],
      },
      {
        name: "REST APIs",
        evidence: [
          { label: "lib/api fetch modules", href: "/work/locate#frontend" },
          { label: "/api/* rewrite", href: "/work/locate#portals" },
        ],
      },
    ],
  },
  {
    title: "Identity & craft",
    note: "Across the stack",
    items: [
      {
        name: "Clerk",
        evidence: [
          { label: "client retry + dedupe", href: "/work/locate#auth-client" },
          { label: "server JWT verification", href: "/work/locate#auth-server" },
        ],
      },
      {
        name: "Accessibility",
        evidence: [
          { label: "keyboard + reduced-motion lab", href: "/lab" },
          { label: "screen-reader patterns", href: "/work/motion-lab#a11y" },
        ],
      },
      {
        name: "Git",
        evidence: [{ label: "this repository's workflow", href: "/work/motion-lab#build" }],
      },
      {
        name: "CSS",
        evidence: [{ label: "this site's design system", href: "/work/motion-lab#build" }],
      },
      {
        name: "JavaScript",
        evidence: [{ label: "intersection-based reveals here", href: "/lab" }],
      },
    ],
  },
];

/* ------------------------------------------------------------------ */
/*  Small building blocks                                              */
/* ------------------------------------------------------------------ */

function DeepDiveCard({ item, index }: { item: DeepDive; index: number }) {
  const rows = [
    { label: "Problem", text: item.problem },
    { label: "Decision", text: item.decision },
    { label: "Tradeoff", text: item.tradeoff },
    { label: "Evidence", text: item.evidence },
  ];
  return (
    <Reveal delay={index * 80} className="h-full">
      <article
        id={`teaser-${item.anchor}`}
        className="card card-hover flex h-full scroll-mt-28 flex-col p-6 sm:p-7"
      >
        <div className="flex items-center justify-between gap-3">
          <span className="inline-flex h-7 items-center rounded-md bg-ink px-2 font-mono text-[10.5px] tracking-[0.1em] text-paper">
            {item.tag}
          </span>
          <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-muted">
            {item.category}
          </span>
        </div>
        <h3 className="mt-5 text-balance text-[1.3rem] font-semibold leading-[1.2] tracking-[-0.025em] text-ink">
          {item.title}
        </h3>
        <dl className="mt-5 flex-1 space-y-3.5 border-t border-line pt-5">
          {rows.map((row) => (
            <div key={row.label} className="grid grid-cols-[68px_1fr] gap-3">
              <dt
                className={`pt-[2px] font-mono text-[10px] uppercase tracking-[0.14em] ${
                  row.label === "Evidence" ? "text-muted" : "text-cobalt"
                }`}
              >
                {row.label}
              </dt>
              <dd className="text-[13.5px] leading-relaxed text-[#4a4744]">{row.text}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-6 border-t border-line pt-4">
          <Link href={`/work/locate#${item.anchor}`} className="arrow-link">
            {item.evidenceLabel}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </article>
    </Reveal>
  );
}

/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */

export default function HomePage() {
  return (
    <>
      {/* ============================== HERO ============================== */}
      <section className="relative overflow-hidden border-b border-line">
        <div aria-hidden="true" className="bg-grid pointer-events-none absolute inset-0 opacity-70 [mask-image:linear-gradient(to_bottom,black,transparent_85%)]" />
        <div className="relative mx-auto grid w-full max-w-site items-center gap-14 px-5 pb-16 pt-14 sm:px-8 lg:grid-cols-[1.04fr_0.96fr] lg:gap-12 lg:pb-24 lg:pt-20">
          <div>
            <p className="inline-flex items-center gap-2.5 rounded-full border border-line-strong/70 bg-white/80 px-3.5 py-1.5 font-mono text-[10.5px] uppercase tracking-[0.13em] text-muted backdrop-blur">
              <span className="relative flex h-1.5 w-1.5" aria-hidden="true">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-60 motion-reduce:hidden" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-500" />
              </span>
              Open to frontend &amp; full-stack roles
            </p>

            <h1 className="display mt-6 text-balance text-[clamp(2.6rem,6.3vw,4.35rem)]">
              Product interfaces, with the backend in view.
            </h1>

            <p className="mt-6 max-w-[52ch] text-pretty text-[17px] leading-[1.7] text-muted">
              I&apos;m <strong className="font-medium text-ink">Mohanad Alfy</strong>, a full-stack
              engineer focused on frontend in Cairo. I designed and built{" "}
              <strong className="font-medium text-ink">LOCATE</strong> end to end — a multi-brand
              fashion marketplace with customer, brand and admin portals on Next.js, FastAPI and
              PostgreSQL.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href="/work/locate" className="btn btn-primary">
                Read the LOCATE case study
                <ArrowRight className="h-4 w-4" data-arrow aria-hidden="true" />
              </Link>
              <Link href="/work/locate#tour" className="btn btn-secondary">
                <Play className="h-3.5 w-3.5" fill="currentColor" aria-hidden="true" />
                Watch the 85-second tour
              </Link>
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] text-muted">
              <a href={`mailto:${siteConfig.email}`} className="link inline-flex items-center gap-1.5">
                <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                {siteConfig.email}
              </a>
              <a
                href={siteConfig.github}
                target="_blank"
                rel="noopener noreferrer"
                className="link inline-flex items-center gap-1.5"
              >
                <GitHubIcon className="h-3.5 w-3.5" />
                GitHub
              </a>
              <a
                href={siteConfig.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="link inline-flex items-center gap-1.5"
              >
                <LinkedInIcon className="h-3.5 w-3.5" />
                LinkedIn
              </a>
            </div>
          </div>

          {/* Hero visual: real screens from the local LOCATE build */}
          <div className="relative mx-auto w-full max-w-[560px] pb-10 pr-10 sm:pr-16 lg:pb-8">
            <div
              aria-hidden="true"
              className="absolute -right-1 top-8 hidden h-[72%] w-[78%] rounded-2xl border border-line-strong/60 bg-white/60 sm:block"
            />
            <BrowserFrame url="locate — storefront home" className="relative">
              <Image
                src="/screenshots/locate-storefront.webp"
                alt="LOCATE storefront home page: announcement bar, category navigation, LOCATE wordmark and a New Arrivals hero with a shopper."
                width={1440}
                height={900}
                priority
                sizes="(min-width: 1100px) 560px, (min-width: 640px) 560px, 92vw"
                className="block h-auto w-full"
              />
            </BrowserFrame>

            <div className="absolute -bottom-1 right-0 w-[30%] max-w-[150px] overflow-hidden rounded-[1.35rem] border-[5px] border-ink bg-ink shadow-[0_28px_50px_-22px_rgba(10,10,10,0.6)]">
              <Image
                src="/screenshots/locate-mobile-product.webp"
                alt="LOCATE product page on a mobile viewport: Burgundy Wrap Coat with color and size selectors."
                width={780}
                height={1688}
                sizes="150px"
                className="block h-auto w-full rounded-[0.95rem]"
              />
            </div>

            <figcaption className="mt-4 flex items-center gap-2 pr-10 font-mono text-[10.5px] uppercase tracking-[0.12em] text-muted sm:pr-20">
              <CircleDot className="h-3 w-3 text-cobalt" aria-hidden="true" />
              Real screens · Locally seeded build
            </figcaption>
          </div>
        </div>

        {/* Proof strip */}
        <div className="relative border-t border-line bg-white/60 backdrop-blur">
          <dl className="mx-auto grid w-full max-w-site grid-cols-2 gap-px px-5 sm:px-8 lg:grid-cols-4">
            {heroStats.map((stat) => (
              <div key={stat.label} className="flex flex-col gap-1 py-6 pr-4 lg:py-7">
                <dt className="order-2 font-mono text-[10.5px] uppercase tracking-[0.13em] text-muted">
                  {stat.label}
                </dt>
                <dd className="display order-1 text-[2rem] leading-none tracking-[-0.04em] text-ink">
                  {stat.value}
                </dd>
                <dd className="order-3 mt-1.5 max-w-[30ch] text-[12.5px] leading-snug text-muted">
                  {stat.note}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* ============================== FLAGSHIP ============================== */}
      <section id="work" className="relative scroll-mt-16 overflow-hidden bg-ink text-paper">
        <div aria-hidden="true" className="bg-grid-dark pointer-events-none absolute inset-0 opacity-50 [mask-image:linear-gradient(to_bottom,black,transparent_90%)]" />
        <div className="relative mx-auto max-w-site px-5 py-20 sm:px-8 sm:py-24">
          <div className="grid items-center gap-14 lg:grid-cols-[1.02fr_0.98fr] lg:gap-16">
            <Reveal>
              <p className="eyebrow flex items-center gap-2.5 !text-paper/65">
                <span aria-hidden="true" className="inline-block h-[2px] w-6 bg-cobalt" />
                01 — Flagship case study · Independent project
              </p>
              <h2 className="display mt-5 text-balance text-[clamp(2.1rem,4.4vw,3.1rem)] text-paper">
                LOCATE: three portals, one catalog, no hand-waving.
              </h2>
              <p className="mt-5 max-w-[54ch] text-pretty text-[16px] leading-[1.7] text-paper/70">
                A multi-brand fashion marketplace where customers shop independent labels, brands
                manage catalog, stock and fulfilment, and admins moderate onboarding — in English
                and Arabic. I built the storefront, both consoles, the API and the database.
              </p>

              <ul className="mt-7 space-y-3">
                {[
                  { text: "Optimistic cart that pulls back on failure", href: "/work/locate#cart" },
                  { text: "Catalog search that ignores stale responses", href: "/work/locate#search" },
                  { text: "Guarded checkout that decrements stock atomically", href: "/work/locate#checkout" },
                ].map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="group inline-flex items-start gap-3 text-[15px] text-paper/85 transition-colors hover:text-paper"
                    >
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-cobalt text-white">
                        <Check className="h-3 w-3" strokeWidth={3} aria-hidden="true" />
                      </span>
                      <span className="underline decoration-white/20 underline-offset-4 transition-colors group-hover:decoration-cobalt">
                        {item.text}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>

              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/work/locate" className="btn btn-cobalt">
                  Read the full case study
                  <ArrowRight className="h-4 w-4" data-arrow aria-hidden="true" />
                </Link>
                <Link href="/work/locate#tour" className="btn btn-on-dark">
                  <Play className="h-3.5 w-3.5" fill="currentColor" aria-hidden="true" />
                  Watch the walkthrough
                </Link>
              </div>

              <dl className="mt-9 grid gap-x-6 gap-y-4 border-t border-white/10 pt-6 text-[13.5px] sm:grid-cols-2">
                <div>
                  <dt className="eyebrow !text-paper/65">Role</dt>
                  <dd className="mt-1 text-paper/80">Solo — frontend, API, database</dd>
                </div>
                <div>
                  <dt className="eyebrow !text-paper/65">Timeline</dt>
                  <dd className="mt-1 text-paper/80">Sep 2026 – present</dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="eyebrow !text-paper/65">Status</dt>
                  <dd className="mt-1 flex items-start gap-2 text-paper/80">
                    <span aria-hidden="true" className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400" />
                    Live demo pending deployment — source available on request. Everything on this
                    page is captured from the real local build.
                  </dd>
                </div>
              </dl>
            </Reveal>

            {/* Portal stack */}
            <Reveal delay={120}>
              <div className="relative space-y-5 sm:pl-6">
                <div className="relative">
                  <BrowserFrame url="locate — customer storefront" tone="dark" compact>
                    <Image
                      src="/screenshots/locate-catalog.webp"
                      alt="LOCATE customer catalog filtered to clothing, showing product cards with prices in EGP."
                      width={1440}
                      height={900}
                      sizes="(min-width: 1024px) 480px, 92vw"
                      className="block h-auto w-full"
                    />
                  </BrowserFrame>
                  <span className="absolute -top-3 left-4 rounded-full bg-cobalt px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-white">
                    Customer
                  </span>
                </div>
                <div className="relative sm:ml-10">
                  <BrowserFrame url="locate — brand console / analytics" tone="dark" compact>
                    <Image
                      src="/screenshots/locate-brand-analytics.webp"
                      alt="LOCATE brand console analytics: 13,400 EGP revenue, 4 orders, 8 units sold, 3,350 EGP average order value, with revenue and orders charts."
                      width={1440}
                      height={1075}
                      sizes="(min-width: 1024px) 480px, 92vw"
                      className="block h-auto w-full"
                    />
                  </BrowserFrame>
                  <span className="absolute -top-3 left-14 rounded-full bg-paper px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-ink">
                    Brand
                  </span>
                </div>
                <div className="relative sm:ml-4">
                  <BrowserFrame url="locate — admin console / overview" tone="dark" compact>
                    <Image
                      src="/screenshots/locate-admin-overview.webp"
                      alt="LOCATE admin console KPI strip: 4 total users, 13 total brands, 24 total products and 1 pending brand."
                      width={1440}
                      height={262}
                      sizes="(min-width: 1024px) 480px, 92vw"
                      className="block h-auto w-full"
                    />
                  </BrowserFrame>
                  <span className="absolute -top-3 left-8 rounded-full bg-paper/15 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-paper backdrop-blur">
                    Admin
                  </span>
                </div>
                <p className="flex items-start gap-2 pt-1 text-[13px] leading-relaxed text-paper/65 sm:ml-6">
                  <CircleDot className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cobalt" aria-hidden="true" />
                  Three real screens from one seeded database: shopping, selling and moderating.
                </p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ============================== FRONTEND DEEP DIVES ============================== */}
      <section className="mx-auto max-w-site px-5 py-20 sm:px-8 sm:py-24">
        <Reveal>
          <SectionHeading
            eyebrow="02 — Frontend deep dives"
            title="Where the interface gets hard."
            lede="Three decisions from LOCATE that shaped how the product feels under slow networks, fast clicks and real users. Each card follows the same four-part format as the full case study."
            aside={
              <Link href="/work/locate#frontend" className="arrow-link">
                All five frontend cards
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            }
          />
        </Reveal>
        <div className="mt-10 grid gap-5 lg:grid-cols-3">
          {frontendDives.map((item, index) => (
            <DeepDiveCard key={item.tag} item={item} index={index} />
          ))}
        </div>
      </section>

      {/* ============================== BACKEND DEPTH ============================== */}
      <section className="border-y border-line bg-[#f4f3f1]">
        <div className="mx-auto max-w-site px-5 py-20 sm:px-8 sm:py-24">
          <Reveal>
            <SectionHeading
              eyebrow="03 — Backend depth"
              title="The API is part of the product."
              lede="Frontend-first doesn't mean frontend-only. These are the server-side decisions that keep the storefront honest when two people click at once."
              aside={
                <Link href="/work/locate#backend" className="arrow-link">
                  All four backend cards
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              }
            />
          </Reveal>
          <div className="mt-10 grid gap-5 lg:grid-cols-3">
            {backendDives.map((item, index) => (
              <DeepDiveCard key={item.tag} item={item} index={index} />
            ))}
          </div>
        </div>
      </section>

      {/* ============================== SELECTED WORK ============================== */}
      <section id="selected-work" className="mx-auto max-w-site scroll-mt-20 px-5 py-20 sm:px-8 sm:py-24">
        <Reveal>
          <SectionHeading
            eyebrow="04 — Selected work"
            title="Two projects, two kinds of proof."
            lede="One is a full product with three audiences and a database behind it. The other is a compact place to show interaction craft — and let you test it yourself."
          />
        </Reveal>

        <div className="mt-10 grid gap-5 lg:grid-cols-2">
          {/* LOCATE */}
          <Reveal className="h-full">
            <article className="card card-hover flex h-full flex-col overflow-hidden">
              <div className="relative overflow-hidden border-b border-line bg-[#f4f3f1] px-5 pt-6 sm:px-7 sm:pt-8">
                <BrowserFrame url="locate — product page" className="translate-y-1">
                  <Image
                    src="/screenshots/locate-product.webp"
                    alt="LOCATE product page for the Burgundy Wrap Coat with color swatches, size selector and price in EGP."
                    width={1440}
                    height={900}
                    sizes="(min-width: 1024px) 520px, 92vw"
                    className="block h-auto w-full"
                  />
                </BrowserFrame>
              </div>
              <div className="flex flex-1 flex-col p-6 sm:p-7">
                <div className="flex items-center justify-between gap-3">
                  <span className="eyebrow">01 / Flagship case study</span>
                  <span className="rounded-full bg-cobalt/10 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-cobalt-strong">
                    Next.js · FastAPI
                  </span>
                </div>
                <h3 className="mt-4 text-[1.55rem] font-semibold tracking-[-0.03em] text-ink">
                  LOCATE — multi-brand marketplace
                </h3>
                <p className="mt-3 flex-1 text-[15px] leading-relaxed text-muted">
                  Customer storefront, brand console and admin console sharing one catalog and one
                  FastAPI backend. The case study leads with the frontend decisions, then goes
                  server-side for auth, inventory and analytics.
                </p>
                <div className="mt-6 flex flex-wrap gap-2">
                  {stack.map((item) => (
                    <span key={item} className="chip">
                      {item}
                    </span>
                  ))}
                </div>
                <div className="mt-7 flex flex-wrap gap-3">
                  <Link href="/work/locate" className="btn btn-primary">
                    Read case study
                    <ArrowRight className="h-4 w-4" data-arrow aria-hidden="true" />
                  </Link>
                  <Link href="/work/locate#tour" className="btn btn-secondary">
                    <Play className="h-3.5 w-3.5" fill="currentColor" aria-hidden="true" />
                    85s walkthrough
                  </Link>
                </div>
              </div>
            </article>
          </Reveal>

          {/* Motion Lab */}
          <Reveal delay={100} className="h-full">
            <article className="card card-hover flex h-full flex-col overflow-hidden">
              <div className="relative overflow-hidden border-b border-line bg-ink px-5 pt-6 sm:px-7 sm:pt-8">
                <BrowserFrame url="portfolio — motion lab" tone="dark" className="translate-y-1">
                  <Image
                    src="/screenshots/lab-overview.webp"
                    alt="Motion & Interaction Lab: a control bar with duration, distance, easing and reduced-motion controls above interactive lab cards for an optimistic save and a debounced search."
                    width={1440}
                    height={900}
                    sizes="(min-width: 1024px) 520px, 92vw"
                    className="block h-auto w-full"
                  />
                </BrowserFrame>
              </div>
              <div className="flex flex-1 flex-col p-6 sm:p-7">
                <div className="flex items-center justify-between gap-3">
                  <span className="eyebrow">02 / Interaction engineering</span>
                  <span className="rounded-full bg-ink/5 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-ink/70">
                    Framer Motion
                  </span>
                </div>
                <h3 className="mt-4 text-[1.55rem] font-semibold tracking-[-0.03em] text-ink">
                  Motion &amp; Interaction Lab
                </h3>
                <p className="mt-3 flex-1 text-[15px] leading-relaxed text-muted">
                  Eight small, keyboard-operable interaction labs — optimistic rollback, a
                  race-guarded search, a focus-trapped drawer, shared-layout tabs, spring vs tween
                  and more — driven by one set of duration, easing, distance and reduced-motion
                  controls. Live on this site.
                </p>
                <div className="mt-6 flex flex-wrap gap-2">
                  {["Framer Motion", "React 19", "Accessibility", "Reduced motion", "Design tokens"].map(
                    (item) => (
                      <span key={item} className="chip">
                        {item}
                      </span>
                    )
                  )}
                </div>
                <div className="mt-7 flex flex-wrap gap-3">
                  <Link href="/lab" className="btn btn-primary">
                    Try the live lab
                    <ArrowRight className="h-4 w-4" data-arrow aria-hidden="true" />
                  </Link>
                  <Link href="/work/motion-lab" className="btn btn-secondary">
                    Build notes
                  </Link>
                </div>
              </div>
            </article>
          </Reveal>
        </div>
      </section>

      {/* ============================== SKILLS ============================== */}
      <section className="border-y border-line bg-white">
        <div className="mx-auto max-w-site px-5 py-20 sm:px-8 sm:py-24">
          <Reveal>
            <SectionHeading
              eyebrow="05 — Skills, linked to evidence"
              title="No skill bars. Follow the link instead."
              lede="Every skill below points at a place in this portfolio where it does real work. If a tool isn't demonstrated by a public artifact here, it isn't listed as a strength."
            />
          </Reveal>

          <div className="mt-10 grid gap-10 lg:grid-cols-3 lg:gap-8">
            {skillGroups.map((group, index) => (
              <Reveal key={group.title} delay={index * 80}>
                <div className="flex items-baseline justify-between gap-3 border-b border-ink pb-3">
                  <h3 className="text-[17px] font-semibold tracking-[-0.02em] text-ink">{group.title}</h3>
                  <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-muted">
                    {group.note}
                  </span>
                </div>
                <ul className="divide-y divide-line">
                  {group.items.map((item) => (
                    <li key={item.name} className="py-3.5">
                      <p className="text-[15px] font-medium text-ink">{item.name}</p>
                      <ul className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1.5">
                        {item.evidence.map((ev) => (
                          <li key={ev.href + ev.label}>
                            <Link href={ev.href} className="arrow-link !text-[13px] !font-normal">
                              {ev.label}
                              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </li>
                  ))}
                </ul>
              </Reveal>
            ))}
          </div>

          <Reveal>
            <div className="mt-10 flex flex-col gap-3 rounded-2xl border border-line bg-[#fafaf9] px-5 py-5 sm:flex-row sm:items-start sm:gap-6 sm:px-6">
              <p className="eyebrow shrink-0 pt-1">Also on my resume</p>
              <p className="max-w-[80ch] text-[14px] leading-relaxed text-muted">
                <strong className="font-medium text-ink">Docker, TanStack Query, GSAP, Three.js and Figma</strong>{" "}
                come from INVIA and earlier self-directed work. They don&apos;t have a public artifact
                on this site yet, so they are not presented as proof points — the{" "}
                <Link href="/resume" className="link">
                  resume
                </Link>{" "}
                lists them with context.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ============================== ABOUT + CONTACT ============================== */}
      <section className="mx-auto max-w-site px-5 py-20 sm:px-8 sm:py-24">
        <div className="grid gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
          <Reveal>
            <SectionHeading
              eyebrow="06 — About"
              title="Frontend is the product. Full-stack is how I finish it."
              lede="I started in frontend and kept following the problem backwards — into API contracts, database constraints and auth boundaries. Today I'm most useful on teams that care how an interface behaves when the network, the data or the user misbehaves."
            />
            <p className="mt-5 max-w-[62ch] text-[15px] leading-[1.75] text-muted">
              Most recently I was a Front-End Developer Intern at INVIA in Cairo, building ERP
              modules for accounting, invoicing and stock, financial dashboards, and an AI-assisted
              invoice-extraction interface. Before that I completed a Bachelor of Law at Ain Shams
              University — which is probably why I like writing down decisions as much as writing
              components.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/about" className="btn btn-secondary">
                More about me
                <ArrowRight className="h-4 w-4" data-arrow aria-hidden="true" />
              </Link>
              <Link href="/resume" className="btn btn-secondary">
                <FileText className="h-4 w-4" aria-hidden="true" />
                Resume
              </Link>
            </div>
          </Reveal>

          <Reveal delay={100}>
            <div className="card overflow-hidden">
              <div className="flex items-center gap-2.5 border-b border-line bg-ink px-5 py-4 text-paper">
                <Mail className="h-4 w-4 text-cobalt" aria-hidden="true" />
                <p className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-paper/70">
                  Direct line
                </p>
              </div>
              <div className="p-5 sm:p-6">
                <p className="text-[15px] leading-relaxed text-muted">
                  Hiring for a frontend or full-stack role, or need someone to own a product
                  interface end to end? Email is the fastest way to reach me.
                </p>
                <a
                  href={`mailto:${siteConfig.email}`}
                  className="mt-5 block break-all text-[1.15rem] font-semibold tracking-[-0.02em] text-ink underline decoration-cobalt decoration-2 underline-offset-4 transition-colors hover:text-cobalt"
                >
                  {siteConfig.email}
                </a>
                <dl className="mt-6 grid gap-4 border-t border-line pt-5 text-[14px] sm:grid-cols-2">
                  <div>
                    <dt className="eyebrow">Based in</dt>
                    <dd className="mt-1 text-ink">{siteConfig.location}</dd>
                  </div>
                  <div>
                    <dt className="eyebrow">Phone</dt>
                    <dd className="mt-1">
                      <a href={siteConfig.phoneHref} className="link !font-normal">
                        {siteConfig.phone}
                      </a>
                    </dd>
                  </div>
                  <div>
                    <dt className="eyebrow">Email</dt>
                    <dd className="mt-1">
                      <a href={`mailto:${siteConfig.email}`} className="link !font-normal">
                        mohanadelalfy@gmail.com
                      </a>
                    </dd>
                  </div>
                  <div>
                    <dt className="eyebrow">Profiles</dt>
                    <dd className="mt-1 flex flex-wrap gap-x-4 gap-y-1">
                      <a
                        href={siteConfig.github}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="link !font-normal"
                      >
                        GitHub
                      </a>
                      <a
                        href={siteConfig.linkedin}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="link !font-normal"
                      >
                        LinkedIn
                      </a>
                    </dd>
                  </div>
                </dl>
                <a href={`mailto:${siteConfig.email}`} className="btn btn-cobalt mt-7 w-full">
                  Start an email
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
