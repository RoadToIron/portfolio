"use client";

import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import {
  AnimatePresence,
  LazyMotion,
  m,
  useReducedMotion,
  type Transition,
} from "framer-motion";
import {
  Bell,
  Check,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Search,
  Shuffle,
  X,
} from "lucide-react";

import {
  DEFAULTS,
  LabCard,
  PALETTE,
  SmallLabel,
  StatusLine,
  effectiveEase,
  fadeTransition,
  motionTransition,
  type EasingKey,
  type LabProps,
  type Palette,
  type Settings,
} from "./shared";
import OptimisticLab from "./optimistic-lab";

/**
 * Mounts a lab only when it gets near the viewport. Eight live demos hydrating
 * at once made the page slow on phones; the placeholder keeps the title in the
 * page (and holds the space) until then.
 */
function WhenNear({ title, pal, children }: { title: string; pal: Palette; children: ReactNode }) {
  const [near, setNear] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || near) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setNear(true);
      },
      { rootMargin: "600px 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [near]);

  if (near) return <>{children}</>;
  return (
    <div ref={ref} className={`flex h-full min-h-[440px] flex-col rounded-md border p-4 sm:p-6 ${pal.card}`}>
      <h2 className="heading text-[17px]">{title}</h2>
      <p className={`mt-1.5 text-[14px] ${pal.muted}`}>The demo loads when you scroll to it.</p>
    </div>
  );
}

// framer-motion's animation features arrive after the page is interactive.
const loadFeatures = () => import("./motion-features").then((mod) => mod.default);

/* ------------------------------------------------------------------ */
/*  02 · Race-guarded search                                           */
/* ------------------------------------------------------------------ */

const SEARCH_CATALOG = [
  "Burgundy Wrap Coat",
  "Suede Driving Loafer",
  "Linen Wrap Dress",
  "Tailored Wool Blazer",
  "Pleated Satin Skirt",
  "Oversized Denim Jacket",
  "Ribbed Knit Sweater",
  "Leather Crossbody Bag",
  "Gold Hoop Earrings",
  "Strappy Block Heels",
  "Wide Leg Trousers",
  "Cotton Poplin Shirt",
  "Silk Neck Scarf",
  "Cropped Cardigan",
  "Canvas Weekender Bag",
  "Suede Ankle Boots",
];

function runSearch(query: string) {
  const q = query.trim().toLowerCase();
  if (!q) return SEARCH_CATALOG;
  return SEARCH_CATALOG.filter((item) => item.toLowerCase().includes(q));
}

