import type { ReactNode } from "react";

type BrowserFrameProps = {
  url?: string;
  children: ReactNode;
  className?: string;
  tone?: "light" | "dark";
  compact?: boolean;
};

/**
 * Purely presentational browser chrome around a real screenshot.
 * The URL label is decorative: pass a descriptive label, not a fake link.
 */
export default function BrowserFrame({
  url,
  children,
  className = "",
  tone = "light",
  compact = false,
}: BrowserFrameProps) {
  const dark = tone === "dark";
  return (
    <div
      className={`overflow-hidden rounded-xl border shadow-[0_30px_70px_-45px_rgba(10,10,10,0.55)] ${
        dark ? "border-white/12 bg-[#141416]" : "border-line-strong/70 bg-white"
      } ${className}`}
    >
      <div
        className={`grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 border-b px-3.5 ${
          compact ? "h-8" : "h-9"
        } ${dark ? "border-white/10 bg-[#18181b]" : "border-line bg-[#f5f4f2]"}`}
      >
        <span aria-hidden="true" className="flex shrink-0 gap-1.5">
          <span className={`h-2.5 w-2.5 rounded-full ${dark ? "bg-white/15" : "bg-line-strong"}`} />
          <span className={`h-2.5 w-2.5 rounded-full ${dark ? "bg-white/15" : "bg-line-strong"}`} />
          <span className={`h-2.5 w-2.5 rounded-full ${dark ? "bg-white/15" : "bg-line-strong"}`} />
        </span>
        {url ? (
          <span
            className={`mx-auto block h-5 min-w-0 max-w-full truncate rounded-full px-3 font-mono text-[10px] leading-5 tracking-[0.04em] ${
              dark ? "bg-white/[0.06] text-paper/65" : "bg-white text-muted"
            }`}
          >
            {url}
          </span>
        ) : (
          <span aria-hidden="true" />
        )}
        <span aria-hidden="true" className="w-[42px] shrink-0" />
      </div>
      {children}
    </div>
  );
}
