import type { ReactNode } from "react";

type EngineeringCardProps = {
  id: string;
  index: string;
  title: string;
  tags?: string[];
  problem: ReactNode;
  decision: ReactNode;
  tradeoff: ReactNode;
  evidence: ReactNode;
  children?: ReactNode;
};

/**
 * Case-study card with a fixed four-row structure:
 * Problem -> Decision -> Tradeoff -> Evidence.
 */
export default function EngineeringCard({
  id,
  index,
  title,
  tags = [],
  problem,
  decision,
  tradeoff,
  evidence,
  children,
}: EngineeringCardProps) {
  const rows: Array<{ label: string; node: ReactNode; key: string }> = [
    { label: "Problem", node: problem, key: "problem" },
    { label: "Decision", node: decision, key: "decision" },
    { label: "Tradeoff", node: tradeoff, key: "tradeoff" },
  ];

  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="not-prose my-10 scroll-mt-28 overflow-hidden rounded-2xl border border-slate-800 bg-slate-800/40 shadow-[0_24px_60px_-52px_rgba(0,0,0,0.85)]"
    >
      <header className="flex flex-col gap-3 border-b border-slate-800 px-5 py-5 sm:flex-row sm:items-start sm:justify-between sm:gap-6 sm:px-7 sm:py-6">
        <div className="flex items-start gap-4">
          <span
            aria-hidden="true"
            className="mt-0.5 inline-flex h-8 shrink-0 items-center rounded-md bg-teal/15 px-2 font-mono text-[11px] tracking-[0.08em] text-teal"
          >
            {index}
          </span>
          <h3
            id={`${id}-title`}
            className="!m-0 text-balance text-[1.2rem] font-semibold leading-snug tracking-[-0.02em] !text-slate-100 sm:text-[1.35rem]"
          >
            {title}
          </h3>
        </div>
        {tags.length > 0 ? (
          <ul className="flex shrink-0 flex-wrap gap-1.5 pl-12 sm:justify-end sm:pl-0" aria-label="Technologies">
            {tags.map((tag) => (
              <li
                key={tag}
                className="rounded-full bg-teal/10 px-2.5 py-1 font-mono text-[10.5px] leading-4 text-teal"
              >
                {tag}
              </li>
            ))}
          </ul>
        ) : null}
      </header>

      <div>
        {rows.map((row) => (
          <div
            key={row.key}
            className="grid gap-1.5 border-b border-slate-800 px-5 py-4 sm:grid-cols-[104px_1fr] sm:gap-6 sm:px-7 sm:py-[1.1rem]"
          >
            <span className="pt-[3px] font-mono text-[10.5px] uppercase tracking-[0.16em] text-teal">
              {row.label}
            </span>
            <div className="prose-compact min-w-0 [&>*:first-child]:mt-0 [&>*:last-child]:mb-0">
              {row.node}
            </div>
          </div>
        ))}
        <div className="grid gap-1.5 bg-slate-950/40 px-5 py-4 sm:grid-cols-[104px_1fr] sm:gap-6 sm:px-7 sm:py-[1.1rem]">
          <span className="pt-[3px] font-mono text-[10.5px] uppercase tracking-[0.16em] text-slate-400">
            Evidence
          </span>
          <div className="prose-compact min-w-0 text-[0.93rem] [&>*:first-child]:mt-0 [&>*:last-child]:mb-0">
            {evidence}
          </div>
        </div>
      </div>

      {children ? <div className="px-5 py-6 sm:px-7 sm:py-7">{children}</div> : null}
    </section>
  );
}
