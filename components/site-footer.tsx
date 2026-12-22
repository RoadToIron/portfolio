import Link from "next/link";
import { ArrowUpRight, Mail } from "lucide-react";
import { siteConfig } from "@/lib/site";
import { GitHubIcon, LinkedInIcon } from "@/components/brand-icons";

const footerNav = [
  { href: "/work/locate", label: "LOCATE case study" },
  { href: "/work/motion-lab", label: "Motion Lab case study" },
  { href: "/lab", label: "Interactive lab" },
  { href: "/about", label: "About" },
  { href: "/resume", label: "Resume" },
];

export default function SiteFooter() {
  return (
    <footer className="no-print relative overflow-hidden bg-ink text-paper">
      <div aria-hidden="true" className="bg-grid-dark pointer-events-none absolute inset-0 opacity-60" />
      <div className="relative mx-auto max-w-site px-5 py-16 sm:px-8 sm:py-20">
        <div className="grid gap-12 lg:grid-cols-[1.3fr_1fr]">
          <div>
            <p className="eyebrow !text-paper/65">Next step</p>
            <h2 className="display mt-4 max-w-[16ch] text-4xl text-paper sm:text-5xl">
              Have a frontend problem worth taking seriously?
            </h2>
            <p className="mt-5 max-w-[52ch] text-[15px] leading-relaxed text-paper/65">
              I&apos;m open to frontend and full-stack roles and contract work, remote or in Cairo.
              Send a note with the problem, the stack and the timeline.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href={`mailto:${siteConfig.email}`} className="btn btn-cobalt">
                <Mail className="h-4 w-4" aria-hidden="true" />
                {siteConfig.email}
              </a>
              <a
                href={siteConfig.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-on-dark"
              >
                <LinkedInIcon className="h-[15px] w-[15px]" />
                LinkedIn
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8">
            <div>
              <p className="eyebrow !text-paper/65">Explore</p>
              <ul className="mt-4 space-y-2.5 text-sm">
                {footerNav.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="text-paper/75 transition-colors hover:text-paper"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="eyebrow !text-paper/65">Elsewhere</p>
              <ul className="mt-4 space-y-2.5 text-sm">
                <li>
                  <a
                    href={siteConfig.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-paper/75 transition-colors hover:text-paper"
                  >
                    <GitHubIcon className="h-4 w-4" />
                    GitHub
                    <ArrowUpRight className="h-3.5 w-3.5 opacity-60" aria-hidden="true" />
                  </a>
                </li>
                <li>
                  <a
                    href={siteConfig.phoneHref}
                    className="text-paper/75 transition-colors hover:text-paper"
                  >
                    {siteConfig.phone}
                  </a>
                </li>
                <li className="text-paper/65">Cairo, Egypt</li>
              </ul>
              <p className="eyebrow mt-8 !text-paper/65">Downloads</p>
              <ul className="mt-4 space-y-2.5 text-sm">
                <li>
                  <a href="/resume.pdf" className="text-paper/75 transition-colors hover:text-paper">
                    Resume (PDF)
                  </a>
                </li>
                <li>
                  <a
                    href="/demo/locate-walkthrough.mp4"
                    className="text-paper/75 transition-colors hover:text-paper"
                  >
                    LOCATE walkthrough (85s video)
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-16 flex flex-col gap-3 border-t border-white/10 pt-6 text-[13px] text-paper/65 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 Mohanad Alfy. Built and maintained by me.</p>
          <p className="font-mono text-[11px] uppercase tracking-[0.14em]">
            Next.js 16 · Tailwind CSS v4 · MDX · Framer Motion
          </p>
        </div>
      </div>
    </footer>
  );
}
