import createMDX from "@next/mdx";
import { PHASE_PRODUCTION_BUILD } from "next/constants";
import type { NextConfig } from "next";
import { isLocalUrl, resolveSiteUrl } from "./lib/site-url";

const siteUrl = resolveSiteUrl();

const nextConfig: NextConfig = {
  pageExtensions: ["ts", "tsx", "md", "mdx"],
  cacheComponents: true,
  partialPrefetching: true,
  devIndicators: false,
  env: {
    // Inlined everywhere, so metadata, sitemap, robots and JSON-LD agree.
    NEXT_PUBLIC_SITE_URL: siteUrl,
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

const withMDX = createMDX({
  options: {
    // Turbopack needs plugins referenced by name (see Next.js MDX guide).
    remarkPlugins: ["remark-gfm"],
    rehypePlugins: ["rehype-slug"],
  },
});

export default function config(phase: string): NextConfig {
  if (phase === PHASE_PRODUCTION_BUILD && isLocalUrl(siteUrl)) {
    throw new Error(
      `Site URL resolved to ${siteUrl}. Set NEXT_PUBLIC_SITE_URL to the public origin ` +
        "(on Vercel, VERCEL_PROJECT_PRODUCTION_URL is used automatically when system " +
        "environment variables are exposed)."
    );
  }
  return withMDX(nextConfig);
}
