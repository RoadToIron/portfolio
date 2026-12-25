import type { ReactNode } from "react";

type CalloutProps = {
  title?: string;
  children: ReactNode;
};

export default function Callout({ title, children }: CalloutProps) {
  return (
    <aside className="my-8 rounded-md border border-line-strong bg-panel px-5 py-4 sm:px-6">
      {title ? <p className="heading text-[17px] text-ink">{title}</p> : null}
      <div className={`text-[16px] leading-relaxed text-body [&_a]:text-ink [&_a]:underline [&_a]:decoration-teal/60 [&_a]:underline-offset-4 hover:[&_a]:text-teal ${title ? "mt-1.5" : ""}`}>
        {children}
      </div>
    </aside>
  );
}
