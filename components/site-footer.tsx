import { siteConfig } from "@/lib/site";

/**
 * The contact block doubles as the footer, so every page ends the same way.
 * On the home page it is the "contact" section in the reading order.
 */
export default function SiteFooter() {
  return (
    <footer id="contact" className="no-print border-t border-line bg-panel text-body">
      <div className="mx-auto max-w-site px-4 pb-10 pt-16 sm:px-8 sm:pt-24">
        <h2 className="display max-w-[14ch] text-[clamp(2.4rem,7vw,5rem)] text-ink">
          Got a role or a project? Email me.
        </h2>
        <p className="mt-6 max-w-[52ch] text-[17px] leading-relaxed">
          I&apos;m looking for frontend or full-stack work, remote or in Cairo. Tell me what the
          product is and what&apos;s broken.
        </p>
        <a
          href={`mailto:${siteConfig.email}`}
          className="link heading mt-8 inline-block break-all text-[clamp(1.5rem,4.6vw,3rem)] text-teal"
        >
          {siteConfig.email}
        </a>

        <ul className="mt-12 flex flex-wrap gap-x-8 gap-y-3 text-[16px] font-medium text-ink">
          <li>
            <a href={siteConfig.linkedin} className="link" target="_blank" rel="noopener noreferrer">
              LinkedIn
            </a>
          </li>
          <li>
            <a href={siteConfig.github} className="link" target="_blank" rel="noopener noreferrer">
              GitHub
            </a>
          </li>
          <li>
            <a href="/resume.pdf" className="link">
              Resume (PDF)
            </a>
          </li>
          <li>
            <a href={siteConfig.phoneHref} className="link">
              {siteConfig.phone}
            </a>
          </li>
        </ul>

        <div className="mt-16 flex flex-col gap-2 border-t border-line-strong pt-6 text-[14px] text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>&copy; 2026 Mohanad Alfy. Made in Cairo.</p>
          <p lang="ar" dir="rtl" className="text-[16px] font-bold text-teal">
            {siteConfig.nameAr}
          </p>
        </div>
      </div>
    </footer>
  );
}
