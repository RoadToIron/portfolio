import { Check, Copy } from "lucide-react";

/**
 * Server-rendered copy button. The click handling, clipboard write, transient
 * state and screen-reader announcement all live in one client `CopyDelegate`
 * mounted once in the root layout, so code blocks do not ship a client island
 * each — the whole case study hydrates without per-block component state.
 *
 * The snippet text is read from the sibling `<pre>` at click time, so the code
 * is not duplicated into the button markup.
 */
export default function CopyButton({ label = "Copy code" }: { label?: string }) {
  return (
    <button
      type="button"
      data-copy=""
      data-copy-label={label}
      className="copy-button inline-flex h-7 items-center gap-1.5 rounded-md border border-white/15 bg-white/5 px-2.5 font-mono text-[11px] text-paper/70 transition-colors hover:border-white/30 hover:text-paper focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7aa7ff]"
      aria-label={label}
    >
      <Copy className="copy-icon h-3.5 w-3.5" aria-hidden="true" />
      <Check className="check-icon h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
      <span className="copy-label">Copy</span>
    </button>
  );
}
