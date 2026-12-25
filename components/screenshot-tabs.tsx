"use client";

import { useId, useRef, useState, type KeyboardEvent } from "react";
import Image from "next/image";

export type ScreenshotTab = {
  label: string;
  src: string;
  alt: string;
  width: number;
  height: number;
  caption: string;
  url?: string;
};

export default function ScreenshotTabs({ tabs }: { tabs: ScreenshotTab[] }) {
  const [active, setActive] = useState(0);
  const baseId = useId();
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const current = tabs[active];

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let next = index;
    if (event.key === "ArrowRight") next = (index + 1) % tabs.length;
    else if (event.key === "ArrowLeft") next = (index - 1 + tabs.length) % tabs.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = tabs.length - 1;
    else return;
    event.preventDefault();
    setActive(next);
    tabRefs.current[next]?.focus();
  };

  return (
    <div className="not-prose my-8">
      <div className="scroll-x -mx-1 px-1 pb-1">
        <div
          role="tablist"
          aria-label="Product screens"
          className="inline-flex min-w-full gap-1 rounded-full border border-slate-800 bg-slate-800/40 p-1 sm:min-w-0"
        >
          {tabs.map((tab, index) => {
            const selected = index === active;
            return (
              <button
                key={tab.label}
                ref={(node) => {
                  tabRefs.current[index] = node;
                }}
                type="button"
                role="tab"
                id={`${baseId}-tab-${index}`}
                aria-selected={selected}
                aria-controls={`${baseId}-panel`}
                tabIndex={selected ? 0 : -1}
                onClick={() => setActive(index)}
                onKeyDown={(event) => onKeyDown(event, index)}
                className={`relative shrink-0 rounded-full px-3.5 py-2 text-[12.5px] font-medium transition-colors sm:px-4 sm:text-[13px] ${
                  selected ? "text-navy" : "text-slate-400 hover:text-slate-100"
                }`}
              >
                {selected ? (
                  <span
                    aria-hidden="true"
                    className="tab-pill-in absolute inset-0 rounded-full bg-teal"
                  />
                ) : null}
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div
        role="tabpanel"
        id={`${baseId}-panel`}
        aria-labelledby={`${baseId}-tab-${active}`}
        tabIndex={0}
        className="mt-4 overflow-hidden rounded-xl border border-slate-800 bg-slate-800/40 shadow-[0_30px_70px_-48px_rgba(0,0,0,0.9)] focus-visible:outline-offset-4"
      >
        <div className="flex h-8 items-center gap-3 border-b border-slate-800 bg-slate-950/60 px-3.5">
          <span aria-hidden="true" className="flex shrink-0 gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-slate-600" />
            <span className="h-2.5 w-2.5 rounded-full bg-slate-600" />
            <span className="h-2.5 w-2.5 rounded-full bg-slate-600" />
          </span>
          <span className="mx-auto truncate rounded-full bg-slate-800 px-3 font-mono text-[10px] tracking-[0.04em] text-slate-300">
            {current.url ?? "locate — preview"}
          </span>
          <span aria-hidden="true" className="w-[42px] shrink-0" />
        </div>
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-950">
          <div key={current.src} className="tab-panel-in absolute inset-0">
            <Image
              src={current.src}
              alt={current.alt}
              width={current.width}
              height={current.height}
              sizes="(min-width: 1100px) 1040px, 100vw"
              className="h-full w-full object-contain object-center"
            />
          </div>
        </div>
      </div>
      <p className="mt-3 flex gap-2 text-[13px] leading-relaxed text-slate-400" aria-live="polite">
        <span aria-hidden="true" className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-[2px] bg-teal" />
        <span>{current.caption}</span>
      </p>
    </div>
  );
}
