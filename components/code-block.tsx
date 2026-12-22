import { isValidElement, type ComponentPropsWithoutRef } from "react";
import CopyButton from "@/components/copy-button";

const LANGUAGE_LABELS: Record<string, string> = {
  ts: "TypeScript",
  tsx: "TSX",
  js: "JavaScript",
  jsx: "JSX",
  py: "Python",
  python: "Python",
  sql: "SQL",
  bash: "Shell",
  sh: "Shell",
  json: "JSON",
  css: "CSS",
  html: "HTML",
  mdx: "MDX",
  text: "Text",
};

export default function CodeBlock({ children, ...rest }: ComponentPropsWithoutRef<"pre">) {
  const child = isValidElement<{ className?: string }>(children) ? children : null;
  const className = child?.props?.className ?? "";
  const match = /language-([\w-]+)/.exec(className);
  const raw = match?.[1]?.toLowerCase() ?? "";
  const label = LANGUAGE_LABELS[raw] ?? (raw ? raw.toUpperCase() : "Snippet");

  return (
    <figure className="not-prose my-7 overflow-hidden rounded-xl border border-[#1f1f22] bg-[#0d0d0f] shadow-[0_24px_50px_-38px_rgba(10,10,10,0.7)]">
      <figcaption className="flex items-center justify-between gap-3 border-b border-white/10 bg-white/[0.03] px-4 py-2.5">
        <span className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-paper/65">
          {label}
        </span>
        <CopyButton label={`Copy ${label} snippet`} />
      </figcaption>
      <pre
        {...rest}
        tabIndex={0}
        className="scroll-x m-0 max-h-[520px] overflow-y-auto p-4 text-[12.5px] leading-[1.72] text-[#e4e4e7] focus-visible:outline-offset-[-3px] sm:p-5 sm:text-[13px]"
      >
        {children}
      </pre>
    </figure>
  );
}