function SearchLab({ pal }: LabProps) {
  const [query, setQuery] = useState("coat");
  const [guard, setGuard] = useState(true);
  const guardRef = useRef(guard);
  const [results, setResults] = useState<string[]>(() => runSearch("coat"));
  const [applied, setApplied] = useState("coat");
  const [pending, setPending] = useState(0);
  const [log, setLog] = useState<string[]>([]);
  const seq = useRef(0);
  const alive = useRef(true);
  const timers = useRef<number[]>([]);

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      timers.current.forEach((t) => window.clearTimeout(t));
    };
  }, []);

  useEffect(() => {
    guardRef.current = guard;
  }, [guard]);

  const pushLog = useCallback((line: string) => {
    if (!alive.current) return;
    setLog((prev) => [...prev.slice(-3), line]);
  }, []);

  const reset = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
    seq.current = 0;
    setQuery("coat");
    setResults(runSearch("coat"));
    setApplied("coat");
    setPending(0);
    setLog([]);
  };

  useEffect(() => {
    const q = query.trim();
    const debounce = window.setTimeout(() => {
      const id = ++seq.current;
      // Short queries are artificially slow so a stale reply is easy to trigger.
      const latency = q.length <= 3 ? 1400 : 350;
      setPending((n) => n + 1);
      pushLog(`#${id} → “${q || "all"}” · will reply in ${latency} ms`);
      const reply = window.setTimeout(() => {
        if (!alive.current) return;
        setPending((n) => Math.max(0, n - 1));
        if (guardRef.current && seq.current !== id) {
          pushLog(`#${id} ✕ ignored, #${seq.current} is newer`);
          return;
        }
        setResults(runSearch(q));
        setApplied(q || "all");
        pushLog(`#${id} ✓ applied “${q || "all"}”`);
      }, latency);
      timers.current.push(reply);
    }, 300);
    timers.current.push(debounce);
    return () => window.clearTimeout(debounce);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query]);

  return (
    <LabCard
      title="Debounced search with a stale-response guard"
      summary="Queries wait 300 ms. Queries of three characters or fewer reply slowly (1.4 s), longer ones quickly (350 ms), so an older reply can arrive late."
      pal={pal}
      onReset={reset}
      hint={
        <>
          Turn the guard off and type <strong>sh</strong>, pause, then <strong>shirt</strong> before
          the first reply lands. With the guard on, the slow reply for “sh” is ignored; with it off,
          it overwrites the newer “shirt” results.
        </>
      }
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative min-w-0 flex-1">
          <Search className={`pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 ${pal.faint}`} aria-hidden="true" />
          <label htmlFor="race-search" className="sr-only">
            Search the demo catalog
          </label>
          <input
            id="race-search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Try: sh … then shirt"
            autoComplete="off"
            spellCheck={false}
            className={`h-10 w-full rounded border pl-9 pr-3 text-[14px] transition-colors ${pal.focus} ${pal.input}`}
          />
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={guard}
          onClick={() => setGuard((v) => !v)}
          className={`inline-flex h-10 shrink-0 items-center justify-between gap-3 rounded border px-3 text-[14px] font-medium transition-colors ${pal.btn}`}
        >
          Stale-response guard
          <span
            aria-hidden="true"
            className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${guard ? pal.toggleOn : pal.rail}`}
          >
            <span
              className={`absolute h-4 w-4 rounded-full bg-white shadow transition-transform ${guard ? "translate-x-[18px]" : "translate-x-[2px]"}`}
            />
          </span>
        </button>
      </div>

      <div className={`mt-3 rounded border px-3.5 py-3 ${pal.row}`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-[13.5px] font-medium">
            {results.length} result{results.length === 1 ? "" : "s"} for “{applied}”
          </p>
          <span className={`text-[13px] ${pal.faint}`}>
            {pending > 0 ? `${pending} request${pending === 1 ? "" : "s"} in flight` : "idle"}
          </span>
        </div>
        <ul className="mt-2.5 flex flex-wrap gap-1.5" aria-label="Search results">
          {results.slice(0, 8).map((item) => (
            <li key={item} className={`rounded-md border px-2 py-1 text-[13px] ${pal.chip}`}>
              {item}
            </li>
          ))}
          {results.length > 8 ? (
            <li className={`rounded-md px-1 py-1 text-[13px] ${pal.faint}`}>+{results.length - 8} more</li>
          ) : null}
          {results.length === 0 ? (
            <li className={`py-1 text-[13.5px] ${pal.muted}`}>Nothing matched. Try “coat” or “bag”.</li>
          ) : null}
        </ul>
      </div>

      <ol className={`mt-3 space-y-1 font-mono text-[13px] leading-relaxed ${pal.muted}`} aria-label="Request log">
        {log.length === 0 ? <li className={pal.faint}>Request log will appear here…</li> : null}
        {log.map((line, index) => (
          <li key={`${index}-${line}`} className={line.includes("ignored") ? pal.warn : undefined}>
            {line}
          </li>
        ))}
      </ol>
    </LabCard>
  );
}

/* ------------------------------------------------------------------ */
/*  03 · Stagger + reorder list                                        */
/* ------------------------------------------------------------------ */

const STAGGER_ITEMS = [
  "New arrivals",
  "Footwear",
  "Clothing",
  "Accessories",
  "Bags",
  "Last chance",
];

function StaggerLab({ settings, reduce, pal }: LabProps) {
  const [items, setItems] = useState(STAGGER_ITEMS);
  const [run, setRun] = useState(0);
  const step = reduce ? 0 : 0.055;

  const replay = () => {
    setItems(STAGGER_ITEMS);
    setRun((n) => n + 1);
  };

  const shuffle = () => {
    setItems((prev) => {
      const next = [...prev];
      for (let i = next.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [next[i], next[j]] = [next[j], next[i]];
      }
      return next;
    });
  };

  return (
    <LabCard
      title="Staggered entrance and shared-layout reorder"
      summary="Items enter one after another using the global distance and duration. Shuffle animates positions with layout, not CSS transitions."
      pal={pal}
      onReset={() => {
        setItems(STAGGER_ITEMS);
        setRun(0);
      }}
      hint={
        <>
          Press <strong>Replay entrance</strong> to remount the list, or <strong>Shuffle</strong> to
          reorder it. Each item&apos;s delay is index × 55 ms; with reduced motion on, everything
          appears at once.
        </>
      }
    >
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={replay} className={`inline-flex h-9 items-center gap-2 rounded px-3.5 text-[14px] font-medium transition-colors ${pal.btnPrimary}`}>
          <Play className="h-3.5 w-3.5" fill="currentColor" aria-hidden="true" />
          Replay entrance
        </button>
        <button type="button" onClick={shuffle} className={`inline-flex h-9 items-center gap-2 rounded border px-3.5 text-[14px] font-medium transition-colors ${pal.btn}`}>
          <Shuffle className="h-3.5 w-3.5" aria-hidden="true" />
          Shuffle
        </button>
      </div>

      <m.ul layout className="mt-4 grid gap-2 sm:grid-cols-2" aria-label="Demo category list">
        {items.map((label, index) => (
          <m.li
            key={`${run}-${label}`}
            layout
            initial={reduce ? false : { opacity: 0, y: settings.distance }}
            animate={{ opacity: 1, y: 0 }}
            transition={motionTransition(settings, reduce, index * step)}
            className={`flex items-center justify-between gap-3 rounded border px-3.5 py-2.5 text-[13.5px] ${pal.row}`}
          >
            <span className="font-medium">{label}</span>
            <span className={`text-[13px] tabular-nums ${pal.faint}`}>
              {index + 1}
            </span>
          </m.li>
        ))}
      </m.ul>
    </LabCard>
  );
}

/* ------------------------------------------------------------------ */
/*  04 · Focus-trapped drawer                                          */
/* ------------------------------------------------------------------ */

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

function DrawerLab({ settings, reduce, pal }: LabProps) {
  const [open, setOpen] = useState(false);
  const [log, setLog] = useState("Drawer is closed. Focus is on the trigger.");
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const openDrawer = () => {
    setLog("Opened: focus moved to Close. Tab and Shift+Tab stay inside the drawer.");
    setOpen(true);
  };

  const close = useCallback(() => {
    setOpen(false);
    setLog("Closed: focus returned to the trigger button.");
    triggerRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!open) return;
    const panel = panelRef.current;
    const target = panel?.querySelector<HTMLElement>("[data-autofocus]");
    target?.focus();

    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        close();
        return;
      }
      if (event.key !== "Tab") return;
      const root = panelRef.current;
      if (!root) return;
      const nodes = Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
        (el) => el.offsetParent !== null
      );
      if (nodes.length === 0) {
        event.preventDefault();
        return;
      }
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      const active = document.activeElement as HTMLElement | null;
      if (event.shiftKey) {
        if (active === first || !root.contains(active)) {
          event.preventDefault();
          last.focus();
        }
      } else if (active === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, close]);

  return (
    <LabCard
      title="Drawer with a focus trap, Escape and focus return"
      summary="A mini cart drawer that behaves like a modal: Tab cycles inside it, Escape closes it, and focus goes back to the button that opened it."
      pal={pal}
      hint={
        <>
          Open the drawer, then press <strong>Tab</strong> past the last button and{" "}
          <strong>Shift+Tab</strong> before the first. Press <strong>Escape</strong> to close and
          watch where focus lands.
        </>
      }
    >
      <div className="flex min-h-[230px] flex-col items-start justify-between gap-4">
        <div>
          <p className="text-[14px] font-medium">Storefront header</p>
          <p className={`mt-1 max-w-[38ch] text-[13.5px] leading-relaxed ${pal.muted}`}>
            The trigger stays in the page underneath. While the drawer is open, the page behind it is
            dimmed and unreachable by keyboard.
          </p>
        </div>
        <button
          ref={triggerRef}
          type="button"
          onClick={openDrawer}
          aria-haspopup="dialog"
          aria-expanded={open}
          className={`inline-flex h-10 items-center gap-2 rounded px-4 text-[13.5px] font-medium transition-colors ${pal.btnPrimary}`}
        >
          Open bag drawer
        </button>
      </div>

      <AnimatePresence>
        {open ? (
          <m.div
            key="drawer-layer"
            className="absolute inset-0 z-20"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={fadeTransition(settings, reduce)}
          >
            <div
              aria-hidden="true"
              className={`absolute inset-0 rounded-md ${pal.overlay}`}
              onClick={close}
            />
            <m.div
              ref={panelRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby="lab-drawer-title"
              initial={reduce ? { opacity: 0, x: 0 } : { x: "100%" }}
              animate={reduce ? { opacity: 1, x: 0 } : { x: 0 }}
              exit={reduce ? { opacity: 0, x: 0 } : { x: "100%" }}
              transition={motionTransition(settings, reduce)}
              className={`absolute inset-y-0 right-0 flex w-[86%] max-w-[300px] flex-col rounded-md border-l shadow-2xl ${pal.drawer}`}
            >
              <div className={`flex items-center justify-between border-b px-4 py-3 ${pal.header}`}>
                <h3 id="lab-drawer-title" className="text-[14px] font-semibold tracking-[-0.01em]">
                  Your bag · 3 items
                </h3>
                <button
                  type="button"
                  data-autofocus
                  onClick={close}
                  aria-label="Close bag drawer"
                  className={`flex h-9 w-8 items-center justify-center rounded border transition-colors ${pal.btn}`}
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
              <ul className={`flex-1 space-y-2 overflow-y-auto p-4 text-[13px] ${pal.muted}`}>
                {[
                  ["Burgundy Wrap Coat", "3,650 EGP"],
                  ["Suede Driving Loafer", "2,390 EGP"],
                  ["Gold Hoop Earrings", "1,390 EGP"],
                ].map(([name, price]) => (
                  <li key={name} className={`flex items-center justify-between gap-3 rounded border px-3 py-2.5 ${pal.row}`}>
                    <span>{name}</span>
                    <span className="tabular-nums">{price}</span>
                  </li>
                ))}
              </ul>
              <div className={`space-y-2 border-t p-4 ${pal.header}`}>
                <button type="button" onClick={close} className={`flex h-9 w-full items-center justify-center rounded text-[14px] font-medium transition-colors ${pal.btnPrimary}`}>
                  Continue to checkout
                </button>
                <button type="button" onClick={close} className={`flex h-9 w-full items-center justify-center rounded border text-[14px] font-medium transition-colors ${pal.btn}`}>
                  Keep shopping
                </button>
              </div>
            </m.div>
          </m.div>
        ) : null}
      </AnimatePresence>

      <div className="mt-4">
        <StatusLine pal={pal} tone={open ? "info" : "neutral"}>
          {log}
        </StatusLine>
      </div>
    </LabCard>
  );
}

/* ------------------------------------------------------------------ */
/*  05 · Shared-layout tabs                                            */
/* ------------------------------------------------------------------ */

const TAB_DATA = [
  {
    id: "overview",
    label: "Overview",
    body: "A demo product panel used only to show the shared indicator moving between tabs. The highlight is one element that changes parent with layoutId.",
    points: ["One layoutId shared by all tabs", "Arrow keys move selection and focus", "Panels fade and shift by the global distance"],
  },
  {
    id: "details",
    label: "Details",
    body: "Each panel is keyed so AnimatePresence can swap content while the indicator animates independently. The tablist follows the ARIA tabs pattern.",
    points: ["roving tabIndex: only the active tab is in the tab order", "Home and End jump to first and last", "aria-controls and aria-labelledby are wired both ways"],
  },
  {
    id: "reviews",
    label: "Notes",
    body: "Reduced motion zeroes the duration of both the pill and the panel, so state still changes clearly without travel. It is the same switch every lab on this page uses.",
    points: ["Indicator travel respects reduced motion", "Content stays readable at any duration", "Try 1000 ms with a large distance to see the curve"],
  },
];

function TabsLab({ settings, reduce, pal }: LabProps) {
  const [active, setActive] = useState(0);
  const baseId = useId();
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const current = TAB_DATA[active];

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let next = index;
    if (event.key === "ArrowRight") next = (index + 1) % TAB_DATA.length;
    else if (event.key === "ArrowLeft") next = (index - 1 + TAB_DATA.length) % TAB_DATA.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = TAB_DATA.length - 1;
    else return;
    event.preventDefault();
    setActive(next);
    tabRefs.current[next]?.focus();
  };

  return (
    <LabCard
      title="Tabs with a shared-layout indicator"
      summary="One highlight travels between tabs with layoutId. The panel fades and shifts by the global distance."
      pal={pal}
      onReset={() => setActive(0)}
      hint={
        <>
          Focus a tab and use <strong>←</strong>, <strong>→</strong>, <strong>Home</strong> or{" "}
          <strong>End</strong>. The indicator uses a layout animation, so changing the easing curve
          changes its timing immediately.
        </>
      }
    >
      <div role="tablist" aria-label="Demo product sections" className={`inline-flex max-w-full gap-1 overflow-x-auto rounded border p-1 ${pal.chip}`}>
        {TAB_DATA.map((tab, index) => {
          const selected = index === active;
          return (
            <button
              key={tab.id}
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
              className={`relative shrink-0 rounded px-3.5 py-2 text-[14px] font-medium transition-colors ${
                selected ? "text-transparent" : pal.muted
              }`}
            >
              {selected ? (
                <m.span
                  layoutId={`${baseId}-pill`}
                  className={`absolute inset-0 rounded ${pal.activeTab}`}
                  transition={motionTransition(settings, reduce)}
                />
              ) : null}
              <span className={`relative z-10 ${selected ? pal.activeTabText : ""}`}>
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>

      <div
        role="tabpanel"
        id={`${baseId}-panel`}
        aria-labelledby={`${baseId}-tab-${active}`}
        tabIndex={0}
        className={`mt-4 min-h-[168px] rounded border p-4 focus-visible:outline-offset-2 ${pal.row}`}
      >
        <AnimatePresence mode="wait" initial={false}>
          <m.div
            key={current.id}
            initial={reduce ? { opacity: 0 } : { opacity: 0, x: settings.distance }}
            animate={{ opacity: 1, x: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, x: -settings.distance }}
            transition={motionTransition(settings, reduce)}
          >
            <h3 className="text-[14px] font-semibold tracking-[-0.01em]">{current.label}</h3>
            <p className={`mt-2 text-[13px] leading-relaxed ${pal.muted}`}>{current.body}</p>
            <ul className="mt-3 space-y-1.5">
              {current.points.map((point) => (
                <li key={point} className="flex items-start gap-2 text-[13.5px] leading-snug">
                  <Check className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${pal.check}`} aria-hidden="true" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </m.div>
        </AnimatePresence>
      </div>
    </LabCard>
  );
}

