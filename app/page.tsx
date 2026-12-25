import type { Metadata } from "next";
import Link from "next/link";
import { inviaRole, siteConfig } from "@/lib/site";
import LocateShowcase from "@/components/home/locate-showcase";
import OptimisticLab from "@/components/lab/optimistic-lab";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

type Entry = { when: string; role: string; org: string; href?: string; body?: string };

const experience: Entry[] = [
  {
    when: "Sep 2026 to now",
    role: "Independent Software Engineer",
    org: "LOCATE",
    href: "/work/locate",
    body: "Storefront, brand console, admin console, API and database. Solo.",
  },
  {
    when: "Jun 2025 to Feb 2026",
    role: inviaRole,
    org: "INVIA",
    body: "ERP modules for accounting, invoicing and inventory, financial dashboards with charts and reports, and a chatbot interface that pulls structured data out of invoices. React and TypeScript, with TanStack Query against REST APIs.",
  },
  {
    when: "2025",
    role: "Bachelor of Law",
    org: "Ain Shams University",
  },
];

const tools =
  "TypeScript, React, Next.js, Tailwind CSS, Framer Motion, TanStack Query, Recharts, Python, FastAPI, SQLAlchemy, PostgreSQL, Clerk, Git and Docker.";

export default function HomePage() {
  return (
    <>
      {/* Intro: kept short so the top of LOCATE shows on a 390x844 screen. */}
      <section aria-labelledby="intro-title" className="mx-auto max-w-site px-4 pb-10 pt-6 sm:px-8 sm:pb-14 sm:pt-10">
        <p
          lang="ar"
          dir="rtl"
          className="display select-none whitespace-nowrap pb-[0.42em] text-teal text-[clamp(2.8rem,13.6vw,11rem)] leading-[1.2] tracking-normal"
        >
          {siteConfig.nameAr}
        </p>
        <div className="mt-1 lg:max-w-[46rem]">
          <h1 id="intro-title" className="display text-[clamp(2.3rem,6.4vw,4.75rem)] text-ink">
            Mohanad Alfy
          </h1>
          <p className="mt-3 max-w-[36ch] text-[18px] leading-snug sm:text-[22px]">
            I&apos;m a full-stack developer in Cairo, and the frontend is where I spend most of my
            time.
          </p>
          <a href="#work" className="link mt-5 inline-block text-[17px] font-semibold text-teal">
            See the work
          </a>
        </div>
      </section>

      <div id="work">
        <LocateShowcase />

        {/* Motion Lab: one real demo, usable right here. */}
        <section aria-labelledby="lab-title" className="border-b border-line">
          <div className="mx-auto grid max-w-site gap-8 px-4 py-16 sm:px-8 sm:py-24 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-4">
              <h2 id="lab-title" className="display text-[clamp(2.4rem,6vw,4rem)] text-ink">
                Motion Lab
              </h2>
              <p className="mt-5 text-[17px] leading-relaxed">
                Eight small demos of things product interfaces get wrong: saves that fail, search
                replies that arrive out of order, drawers that lose focus, toasts that vanish while
                you read them.
              </p>
              <p className="mt-4 text-[17px] leading-relaxed">
                This is one of them. Try to break it.
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-4">
                <Link href="/lab" prefetch={false} className="btn btn-teal">
                  Open all eight
                </Link>
                <Link href="/work/motion-lab" className="link text-[16px] font-semibold text-ink">
                  Why I built it
                </Link>
              </div>
            </div>
            <div className="lg:col-span-8">
              <OptimisticLab headingLevel={3} />
            </div>
          </div>
        </section>
      </div>

      {/* Story */}
      <section aria-labelledby="story-title" className="mx-auto max-w-site px-4 py-16 sm:px-8 sm:py-24">
        <div className="grid gap-6 lg:grid-cols-12">
          <h2 id="story-title" className="display text-[clamp(2.4rem,6vw,4rem)] text-ink lg:col-span-5">
            Law degree,
            <br />
            then code.
          </h2>
          <div className="space-y-5 text-[19px] leading-relaxed sm:text-[21px] lg:col-span-7 lg:pt-3">
            <p>I have a law degree from Ain Shams University, class of 2025.</p>
            <p>
              I&apos;ve always been fascinated by technology and code, and I like building things,
              so that&apos;s what I do now.
            </p>
            <p>
              In June 2025 I started as a front-end intern at INVIA. Since September 2026 I&apos;ve
              been building LOCATE.
            </p>
            <p>
              Outside work it&apos;s Real Madrid, chess, Rocket League and Path of Exile 2.
            </p>
          </div>
        </div>
      </section>

      {/* Experience */}
      <section aria-labelledby="experience-title" className="border-t border-line">
        <div className="mx-auto max-w-site px-4 py-16 sm:px-8 sm:py-24">
          <h2 id="experience-title" className="display text-[clamp(2.4rem,6vw,4rem)] text-ink">
            Experience
          </h2>
          <ol className="mt-10 divide-y divide-line border-y border-line">
            {experience.map((item) => (
              <li key={item.org} className="grid gap-2 py-7 md:grid-cols-12 md:gap-8">
                <p className="text-[15px] font-medium text-muted md:col-span-3 md:pt-1">{item.when}</p>
                <div className="md:col-span-9">
                  <h3 className="heading text-[21px] text-ink sm:text-[24px]">
                    {item.href ? (
                      <Link href={item.href} className="link">
                        {item.org}
                      </Link>
                    ) : (
                      item.org
                    )}
                    <span className="font-normal text-muted">, {item.role}</span>
                  </h3>
                  {item.body ? <p className="mt-2 max-w-[62ch] text-[17px] leading-relaxed">{item.body}</p> : null}
                </div>
              </li>
            ))}
          </ol>
          <p className="mt-10 max-w-[70ch] text-[17px] leading-relaxed">
            <span className="font-semibold text-ink">What I use:</span> {tools}
          </p>
          <Link href="/resume" className="btn btn-teal-outline mt-8">
            Full resume
          </Link>
        </div>
      </section>
    </>
  );
}
