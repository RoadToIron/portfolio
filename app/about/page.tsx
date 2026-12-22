import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Download, Mail, MapPin } from "lucide-react";
import Reveal from "@/components/reveal";
import SectionHeading from "@/components/section-heading";
import { ogImage, siteConfig } from "@/lib/site";
import { GitHubIcon, LinkedInIcon } from "@/components/brand-icons";

const description =
  "Mohanad Alfy is a full-stack engineer focused on frontend, based in Cairo, Egypt. What he builds, how he works, and the projects behind the portfolio — LOCATE and the Motion & Interaction Lab.";
const ogTitle = "About Mohanad Alfy";

export const metadata: Metadata = {
  title: "About",
  description,
  alternates: { canonical: "/about" },
  openGraph: {
    title: ogTitle,
    description,
    url: "/about",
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

const focusAreas = [
  {
    index: "01",
    title: "Frontend architecture under real constraints",
    body: "I like the moment a page has to stay correct while requests, tabs and people misbehave: optimistic writes that roll back, debounced queries that ignore stale replies, de-duplicated caches, and focus that never disappears. The interesting part is the failure path, not the happy one.",
    proof: { label: "Read the frontend decisions in LOCATE", href: "/work/locate#frontend" },
  },
  {
    index: "02",
    title: "Commerce systems, end to end",
    body: "Catalogue, variants, inventory, checkout, fulfilment and analytics. LOCATE is my clearest proof: three portals over one 15-table PostgreSQL schema, a concurrency-guarded checkout that cannot oversell, and sales reports computed in SQL — and I can walk through every layer of it.",
    proof: { label: "See the backend depth in LOCATE", href: "/work/locate#backend" },
  },
  {
    index: "03",
    title: "Bilingual, keyboard-first interfaces",
    body: "English and Arabic with a real RTL switch, not a mirrored screenshot. Keyboard trails, focus traps, live regions and reduced-motion fallbacks are part of the interaction spec from the start. The Motion & Interaction Lab exists so those behaviours can be tried, not just described.",
    proof: { label: "Try the accessibility labs", href: "/lab" },
  },
];

const principles = [
  {
    title: "Read the failure path first",
    body: "What happens when the request fails, the response is late, the user presses Escape, or the server says no? That is where interfaces break, so that is where I start reading — and designing.",
  },
  {
    title: "Make every claim linkable",
    body: "Every technical statement on this site is meant to lead to a screenshot, a diagram or a line of code. If I cannot show it, I do not claim it — including performance numbers and Lighthouse scores.",
  },
  {
    title: "Keep scope small enough to finish",
    body: "LOCATE launches with cash on delivery by design; the lab simulates latency with timers. A finished, explainable slice is worth more than a half-built platform with a long feature list.",
  },
  {
    title: "Write it down",
    body: "Case studies, runbooks and checklists are part of the deliverable. If the next engineer cannot run the project and understand the tradeoffs from the repository, the work is not finished.",
  },
];

const timeline = [
  {
    when: "Sep 2026 – present",
    role: "Independent Software Engineer",
    place: "LOCATE · multi-brand fashion marketplace",
    body: "Designing and building the storefront, brand dashboard and admin console with Next.js 16, and the FastAPI + PostgreSQL API behind them. Currently local-first while deployment is pending.",
    link: { label: "LOCATE case study", href: "/work/locate" },
    current: true,
  },
  {
    when: "Dec 2026",
    role: "Motion & Interaction Lab",
    place: "Second project · this portfolio",
    body: "Eight keyboard-operable interaction labs driven by one control bar, built with Framer Motion inside this site. Live at /lab.",
    link: { label: "Build notes", href: "/work/motion-lab" },
    current: false,
  },
  {
    when: "Jun 2025 – Feb 2026",
    role: "Front-End Developer Intern",
    place: "INVIA",
    body: "Front-end development as part of a product team.",
    current: false,
  },
  {
    when: "2025",
    role: "Bachelor of Law",
    place: "Ain Shams University · Cairo",
    body: "",
    current: false,
  },
];

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "ProfilePage",
  mainEntity: {
    "@type": "Person",
    name: siteConfig.name,
    jobTitle: "Full-stack engineer focused on frontend",
    email: `mailto:${siteConfig.email}`,
    url: `${siteConfig.url}/about`,
    address: { "@type": "PostalAddress", addressLocality: "Cairo", addressCountry: "EG" },
    sameAs: [siteConfig.github, siteConfig.linkedin],
  },
};

export default function AboutPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
      />

      {/* Hero */}
      <header className="relative overflow-hidden border-b border-line">
        <div
          aria-hidden="true"
          className="bg-grid pointer-events-none absolute inset-0 opacity-70 [mask-image:linear-gradient(to_bottom,black,transparent_92%)]"
        />
        <div className="relative mx-auto max-w-site px-5 pb-12 pt-12 sm:px-8 sm:pb-16 sm:pt-16">
          <p className="eyebrow flex items-center gap-2.5">
            <span aria-hidden="true" className="inline-block h-[2px] w-6 bg-cobalt" />
            About
          </p>
          <div className="mt-5 grid gap-10 lg:grid-cols-[1.25fr_0.75fr] lg:items-end">
            <div>
              <h1 className="display max-w-[19ch] text-balance text-[clamp(2.4rem,5.6vw,3.9rem)]">
                I&rsquo;m Mohanad. I build interfaces — and the systems that keep them honest.
              </h1>
              <div className="mt-6 max-w-[62ch] space-y-4 text-pretty text-[16.5px] leading-[1.75] text-muted">
                <p>
                  I&rsquo;m a full-stack engineer focused on frontend, based in Cairo, Egypt. Most of
                  my work sits where state, accessibility and real data meet: carts that roll back
                  when the server says no, catalogues that ignore late responses, checkout that
                  cannot oversell, and Arabic interfaces that are not an afterthought.
                </p>
                <p>
                  I care about software that can be inspected. This site is built the same way I try
                  to build everything else — typed end to end, tested where it matters, and backed by
                  evidence you can open rather than adjectives you have to trust.
                </p>
              </div>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link href="/work/locate" className="btn btn-primary">
                  Read the LOCATE case study
                  <ArrowRight className="h-4 w-4" data-arrow aria-hidden="true" />
                </Link>
                <a href="/resume.pdf" className="btn btn-secondary" download>
                  <Download className="h-4 w-4" aria-hidden="true" />
                  Download resume
                </a>
              </div>
            </div>

            <aside aria-label="At a glance" className="rounded-2xl border border-line-strong/70 bg-white p-6 shadow-[0_24px_60px_-50px_rgba(10,10,10,0.45)]">
              <p className="eyebrow">At a glance</p>
              <dl className="mt-5 space-y-4 text-[14px]">
                <div className="grid grid-cols-[auto_1fr] gap-x-3">
                  <MapPin className="row-span-2 mt-0.5 h-4 w-4 shrink-0 text-cobalt" aria-hidden="true" />
                  <dt className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-muted">Based in</dt>
                  <dd className="mt-0.5 text-ink">Cairo, Egypt</dd>
                </div>
                <div className="grid grid-cols-[auto_1fr] gap-x-3">
                  <span className="row-span-2 mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" aria-hidden="true" />
                  <dt className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-muted">Currently</dt>
                  <dd className="mt-0.5 text-ink">
                    Building LOCATE independently; open to frontend and full-stack roles
                  </dd>
                </div>
                <div className="grid grid-cols-[auto_1fr] gap-x-3">
                  <Mail className="row-span-2 mt-0.5 h-4 w-4 shrink-0 text-cobalt" aria-hidden="true" />
                  <dt className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-muted">Email</dt>
                  <dd className="mt-0.5 min-w-0">
                    <a href={`mailto:${siteConfig.email}`} className="arrow-link break-all !text-[14px]">
                      {siteConfig.email}
                    </a>
                  </dd>
                </div>
                <div className="grid grid-cols-[auto_1fr] gap-x-3">
                  <span className="row-span-2 mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-cobalt" aria-hidden="true" />
                  <dt className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-muted">Phone</dt>
                  <dd className="mt-0.5">
                    <a href={siteConfig.phoneHref} className="text-ink underline decoration-line-strong underline-offset-4 transition-colors hover:decoration-ink">
                      {siteConfig.phone}
                    </a>
                  </dd>
                </div>
              </dl>
              <div className="mt-6 flex flex-wrap gap-2 border-t border-line pt-5">
                <a
                  href={siteConfig.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-9 items-center gap-2 rounded-lg border border-line-strong bg-white px-3 text-[13px] font-medium text-ink transition-colors hover:border-ink"
                >
                  <GitHubIcon className="h-4 w-4" />
                  GitHub
                  <ArrowUpRight className="h-3.5 w-3.5 text-muted" aria-hidden="true" />
                </a>
                <a
                  href={siteConfig.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-9 items-center gap-2 rounded-lg border border-line-strong bg-white px-3 text-[13px] font-medium text-ink transition-colors hover:border-ink"
                >
                  <LinkedInIcon className="h-4 w-4" />
                  LinkedIn
                  <ArrowUpRight className="h-3.5 w-3.5 text-muted" aria-hidden="true" />
                </a>
              </div>
            </aside>
          </div>
        </div>
      </header>

      {/* What I like building */}
      <section className="mx-auto max-w-site px-5 py-16 sm:px-8 sm:py-20">
        <Reveal>
          <SectionHeading
            eyebrow="01 — What I like building"
            title="Three problems I keep choosing."
            lede="They overlap on purpose: the frontend is where the user meets the data, so that is where I start — and then I follow the problem down into the API and the database."
          />
        </Reveal>
        <div className="mt-10 grid gap-5 lg:grid-cols-3">
          {focusAreas.map((area, index) => (
            <Reveal key={area.index} delay={index * 80} className="h-full">
              <article className="card flex h-full flex-col p-6 sm:p-7">
                <span className="font-mono text-[11px] tracking-[0.1em] text-cobalt">{area.index}</span>
                <h3 className="mt-3 text-[1.2rem] font-semibold leading-snug tracking-[-0.02em] text-ink">
                  {area.title}
                </h3>
                <p className="mt-3 flex-1 text-[14.5px] leading-relaxed text-muted">{area.body}</p>
                <Link href={area.proof.href} className="arrow-link mt-6 !text-[13.5px]">
                  {area.proof.label}
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      {/* How I work + timeline */}
      <section className="border-y border-line bg-white">
        <div className="mx-auto grid max-w-site gap-14 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          <Reveal>
            <p className="eyebrow flex items-center gap-2.5">
              <span aria-hidden="true" className="inline-block h-[2px] w-6 bg-cobalt" />
              02 — How I work
            </p>
            <h2 className="display mt-4 text-balance text-[clamp(1.9rem,4vw,2.6rem)]">
              Four habits you can see in the work.
            </h2>
            <ul className="mt-8 space-y-6">
              {principles.map((item) => (
                <li key={item.title} className="border-l-2 border-line pl-5">
                  <h3 className="text-[1.02rem] font-semibold tracking-[-0.015em] text-ink">{item.title}</h3>
                  <p className="mt-1.5 text-[14.5px] leading-relaxed text-muted">{item.body}</p>
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal delay={100}>
            <p className="eyebrow flex items-center gap-2.5">
              <span aria-hidden="true" className="inline-block h-[2px] w-6 bg-cobalt" />
              03 — Timeline
            </p>
            <h2 className="display mt-4 text-balance text-[clamp(1.9rem,4vw,2.6rem)]">
              Where the work comes from.
            </h2>
            <ol className="mt-8 space-y-0">
              {timeline.map((item) => (
                <li key={`${item.when}-${item.role}`} className="relative grid gap-1.5 pb-8 pl-7 last:pb-0 sm:grid-cols-[150px_1fr] sm:gap-6 sm:pl-0">
                  <span
                    aria-hidden="true"
                    className={`absolute left-[5px] top-[7px] h-2.5 w-2.5 rounded-full ring-4 ring-white sm:hidden ${
                      item.current ? "bg-cobalt" : "bg-line-strong"
                    }`}
                  />
                  <span className="absolute bottom-0 left-[9px] top-0 hidden w-px bg-line sm:block" aria-hidden="true" />
                  <span
                    aria-hidden="true"
                    className={`absolute left-[5px] top-[7px] hidden h-2.5 w-2.5 rounded-full ring-4 ring-white sm:block ${
                      item.current ? "bg-cobalt" : "bg-line-strong"
                    }`}
                  />
                  <span className="font-mono text-[11px] uppercase tracking-[0.1em] text-muted sm:pt-[3px] sm:pl-7">
                    {item.when}
                  </span>
                  <div className="sm:pl-7">
                    <h3 className="text-[1.02rem] font-semibold tracking-[-0.015em] text-ink">
                      {item.role}
                    </h3>
                    <p className="mt-0.5 text-[13.5px] font-medium text-cobalt-strong">{item.place}</p>
                    {item.body ? (
                      <p className="mt-2 max-w-[52ch] text-[14.5px] leading-relaxed text-muted">{item.body}</p>
                    ) : null}
                    {item.link ? (
                      <Link href={item.link.href} className="arrow-link mt-3 !text-[13px]">
                        {item.link.label}
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    ) : null}
                  </div>
                </li>
              ))}
            </ol>
          </Reveal>
        </div>
      </section>

      {/* Contact */}
      <section className="mx-auto max-w-site px-5 py-16 sm:px-8 sm:py-20">
        <Reveal>
          <div className="grid gap-8 rounded-2xl border border-line-strong/70 bg-white p-7 sm:p-10 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
            <div>
              <p className="eyebrow">04 — Contact</p>
              <h2 className="display mt-4 max-w-[20ch] text-balance text-[clamp(1.8rem,3.6vw,2.5rem)]">
                If you&rsquo;re hiring for frontend or full-stack, I&rsquo;d like to hear about it.
              </h2>
              <p className="mt-4 max-w-[56ch] text-[15.5px] leading-relaxed text-muted">
                I&rsquo;m based in Cairo and open to remote roles and contract work. The fastest way to
                reach me is email; the resume below has the short version of everything on this site.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <a href={`mailto:${siteConfig.email}`} className="btn btn-primary">
                  <Mail className="h-4 w-4" aria-hidden="true" />
                  Email me
                </a>
                <Link href="/resume" className="btn btn-secondary">
                  View resume
                  <ArrowRight className="h-4 w-4" data-arrow aria-hidden="true" />
                </Link>
              </div>
            </div>
            <ul className="space-y-3 rounded-xl border border-line bg-[#faf9f7] p-5 text-[14px]">
              <li className="flex items-center justify-between gap-4">
                <span className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-muted">Email</span>
                <a href={`mailto:${siteConfig.email}`} className="font-medium text-ink underline decoration-line-strong underline-offset-4 hover:decoration-ink">
                  {siteConfig.email}
                </a>
              </li>
              <li className="flex items-center justify-between gap-4">
                <span className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-muted">Phone</span>
                <a href={siteConfig.phoneHref} className="font-medium text-ink underline decoration-line-strong underline-offset-4 hover:decoration-ink">
                  {siteConfig.phone}
                </a>
              </li>
              <li className="flex items-center justify-between gap-4">
                <span className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-muted">GitHub</span>
                <a href={siteConfig.github} target="_blank" rel="noopener noreferrer" className="font-medium text-ink underline decoration-line-strong underline-offset-4 hover:decoration-ink">
                  moalfy7
                </a>
              </li>
              <li className="flex items-center justify-between gap-4">
                <span className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-muted">LinkedIn</span>
                <a href={siteConfig.linkedin} target="_blank" rel="noopener noreferrer" className="font-medium text-ink underline decoration-line-strong underline-offset-4 hover:decoration-ink">
                  Mohanad Alfy
                </a>
              </li>
            </ul>
          </div>
        </Reveal>
      </section>
    </>
  );
}
