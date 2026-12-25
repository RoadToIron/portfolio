import { useId, type ReactNode } from "react";
import type { Transition } from "framer-motion";
import { Keyboard, RotateCcw } from "lucide-react";

/* Shared settings, palettes and the card shell for the Motion Lab.
   No framer-motion runtime in here, so a single lab can be embedded
   elsewhere (the home page) without pulling in the whole lab. */

export type EasingKey = "expo" | "standard" | "spring";
export type Theme = "light" | "dark";

export type Settings = {
  duration: number;
  distance: number;
  easing: EasingKey;
  reduced: boolean;
  theme: Theme;
};

export const DEFAULTS: Settings = {
  duration: 320,
  distance: 12,
  easing: "expo",
  reduced: false,
  theme: "dark",
};

export const CUBIC = {
  expo: [0.22, 1, 0.36, 1],
  standard: [0.4, 0, 0.2, 1],
} as const;

type Cubic = readonly [number, number, number, number];

export function effectiveEase(easing: EasingKey): Cubic {
  return easing === "spring" ? CUBIC.standard : CUBIC[easing];
}

/** Transition for transform / layout motion, honouring reduced motion. */
export function motionTransition(settings: Settings, reduce: boolean, delay = 0): Transition {
  if (reduce) return { duration: 0, delay: 0 };
  if (settings.easing === "spring") {
    return { type: "spring", stiffness: 240, damping: 24, delay };
  }
  return { duration: settings.duration / 1000, ease: effectiveEase(settings.easing), delay };
}

/** Transition for opacity-only motion. */
export function fadeTransition(settings: Settings, reduce: boolean): Transition {
  return { duration: reduce ? 0 : Math.min(settings.duration, 360) / 1000, ease: CUBIC.standard };
}

/* The lab's original two palettes: navy + teal (default) and a light one. */
export const PALETTE = {
  light: {
    page: "bg-[#f4f3f1] text-[#0a0a0a]",
    bar: "border-[#e7e5e4] bg-[#f4f3f1]/95",
    card: "border-[#d6d3d1] bg-white text-[#0a0a0a]",
    header: "border-[#e7e5e4]",
    stage: "border-[#e7e5e4] bg-[#f6f5f3]",
    muted: "text-[#57534e]",
    faint: "text-[#57534e]",
    btn: "border-[#d6d3d1] bg-white text-[#0a0a0a] hover:border-[#0a0a0a]",
    btnPrimary: "bg-[#0a0a0a] text-[#fafaf9] hover:bg-[#2563eb]",
    input: "border-[#d6d3d1] bg-white text-[#0a0a0a] placeholder:text-[#57534e]",
    chip: "border-[#e7e5e4] bg-white text-[#57534e]",
    ok: "border-emerald-200 bg-emerald-50 text-emerald-800",
    bad: "border-red-200 bg-red-50 text-red-700",
    info: "border-[#2563eb]/25 bg-[#2563eb]/10 text-[#1d4ed8]",
    neutral: "border-[#d6d3d1] bg-white text-[#57534e]",
    row: "border-[#e7e5e4] bg-white",
    rail: "bg-[#d6d3d1]",
    dotA: "bg-[#2563eb]",
    dotB: "bg-[#0a0a0a]",
    overlay: "bg-[#0a0a0a]/35",
    drawer: "border-[#d6d3d1] bg-white text-[#0a0a0a]",
    code: "bg-[#efeeec] text-[#0a0a0a]",
    activeTab: "bg-[#0a0a0a]",
    activeTabText: "text-[#fafaf9]",
    toast: "border-[#d6d3d1] bg-white text-[#0a0a0a]",
    badge: "bg-[#2563eb] text-white",
    focus: "focus-visible:border-[#2563eb]",
    toggleOn: "bg-[#2563eb]",
    accent: "accent-[#2563eb]",
    warn: "text-amber-700",
    check: "text-[#2563eb]",
    link: "underline decoration-[#2563eb] underline-offset-4 hover:text-[#2563eb]",
  },
  dark: {
    page: "bg-navy text-body",
    bar: "border-line bg-navy/95",
    card: "border-line bg-[#152036] text-ink",
    header: "border-line",
    stage: "border-line bg-[#0b1120]",
    muted: "text-muted",
    faint: "text-muted",
    btn: "border-line-strong bg-transparent text-ink hover:border-teal/60 hover:text-teal",
    btnPrimary: "bg-teal text-navy hover:bg-teal-soft",
    input: "border-line-strong bg-[#0b1120] text-ink placeholder:text-muted",
    chip: "border-line-strong bg-[#152036] text-body",
    ok: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
    bad: "border-red-500/30 bg-red-500/10 text-red-300",
    info: "border-teal/30 bg-teal/10 text-teal",
    neutral: "border-line-strong bg-[#152036] text-body",
    row: "border-line bg-[#0b1120]",
    rail: "bg-line-strong",
    dotA: "bg-teal",
    dotB: "bg-body",
    overlay: "bg-[#020617]/75",
    drawer: "border-line-strong bg-[#152036] text-ink",
    code: "bg-line text-ink",
    activeTab: "bg-teal",
    activeTabText: "text-navy",
    toast: "border-line-strong bg-[#172033] text-ink",
    badge: "bg-teal text-navy",
    focus: "focus-visible:border-teal",
    toggleOn: "bg-teal",
    accent: "accent-[#64ffda]",
    warn: "text-amber-300",
    check: "text-teal",
    link: "underline decoration-teal/60 underline-offset-4 hover:text-teal",
  },
} as const;

