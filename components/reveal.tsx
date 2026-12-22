"use client";

import { useEffect, useRef, useState, type CSSProperties, type ElementType, type ReactNode } from "react";

type RevealProps = {
  children: ReactNode;
  className?: string;
  delay?: number;
  as?: ElementType;
  id?: string;
};

/**
 * Scroll reveal that degrades safely:
 * - Server HTML has no hidden styles, so content is visible without JS.
 * - One IntersectionObserver callback per element decides on mount whether the
 *   element is already on screen (leave it alone) or below it (arm it and
 *   animate when it scrolls in). No getBoundingClientRect() is called during
 *   mount, so a page with many reveals does not force a synchronous layout
 *   while hydrating.
 * - Only transform animates. Opacity stays at 1 so text never sits below its
 *   contrast ratio mid-transition.
 * - Reduced-motion users, and browsers without IntersectionObserver, never
 *   leave the idle state. If the observer never fires, armed content is still
 *   rendered and readable (shifted 16px, never hidden).
 */
export default function Reveal({ children, className, delay = 0, as: Tag = "div", id }: RevealProps) {
  const ref = useRef<HTMLElement | null>(null);
  const [state, setState] = useState<"idle" | "armed" | "in">("idle");

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (typeof IntersectionObserver === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setState("in");
            observer.disconnect();
          } else {
            setState((current) => (current === "idle" ? "armed" : current));
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.05 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <Tag
      ref={ref}
      id={id}
      className={className}
      data-reveal={state}
      style={state === "in" ? ({ "--reveal-delay": `${delay}ms` } as CSSProperties) : undefined}
    >
      {children}
    </Tag>
  );
}
