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
};

export default function ScreenshotTabs({ tabs, label = "Product screens" }: { tabs: ScreenshotTab[]; label?: string }) {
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

  const tall = current.height > current.width;

  if (tabs.length === 1) {
    return (
      <figure className="my-8">
        <div className={`overflow-hidden rounded-md border border-line-strong bg-mist ${tall ? "mx-auto max-w-[360px]" : ""}`}>
          <Image
            src={current.src}
            alt={current.alt}
            width={current.width}
            height={current.height}
            sizes={tall ? "360px" : "(min-width: 900px) 860px, 100vw"}
            className="h-auto w-full"
          />
        </div>
        <figcaption className="mt-3 text-[15px] leading-relaxed text-muted">{current.caption}</figcaption>
      </figure>
    );
  }

  return (
    <div className="my-8">
      <div role="tablist" aria-label={label} className="flex flex-wrap gap-2">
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
              className={`min-h-10 rounded border-[1.5px] px-3.5 text-[14px] font-semibold transition-colors ${
                selected ? "border-teal bg-teal text-navy" : "border-line-strong text-ink hover:border-teal hover:text-teal"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div
        role="tabpanel"
        id={`${baseId}-panel`}
        aria-labelledby={`${baseId}-tab-${active}`}
        tabIndex={0}
        className="mt-4"
      >
        <div
          key={current.src}
          className={`tab-panel-in overflow-hidden rounded-md border border-line-strong bg-mist ${tall ? "mx-auto max-w-[360px]" : ""}`}
        >
          <Image
            src={current.src}
            alt={current.alt}
            width={current.width}
            height={current.height}
            sizes={tall ? "360px" : "(min-width: 900px) 860px, 100vw"}
            className="h-auto w-full"
          />
        </div>
        <p className="mt-3 text-[15px] leading-relaxed text-muted">{current.caption}</p>
      </div>
    </div>
  );
}
