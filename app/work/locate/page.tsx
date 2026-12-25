import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import LocateCaseStudy from "@/content/work/locate.mdx";
import { ogImage } from "@/lib/site";

const description =
  "LOCATE, a multi-brand fashion marketplace for Egypt in English and Arabic. The problem, the decisions, the product import, and a tour of the storefront and consoles.";
const ogTitle = "LOCATE case study | Mohanad Alfy";

export const metadata: Metadata = {
  title: "LOCATE case study",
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

export default function LocatePage() {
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
              LOCATE
            </li>
          </ol>
        </nav>
        <h1 className="display mt-6 text-[clamp(3.5rem,13vw,6rem)] text-ink">LOCATE</h1>
        <p className="mt-4 max-w-[34ch] text-[20px] leading-snug sm:text-[26px]">
          A multi-brand fashion marketplace for Egypt, in English and Arabic.
        </p>
        <p className="mt-4 text-[16px] text-muted">Built solo, frontend to database. September 2026 to now.</p>
      </header>

      <div className="border-y border-line bg-panel">
        <div className="mx-auto max-w-site px-4 py-8 sm:px-8 sm:py-12">
          <Image
            src="/screenshots/locate-storefront.webp"
            alt="LOCATE storefront home page: category navigation, the LOCATE wordmark, and a full-width beach photo with the campaign line Summer in session."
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
          <LocateCaseStudy />
        </article>

        <div className="mt-16 border-t border-line-strong pt-8">
          <p className="text-[15px] text-muted">Next</p>
          <Link href="/work/motion-lab" className="link heading mt-1 inline-block text-[clamp(1.8rem,5vw,2.6rem)] text-ink">
            Motion Lab
          </Link>
          <p className="mt-2 max-w-[52ch] text-[17px] leading-relaxed">
            Eight interaction demos. The products in them are borrowed from LOCATE.
          </p>
        </div>
      </div>
    </>
  );
}
