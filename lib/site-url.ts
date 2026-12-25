/**
 * The one place the public origin is decided.
 *
 * Order: NEXT_PUBLIC_SITE_URL, then Vercel's VERCEL_PROJECT_PRODUCTION_URL
 * (set automatically on every Vercel build, previews included, to the
 * production domain), then localhost for `next dev`.
 *
 * next.config.ts calls this at build time, refuses a production build that
 * resolves to a local address, and inlines the result as NEXT_PUBLIC_SITE_URL
 * so every route reads the same value.
 */
const LOCAL_ORIGIN = "http://localhost:3100";

export function resolveSiteUrl(env: NodeJS.ProcessEnv = process.env): string {
  const explicit = env.NEXT_PUBLIC_SITE_URL?.trim();
  const vercel = env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  const raw = explicit || (vercel ? `https://${vercel}` : LOCAL_ORIGIN);
  return raw.replace(/\/+$/, "");
}

export function isLocalUrl(url: string): boolean {
  try {
    const { hostname } = new URL(url);
    return (
      hostname === "localhost" ||
      hostname.endsWith(".localhost") ||
      hostname === "127.0.0.1" ||
      hostname === "0.0.0.0" ||
      hostname === "[::1]"
    );
  } catch {
    return true;
  }
}
