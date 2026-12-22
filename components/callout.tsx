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
    wrap: "border-line-strong/70 bg-white",
    badge: "bg-cobalt/10 text-cobalt-strong",
  },
  status: {
    icon: TriangleAlert,
    wrap: "border-amber-300/70 bg-amber-50/60",
    badge: "bg-amber-500/15 text-amber-700",
  },
  limit: {
    icon: CircleAlert,
    wrap: "border-line-strong/70 bg-[#f7f6f4]",
    badge: "bg-ink/5 text-ink/70",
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
            <p className="text-[14px] font-semibold tracking-[-0.01em] text-ink">{title}</p>
          ) : null}
          <div className={`prose-compact text-[0.94rem] ${title ? "mt-1" : ""}`}>{children}</div>
        </div>
      </div>
    </aside>
  );
}
