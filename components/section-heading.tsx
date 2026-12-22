import type { ReactNode } from "react";

type SectionHeadingProps = {
  eyebrow: string;
  title: ReactNode;
  lede?: ReactNode;
  aside?: ReactNode;
  tone?: "light" | "dark";
  className?: string;
};

export default function SectionHeading({
  eyebrow,
  title,
  lede,
  aside,
  tone = "light",
  className = "",
}: SectionHeadingProps) {
  const dark = tone === "dark";
  return (
    <div className={`flex flex-col gap-6 md:flex-row md:items-end md:justify-between ${className}`}>
      <div className="max-w-[36rem]">
        <p className={`eyebrow flex items-center gap-2.5 ${dark ? "!text-paper/65" : ""}`}>
          <span aria-hidden="true" className="inline-block h-[2px] w-6 bg-cobalt" />
          {eyebrow}
        </p>
        <h2
          className={`display mt-4 text-balance text-[clamp(1.9rem,4vw,2.75rem)] ${
            dark ? "text-paper" : "text-ink"
          }`}
        >
          {title}
        </h2>
        {lede ? (
          <p
            className={`mt-4 max-w-[54ch] text-pretty text-[16px] leading-relaxed ${
              dark ? "text-paper/65" : "text-muted"
            }`}
          >
            {lede}
          </p>
        ) : null}
      </div>
      {aside ? <div className="shrink-0">{aside}</div> : null}
    </div>
  );
}