export type Palette = (typeof PALETTE)[Theme];

export type LabProps = {
  settings: Settings;
  reduce: boolean;
  pal: Palette;
};

export function LabCard({
  title,
  summary,
  hint,
  pal,
  children,
  onReset,
  headingLevel = 2,
}: {
  title: string;
  summary: string;
  hint: ReactNode;
  pal: Palette;
  children: ReactNode;
  onReset?: () => void;
  headingLevel?: 2 | 3;
}) {
  const id = useId();
  const Heading = headingLevel === 2 ? "h2" : "h3";
  return (
    <section
      aria-labelledby={`${id}-title`}
      className={`flex h-full flex-col overflow-hidden rounded-md border ${pal.card}`}
    >
      <header className={`flex items-start justify-between gap-4 border-b px-4 py-4 sm:px-6 ${pal.header}`}>
        <div className="min-w-0">
          <Heading id={`${id}-title`} className="heading text-[17px]">
            {title}
          </Heading>
          <p className={`mt-1.5 text-[14px] leading-relaxed ${pal.muted}`}>{summary}</p>
        </div>
        {onReset ? (
          <button
            type="button"
            onClick={onReset}
            className={`inline-flex h-9 shrink-0 items-center gap-1.5 rounded border px-2.5 text-[13px] font-medium transition-colors ${pal.btn}`}
            aria-label={`Reset: ${title}`}
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reset
          </button>
        ) : null}
      </header>

      <div className="flex flex-1 flex-col gap-4 p-4 sm:p-6">
        <div className={`relative rounded border p-4 sm:p-5 ${pal.stage}`}>{children}</div>
        <p className={`flex items-start gap-2 text-[13.5px] leading-relaxed ${pal.muted}`}>
          <Keyboard className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{hint}</span>
        </p>
      </div>
    </section>
  );
}

export function StatusLine({
  pal,
  children,
  tone = "neutral",
}: {
  pal: Palette;
  children: ReactNode;
  tone?: "neutral" | "ok" | "bad" | "info";
}) {
  return (
    <p
      role="status"
      aria-live="polite"
      className={`flex min-h-[36px] items-center gap-2 rounded border px-3 py-1.5 text-[13px] leading-snug ${pal[tone]}`}
    >
      {children}
    </p>
  );
}

export function SmallLabel({ children, pal }: { children: ReactNode; pal: Palette }) {
  return <span className={`text-[13px] font-medium ${pal.muted}`}>{children}</span>;
}