/* ------------------------------------------------------------------ */
/*  06 · Spring vs tween                                               */
/* ------------------------------------------------------------------ */

function SpringTweenLab({ settings, reduce, pal }: LabProps) {
  const [launched, setLaunched] = useState(false);
  const [laneWidth, setLaneWidth] = useState(0);
  const laneRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = laneRef.current;
    if (!el) return;
    const update = () => setLaneWidth(el.clientWidth);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const travel = Math.max(0, laneWidth - 36);
  const spring: Transition = reduce
    ? { duration: 0 }
    : { type: "spring", stiffness: 170, damping: 16, mass: 0.9 };
  const tween: Transition = {
    duration: reduce ? 0 : settings.duration / 1000,
    ease: effectiveEase(settings.easing),
  };

  return (
    <LabCard
      title="Spring vs tween, side by side"
      summary="The same distance, two transition models. The spring uses stiffness 170 and damping 16. The tween uses the duration and curve from the bar."
      pal={pal}
      onReset={() => setLaunched(false)}
      hint={
        <>
          Press <strong>Release both</strong> and watch where each dot settles. Spring overshoots
          and settles by physics; the tween arrives exactly on the global duration. Switch the
          easing to “Spring” to see the spring lane keep its own parameters.
        </>
      }
    >
      <div className="space-y-4">
        {[
          {
            name: "Spring",
            meta: "stiffness 170 · damping 16 · mass 0.9",
            transition: spring,
            dot: pal.dotA,
          },
          {
            name: "Tween",
            meta:
              settings.easing === "spring"
                ? `curve: standard (0.4, 0, 0.2, 1) · ${settings.duration} ms`
                : `curve: ${settings.easing} · ${settings.duration} ms`,
            transition: tween,
            dot: pal.dotB,
          },
        ].map((lane) => (
          <div key={lane.name}>
            <div className="mb-1.5 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
              <p className="text-[14px] font-medium">{lane.name}</p>
              <p className={`font-mono text-[13px] ${pal.faint}`}>{lane.meta}</p>
            </div>
            <div ref={lane.name === "Spring" ? laneRef : undefined} className={`relative h-12 overflow-hidden rounded ${pal.rail}`}>
              <m.span
                aria-hidden="true"
                className={`absolute left-[6px] top-1/2 h-6 w-6 -translate-y-1/2 rounded-full shadow ${lane.dot}`}
                initial={false}
                animate={{ x: launched ? travel : 0 }}
                transition={lane.transition}
              />
            </div>
          </div>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setLaunched((v) => !v)}
          className={`inline-flex h-9 items-center gap-2 rounded px-3.5 text-[14px] font-medium transition-colors ${pal.btnPrimary}`}
        >
          <Play className="h-3.5 w-3.5" fill="currentColor" aria-hidden="true" />
          {launched ? "Send back" : "Release both"}
        </button>
        <button
          type="button"
          onClick={() => setLaunched(false)}
          className={`inline-flex h-9 items-center rounded border px-3.5 text-[14px] font-medium transition-colors ${pal.btn}`}
        >
          Return to start
        </button>
        <span className={`inline-flex items-center text-[13px] ${pal.faint}`}>
          travel {Math.round(travel)} px
        </span>
      </div>
    </LabCard>
  );
}

/* ------------------------------------------------------------------ */
/*  07 · Reduced motion                                                */
/* ------------------------------------------------------------------ */

function ReducedMotionLab({
  settings,
  reduce,
  pal,
  systemReduce,
  onToggleReduced,
}: LabProps & { systemReduce: boolean; onToggleReduced: () => void }) {
  const [run, setRun] = useState(0);

  return (
    <LabCard
      title="Reduced motion"
      summary="One switch for the whole page. When it is on, or your system asks for reduced motion, every lab drops transforms and runs at 0 ms."
      pal={pal}
      onReset={() => setRun(0)}
      hint={
        <>
          Toggle the switch and press <strong>Run entrance</strong>. Watch the status line: it
          reports the transition actually used, not the one requested.
        </>
      }
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          role="switch"
          aria-checked={reduce}
          onClick={onToggleReduced}
          disabled={systemReduce}
          className={`inline-flex h-10 items-center gap-3 rounded border px-3.5 text-[14px] font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-70 ${pal.btn}`}
        >
          <span
            aria-hidden="true"
            className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${reduce ? pal.toggleOn : pal.rail}`}
          >
            <span
              className={`absolute h-4 w-4 rounded-full bg-white shadow transition-transform ${reduce ? "translate-x-[18px]" : "translate-x-[2px]"}`}
            />
          </span>
          Reduced motion {reduce ? "on" : "off"}
        </button>
        <button
          type="button"
          onClick={() => setRun((n) => n + 1)}
          className={`inline-flex h-10 items-center gap-2 rounded px-4 text-[14px] font-medium transition-colors ${pal.btnPrimary}`}
        >
          <Play className="h-3.5 w-3.5" fill="currentColor" aria-hidden="true" />
          Run entrance
        </button>
      </div>

      <div className={`mt-4 flex h-24 items-center overflow-hidden rounded border px-5 ${pal.row}`}>
        <m.div
          key={run}
          initial={run === 0 ? false : reduce ? { opacity: 0 } : { opacity: 0, x: -Math.max(settings.distance * 4, 32) }}
          animate={{ opacity: 1, x: 0 }}
          transition={
            reduce
              ? { duration: 0 }
              : { duration: settings.duration / 1000, ease: effectiveEase(settings.easing) }
          }
          className="flex items-center gap-3"
        >
          <span aria-hidden="true" className={`flex h-10 w-10 items-center justify-center rounded heading text-[15px] ${pal.badge}`}>
            M
          </span>
          <div>
            <p className="text-[13.5px] font-medium">A panel that would slide in</p>
            <p className={`text-[13px] ${pal.muted}`}>Fades only when motion is reduced</p>
          </div>
        </m.div>
      </div>

      <div className="mt-3">
        <StatusLine pal={pal} tone={reduce ? "info" : "neutral"}>
          {systemReduce
            ? "Your system asks for reduced motion, so movement is off on this page."
            : reduce
              ? "Effective transition: opacity only, 0 ms. Transforms skipped."
              : settings.easing === "spring"
                ? "Effective transition: spring (stiffness 240, damping 24), full transform."
                : `Effective transition: ${settings.duration} ms, curve “${settings.easing}”, full transform.`}
        </StatusLine>
      </div>
    </LabCard>
  );
}

/* ------------------------------------------------------------------ */
/*  08 · Pausable toast queue                                          */
/* ------------------------------------------------------------------ */

const TOAST_MESSAGES = [
  "Added “Burgundy Wrap Coat” to your bag.",
  "Wishlist updated. Saved for later.",
  "Address saved as default.",
  "Order LOC-16 marked as shipped.",
  "Price drop on an item in your wishlist.",
  "Review posted. Thanks for the note.",
];

const TOAST_TTL = 3600;

type ToastItem = { id: number; text: string };

function Toast({
  toast,
  paused,
  settings,
  reduce,
  pal,
  onDismiss,
}: {
  toast: ToastItem;
  paused: boolean;
  settings: Settings;
  reduce: boolean;
  pal: Palette;
  onDismiss: (id: number) => void;
}) {
  const remaining = useRef(TOAST_TTL);
  const startedAt = useRef(0);

  useEffect(() => {
    if (paused) return;
    startedAt.current = Date.now();
    const timer = window.setTimeout(() => onDismiss(toast.id), remaining.current);
    return () => {
      window.clearTimeout(timer);
      remaining.current = Math.max(0, remaining.current - (Date.now() - startedAt.current));
    };
  }, [paused, onDismiss, toast.id]);

  return (
    <m.li
      layout
      initial={reduce ? { opacity: 0 } : { opacity: 0, y: settings.distance, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={reduce ? { opacity: 0 } : { opacity: 0, x: settings.distance * 2 }}
      transition={motionTransition(settings, reduce)}
      className={`flex items-center gap-3 rounded border px-3 py-2.5 text-[13px] shadow-sm ${pal.toast}`}
    >
      <Bell className={`h-4 w-4 shrink-0 ${pal.check}`} aria-hidden="true" />
      <span className="min-w-0 flex-1 leading-snug">{toast.text}</span>
      <button
        type="button"
        onClick={() => onDismiss(toast.id)}
        aria-label={`Dismiss notification: ${toast.text}`}
        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md border transition-colors ${pal.btn}`}
      >
        <X className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </m.li>
  );
}

function ToastLab({ settings, reduce, pal }: LabProps) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [paused, setPaused] = useState(false);
  const nextId = useRef(0);

  const addToast = () => {
    const id = ++nextId.current;
    const text = TOAST_MESSAGES[(id - 1) % TOAST_MESSAGES.length];
    setToasts((prev) => [...prev.slice(-2), { id, text }]);
  };

  const dismiss = useCallback((id: number) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  const visible = Math.min(toasts.length, 3);

  return (
    <LabCard
      title="Pausable toast queue"
      summary="Toasts enter, stack with layout animation and auto-dismiss after 3.6 s. Pausing freezes every countdown mid-flight; resuming continues from the remaining time."
      pal={pal}
      onReset={() => {
        setToasts([]);
        setPaused(false);
      }}
      hint={
        <>
          Send three or four toasts, press <strong>Pause</strong>, and wait a few seconds. Nothing
          dismisses while paused. Press <strong>Resume</strong> and each toast finishes only the time
          it had left. Remove one manually with its close button or by pressing Enter on it.
        </>
      }
    >
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={addToast}
          className={`inline-flex h-9 items-center gap-2 rounded px-3.5 text-[14px] font-medium transition-colors ${pal.btnPrimary}`}
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Send a toast
        </button>
        <button
          type="button"
          onClick={() => setPaused((v) => !v)}
          aria-pressed={paused}
          disabled={toasts.length === 0}
          className={`inline-flex h-9 items-center gap-2 rounded border px-3.5 text-[14px] font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${pal.btn}`}
        >
          {paused ? <Play className="h-3.5 w-3.5" aria-hidden="true" /> : <Pause className="h-3.5 w-3.5" aria-hidden="true" />}
          {paused ? "Resume" : "Pause"}
        </button>
        <button
          type="button"
          onClick={() => setToasts([])}
          disabled={toasts.length === 0}
          className={`inline-flex h-9 items-center rounded border px-3.5 text-[14px] font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${pal.btn}`}
        >
          Clear all
        </button>
        <span className={`ml-auto inline-flex items-center gap-2 text-[13px] ${pal.faint}`}>
          {paused ? "Paused" : "Running"} · {visible} visible
          {toasts.length > 3 ? ` · ${toasts.length - 3} queued` : ""}
        </span>
      </div>

      <div className={`mt-4 min-h-[200px] rounded border p-3 sm:p-4 ${pal.row}`}>
        <ul className="space-y-2" aria-live="polite" aria-label="Notifications">
          <AnimatePresence initial={false} mode="popLayout">
            {toasts.slice(-3).map((toast) => (
              <Toast
                key={toast.id}
                toast={toast}
                paused={paused}
                settings={settings}
                reduce={reduce}
                pal={pal}
                onDismiss={dismiss}
              />
            ))}
          </AnimatePresence>
        </ul>
        {toasts.length === 0 ? (
          <p className={`flex h-[160px] items-center justify-center text-center text-[13.5px] ${pal.faint}`}>
            No notifications yet. Press “Send a toast”.
          </p>
        ) : null}
      </div>
    </LabCard>
  );
}

/* ------------------------------------------------------------------ */
/*  Controls + root                                                    */
/* ------------------------------------------------------------------ */

export default function MotionLab() {
  const [settings, setSettings] = useState<Settings>(DEFAULTS);
  const [systemReduce, setSystemReduce] = useState(false);
  const prefersReduced = useReducedMotion();
  const pal = PALETTE[settings.theme];

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setSystemReduce(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const reduce = settings.reduced || systemReduce || Boolean(prefersReduced);

  const update = <K extends keyof Settings>(key: K, value: Settings[K]) =>
    setSettings((prev) => ({ ...prev, [key]: value }));

  const labProps: LabProps = { settings, reduce, pal };
  const dirty =
    settings.duration !== DEFAULTS.duration ||
    settings.distance !== DEFAULTS.distance ||
    settings.easing !== DEFAULTS.easing ||
    settings.reduced !== DEFAULTS.reduced ||
    settings.theme !== DEFAULTS.theme;

  return (
    <LazyMotion features={loadFeatures} strict>
      <div className={`transition-colors ${pal.page}`}>
        {/* Global controls */}
        <section
          aria-label="Global motion controls"
          className={`no-print sticky top-0 z-30 border-b ${pal.bar}`}
        >
          <div className="mx-auto flex max-w-site flex-wrap items-center gap-x-5 gap-y-3 px-4 py-3 sm:px-8">
            <div className="flex items-center gap-2.5">
              <SmallLabel pal={pal}>Duration</SmallLabel>
              <input
                type="range"
                min={120}
                max={1000}
                step={20}
                value={settings.duration}
                onChange={(event) => update("duration", Number(event.target.value))}
                aria-label="Animation duration in milliseconds"
                aria-valuetext={`${settings.duration} milliseconds`}
                className={`h-1.5 w-24 cursor-pointer sm:w-28 ${pal.accent}`}
              />
              <output className={`w-16 text-[13px] tabular-nums ${pal.muted}`}>{settings.duration} ms</output>
            </div>

            <div className="flex items-center gap-2.5">
              <SmallLabel pal={pal}>Distance</SmallLabel>
              <input
                type="range"
                min={0}
                max={32}
                step={2}
                value={settings.distance}
                onChange={(event) => update("distance", Number(event.target.value))}
                aria-label="Motion distance in pixels"
                aria-valuetext={`${settings.distance} pixels`}
                className={`h-1.5 w-20 cursor-pointer sm:w-24 ${pal.accent}`}
              />
              <output className={`w-12 text-[13px] tabular-nums ${pal.muted}`}>{settings.distance}px</output>
            </div>

            <label className="flex items-center gap-2.5">
              <SmallLabel pal={pal}>Easing</SmallLabel>
              <select
                value={settings.easing}
                onChange={(event) => update("easing", event.target.value as EasingKey)}
                aria-label="Easing curve for tween animations"
                className={`h-8 rounded border px-2 text-[13px] transition-colors ${pal.focus} ${pal.input}`}
              >
                <option value="expo">Out expo</option>
                <option value="standard">Standard</option>
                <option value="spring">Spring</option>
              </select>
            </label>

            <button
              type="button"
              role="switch"
              aria-checked={reduce}
              onClick={() => update("reduced", !reduce)}
              disabled={systemReduce || Boolean(prefersReduced)}
              className={`inline-flex h-9 items-center gap-2 rounded border px-2.5 text-[14px] font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-70 ${pal.btn}`}
              title={systemReduce ? "Your system requests reduced motion" : undefined}
            >
              <span
                aria-hidden="true"
                className={`relative inline-flex h-4 w-7 shrink-0 items-center rounded-full transition-colors ${reduce ? pal.toggleOn : pal.rail}`}
              >
                <span className={`absolute h-3 w-3 rounded-full bg-white shadow transition-transform ${reduce ? "translate-x-[15px]" : "translate-x-[2px]"}`} />
              </span>
              Reduced motion{systemReduce || prefersReduced ? " (system)" : ""}
            </button>

            <div className="flex items-center gap-2">
              <div role="group" aria-label="Lab theme" className={`inline-flex rounded border p-0.5 ${pal.chip}`}>
                {(["light", "dark"] as const).map((theme) => (
                  <button
                    key={theme}
                    type="button"
                    aria-pressed={settings.theme === theme}
                    onClick={() => update("theme", theme)}
                    className={`rounded-md px-2.5 py-1 text-[14px] font-medium capitalize transition-colors ${
                      settings.theme === theme ? `${pal.activeTab} ${pal.activeTabText}` : pal.muted
                    }`}
                  >
                    {theme}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setSettings(DEFAULTS)}
                disabled={!dirty}
                className={`inline-flex h-9 items-center gap-1.5 rounded border px-2.5 text-[14px] font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-45 ${pal.btn}`}
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Defaults
              </button>
            </div>
          </div>
          {reduce ? (
            <p className={`mx-auto max-w-site px-4 pb-2.5 text-[13px] sm:px-8 ${pal.muted}`}>
              {systemReduce || prefersReduced
                ? "Your system asks for reduced motion. Transforms are off and durations are 0 ms on this page."
                : "Reduced motion simulated: transforms are disabled and durations are 0 ms on this page."}
            </p>
          ) : null}
        </section>

        {/* Labs grid */}
        <div className="mx-auto max-w-site px-4 py-10 sm:px-8 sm:py-14">
          {/* Uneven spans so the page doesn't read as a wall of matching tiles. */}
          <div className="grid gap-5 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <OptimisticLab pal={pal} />
            </div>
            <div className="lg:col-span-5">
              <SearchLab {...labProps} />
            </div>
            <div className="lg:col-span-5">
              <WhenNear title="Staggered entrance and shared-layout reorder" pal={pal}>
                <StaggerLab {...labProps} />
              </WhenNear>
            </div>
            <div className="lg:col-span-7">
              <WhenNear title="Drawer with a focus trap, Escape and focus return" pal={pal}>
                <DrawerLab {...labProps} />
              </WhenNear>
            </div>
            <div className="lg:col-span-7">
              <WhenNear title="Tabs with a shared-layout indicator" pal={pal}>
                <TabsLab {...labProps} />
              </WhenNear>
            </div>
            <div className="lg:col-span-5">
              <WhenNear title="Spring vs tween, side by side" pal={pal}>
                <SpringTweenLab {...labProps} />
              </WhenNear>
            </div>
            <div className="lg:col-span-5">
              <WhenNear title="Reduced motion" pal={pal}>
                <ReducedMotionLab
                  {...labProps}
                  systemReduce={systemReduce || Boolean(prefersReduced)}
                  onToggleReduced={() => update("reduced", !settings.reduced)}
                />
              </WhenNear>
            </div>
            <div className="lg:col-span-7">
              <WhenNear title="Pausable toast queue" pal={pal}>
                <ToastLab {...labProps} />
              </WhenNear>
            </div>
          </div>

          <p className={`mt-10 max-w-[72ch] text-[14px] leading-relaxed ${pal.muted}`}>
            Nothing here is a recording. Every lab runs on the same small transition helper, and the
            source is in{" "}
            <code className={`rounded px-1.5 py-0.5 font-mono text-[13px] ${pal.code}`}>
              components/lab/motion-lab.tsx
            </code>
            . The{" "}
            <a href="/work/motion-lab" className={pal.link}>
              Motion Lab write-up
            </a>{" "}
            explains why each one exists.
          </p>
        </div>
      </div>
    </LazyMotion>
  );
}
