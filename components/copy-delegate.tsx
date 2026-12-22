"use client";

import { useEffect, useRef, useState } from "react";

type CopyState = "idle" | "copied" | "failed";

const RESET_AFTER_MS = 1800;

/**
 * One delegated click listener for every `[data-copy]` button on the site.
 * Mounted once in the root layout and rendered as a single visually hidden
 * live region, so a page with ten code blocks has no per-block client code.
 */
export default function CopyDelegate() {
  const [announcement, setAnnouncement] = useState("");
  const timers = useRef(new Map<HTMLButtonElement, number>());
  const announceTimer = useRef<number | null>(null);

  useEffect(() => {
    const pending = timers.current;

    const resetLater = (button: HTMLButtonElement) => {
      const existing = pending.get(button);
      if (existing) window.clearTimeout(existing);
      const timer = window.setTimeout(() => {
        pending.delete(button);
        button.dataset.state = "idle";
        button.setAttribute("aria-label", button.dataset.copyLabel ?? "Copy code");
        const label = button.querySelector<HTMLElement>(".copy-label");
        if (label) label.textContent = "Copy";
      }, RESET_AFTER_MS);
      pending.set(button, timer);
    };

    const onClick = async (event: MouseEvent) => {
      const target = event.target instanceof Element ? event.target : null;
      const button = target?.closest<HTMLButtonElement>("button[data-copy]");
      if (!button) return;

      const figure = button.closest("figure");
      // MDX fenced code ends with a trailing newline; copy the snippet without it,
      // matching what the old per-block client button did.
      const code = (figure?.querySelector("pre")?.textContent ?? "").replace(/\r?\n$/, "");
      const label = button.dataset.copyLabel ?? button.getAttribute("aria-label") ?? "Copy code";
      button.dataset.copyLabel = label;
      const labelEl = button.querySelector<HTMLElement>(".copy-label");

      const setState = (state: CopyState, text: string, spoken: string) => {
        button.dataset.state = state;
        // Keep the accessible name in step with the visible label so it always
        // contains the text a sighted user would read.
        button.setAttribute("aria-label", text);
        if (labelEl) labelEl.textContent = text;
        // Clear then re-set so repeating the same copy is announced again.
        setAnnouncement("");
        if (announceTimer.current) window.clearTimeout(announceTimer.current);
        announceTimer.current = window.setTimeout(() => setAnnouncement(spoken), 40);
      };

      try {
        await navigator.clipboard.writeText(code);
        setState("copied", "Copied", `${label}: copied to clipboard.`);
      } catch {
        setState("failed", "Press Ctrl+C", "Copy failed. Select the code and press Ctrl+C.");
      }
      resetLater(button);
    };

    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("click", onClick);
      for (const timer of pending.values()) window.clearTimeout(timer);
      pending.clear();
      if (announceTimer.current) window.clearTimeout(announceTimer.current);
    };
  }, []);

  return (
    <span role="status" aria-live="polite" aria-atomic="true" className="sr-only" data-copy-live="">
      {announcement}
    </span>
  );
}
