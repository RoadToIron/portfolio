import type { ReactNode } from "react";
import { CircleAlert, Info, TriangleAlert } from "lucide-react";

type CalloutProps = {
  title?: string;
  tone?: "note" | "status" | "limit";
  children: ReactNode;
};

const TONES = {
  note: {
    icon: Info,
    wrap: "border-slate-700/80 bg-slate-800/40",
    badge: "bg-teal/10 text-teal",
  },
  status: {
    icon: TriangleAlert,
    wrap: "border-amber-400/25 bg-amber-400/[0.07]",
    badge: "bg-amber-400/15 text-amber-300",
  },
  limit: {
    icon: CircleAlert,
    wrap: "border-slate-800 bg-slate-800/25",
    badge: "bg-slate-700/60 text-slate-300",
  },
} as const;

export default function Callout({ title, tone = "note", children }: CalloutProps) {
  const t = TONES[tone];
  const Icon = t.icon;
  return (
    <aside className={`not-prose my-7 rounded-xl border px-5 py-4 sm:px-6 sm:py-5 ${t.wrap}`}>
      <div className="flex gap-3.5">
        <span className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${t.badge}`}>
          <Icon className="h-4 w-4" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          {title ? (
            <p className="text-[14px] font-semibold tracking-[-0.01em] text-slate-100">{title}</p>
          ) : null}
          <div className={`prose-compact text-[0.94rem] ${title ? "mt-1" : ""}`}>{children}</div>
        </div>
      </div>
    </aside>
  );
}
