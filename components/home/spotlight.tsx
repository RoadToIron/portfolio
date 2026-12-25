"use client";

import { useEffect, useRef } from "react";

/**
 * Subtle teal cursor spotlight for the homepage, in the spirit of v5's
 * radial gradient that follows the pointer. Fine pointers only, skipped under
 * reduced motion, and painted from a rAF-throttled pointer listener so it
 * never forces layout. CSS keeps it hidden on touch devices.
 */
export default function Spotlight() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!finePointer.matches || reducedMotion.matches) return;

    let frame = 0;
    let x = -1000;
    let y = -1000;

    const paint = () => {
      frame = 0;
      el.style.background = `radial-gradient(600px at ${x}px ${y}px, rgba(100, 255, 218, 0.07), transparent 80%)`;
    };

    const onMove = (event: PointerEvent) => {
      x = event.clientX;
      y = event.clientY;
      if (!frame) frame = requestAnimationFrame(paint);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="home-spotlight pointer-events-none fixed inset-0 z-30"
    />
  );
}
