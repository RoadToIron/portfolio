import { resolveSiteUrl } from "./site-url";

export const siteConfig = {
  name: "Mohanad Alfy",
  nameAr: "مهند الالفي",
  role: "Full-stack engineer focused on frontend",
  location: "Cairo, Egypt",
  email: "mohanadelalfy@gmail.com",
  phone: "+20 100 463 5650",
  phoneHref: "tel:+201004635650",
  github: "https://github.com/moalfy7",
  linkedin: "https://www.linkedin.com/in/mohanad-alfy-949157325/",
  /** Resolved once in lib/site-url.ts and inlined by next.config.ts. */
  url: process.env.NEXT_PUBLIC_SITE_URL || resolveSiteUrl(),
  description:
    "Mohanad Alfy is a full-stack engineer in Cairo, working mostly on the frontend. Main project: LOCATE, a multi-brand fashion marketplace in English and Arabic, built with Next.js, FastAPI and PostgreSQL.",
} as const;

export const inviaRole = "Front-End Developer Intern";

/**
 * Shared social card (public/og.png, rendered by `npm run og:image`). Pages
 * that define their own openGraph / twitter blocks must include this, because
 * nested metadata replaces the parent block rather than merging into it.
 */
export const ogImage = {
  url: "/og.png",
  width: 1200,
  height: 630,
  alt: "Mohanad Alfy, مهند الالفي. Full-stack engineer focused on frontend, Cairo.",
} as const;

export const primaryNav = [
  { href: "/#work", label: "Work" },
  { href: "/lab", label: "Lab" },
  { href: "/resume", label: "Resume" },
] as const;
