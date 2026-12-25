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
  motion,
  useReducedMotion,
  type Transition,
} from "framer-motion";
import {
  Bell,
  Check,
  CircleAlert,
  Keyboard,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Search,
  Shuffle,
  X,
} from "lucide-react";

/* ------------------------------------------------------------------ */
/*  Settings & shared helpers                                          */
/* ------------------------------------------------------------------ */

type EasingKey = "expo" | "standard" | "spring";
type Theme = "light" | "dark";

type Settings = {
  duration: number;
  distance: number;
  easing: EasingKey;
  reduced: boolean;
  theme: Theme;
};

const DEFAULTS: Settings = {
  duration: 320,
  distance: 12,
  easing: "expo",
  reduced: false,
  theme: "dark",
};

const CUBIC = {
  expo: [0.22, 1, 0.36, 1],
  standard: [0.4, 0, 0.2, 1],
} as const;

type Cubic = readonly [number, number, number, number];

function effectiveEase(easing: EasingKey): Cubic {
  return easing === "spring" ? CUBIC.standard : CUBIC[easing];
}

/** Transition for transform / layout motion, honouring reduced motion. */
function motionTransition(settings: Settings, reduce: boolean, delay = 0): Transition {
  if (reduce) return { duration: 0, delay: 0 };
  if (settings.easing === "spring") {
    return { type: "spring", stiffness: 240, damping: 24, delay };
  }
  return { duration: settings.duration / 1000, ease: effectiveEase(settings.easing), delay };
}

/** Transition for opacity-only motion. */
function fadeTransition(settings: Settings, reduce: boolean): Transition {
  return { duration: reduce ? 0 : Math.min(settings.duration, 360) / 1000, ease: CUBIC.standard };
}

const PALETTE = {
  light: {
    card: "border-line-strong/70 bg-white text-ink",
    header: "border-line",
    stage: "border-line bg-[#f6f5f3]",
    muted: "text-muted",
    faint: "text-muted",
    btn: "border-line-strong bg-white text-ink hover:border-ink",
    btnPrimary: "bg-ink text-paper hover:bg-cobalt",
    input: "border-line-strong bg-white text-ink placeholder:text-muted",
    chip: "border-line bg-white text-muted",
    ok: "border-emerald-200 bg-emerald-50 text-emerald-800",
    bad: "border-red-200 bg-red-50 text-red-700",
    info: "border-cobalt/25 bg-cobalt/10 text-cobalt-strong",
    neutral: "border-line-strong bg-white text-muted",
    row: "border-line bg-white",
    rail: "bg-line-strong/60",
    knob: "bg-ink",
    dotA: "bg-cobalt",
    dotB: "bg-ink",
    overlay: "bg-ink/35",
    drawer: "bg-white text-ink border-line-strong",
    code: "bg-[#efeeec] text-ink",
    activeTab: "bg-ink text-paper",
    toast: "border-line-strong bg-white text-ink",
    badge: "bg-cobalt text-white",
    focus: "focus-visible:border-cobalt",
    toggleOn: "bg-cobalt",
    accent: "accent-cobalt",
    warn: "text-amber-600",
    check: "text-cobalt",
    link: "underline decoration-cobalt underline-offset-4 transition-colors hover:text-cobalt",
  },
  dark: {
    card: "border-slate-800 bg-slate-800/40 text-slate-200",
    header: "border-slate-800",
    stage: "border-slate-800 bg-slate-950/40",
    muted: "text-slate-400",
    faint: "text-slate-400",
    btn: "border-slate-700 bg-slate-800/50 text-slate-200 hover:border-teal/60 hover:text-teal",
    btnPrimary: "bg-teal text-navy hover:bg-[#8dffe9]",
    input: "border-slate-700 bg-slate-950/40 text-slate-100 placeholder:text-slate-400",
    chip: "border-slate-700 bg-slate-800/50 text-slate-300",
    ok: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
    bad: "border-red-500/30 bg-red-500/10 text-red-300",
    info: "border-teal/30 bg-teal/10 text-teal",
    neutral: "border-slate-700 bg-slate-800/50 text-slate-300",
    row: "border-slate-800 bg-slate-950/40",
    rail: "bg-slate-700",
    knob: "bg-slate-200",
    dotA: "bg-teal",
    dotB: "bg-slate-300",
    overlay: "bg-slate-950/75",
    drawer: "border-slate-700 bg-slate-900 text-slate-100",
    code: "bg-slate-800 text-slate-200",
    activeTab: "bg-teal text-navy",
    toast: "border-slate-700 bg-[#172033] text-slate-100",
    badge: "bg-teal text-navy",
    focus: "focus-visible:border-teal",
    toggleOn: "bg-teal",
    accent: "accent-teal",
    warn: "text-amber-300",
    check: "text-teal",
    link: "underline decoration-teal/60 underline-offset-4 transition-colors hover:text-teal",
  },
} as const;

type Palette = (typeof PALETTE)[Theme];

type LabProps = {
  settings: Settings;
  reduce: boolean;
  pal: Palette;
};

/* ------------------------------------------------------------------ */
/*  Shell                                                              */
/* ------------------------------------------------------------------ */

function LabCard({
  index,
  title,
  summary,
  hint,
  pal,
  children,
  onReset,
}: {
  index: string;
  title: string;
  summary: string;
  hint: ReactNode;
  pal: Palette;
  children: ReactNode;
  onReset?: () => void;
}) {
  const id = useId();
  return (
    <motion.section
      layout
      aria-labelledby={`${id}-title`}
      className={`flex flex-col overflow-hidden rounded-2xl border shadow-[0_24px_50px_-44px_rgba(0,0,0,0.55)] ${pal.card}`}
    >
      <header className={`flex items-start justify-between gap-4 border-b px-5 py-4 sm:px-6 ${pal.header}`}>
        <div className="flex min-w-0 items-start gap-3">
          <span
            className={`mt-0.5 inline-flex h-6 shrink-0 items-center rounded-md px-1.5 font-mono text-[10.5px] tracking-[0.08em] ${pal.badge}`}
          >
            {index}
          </span>
          <div className="min-w-0">
            <h2 id={`${id}-title`} className="text-[16px] font-semibold leading-snug tracking-[-0.02em]">
              {title}
            </h2>
            <p className={`mt-1 text-[13px] leading-relaxed ${pal.muted}`}>{summary}</p>
          </div>
        </div>
        {onReset ? (
          <button
            type="button"
            onClick={onReset}
            className={`inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg border px-2.5 font-mono text-[10.5px] uppercase tracking-[0.08em] transition-colors ${pal.btn}`}
            aria-label={`Reset lab ${index}: ${title}`}
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reset
          </button>
        ) : null}
      </header>

      <div className="flex flex-1 flex-col gap-4 p-5 sm:p-6">
        <div className={`relative rounded-xl border p-4 sm:p-5 ${pal.stage}`}>{children}</div>
        <p className={`flex items-start gap-2 text-[12.5px] leading-relaxed ${pal.muted}`}>
          <Keyboard className="mt-0.5 h-3.5 w-3.5 shrink-0 opacity-70" aria-hidden="true" />
          <span>{hint}</span>
        </p>
      </div>
    </motion.section>
  );
}

function StatusLine({ pal, children, tone = "neutral" }: { pal: Palette; children: ReactNode; tone?: "neutral" | "ok" | "bad" | "info" }) {
  return (
    <p
      role="status"
      aria-live="polite"
      className={`flex min-h-[34px] items-center gap-2 rounded-lg border px-3 py-1.5 font-mono text-[11.5px] leading-snug ${pal[tone]}`}
    >
      {children}
    </p>
  );
}

/* ------------------------------------------------------------------ */
/*  01 · Optimistic rollback                                           */
/* ------------------------------------------------------------------ */

const SAVE_MS = 1500;

function OptimisticLab({ pal }: LabProps) {
  const [serverValue, setServerValue] = useState("Draft v1");
  const [draft, setDraft] = useState("Draft v1");
  const [shown, setShown] = useState("Draft v1");
  const [phase, setPhase] = useState<"idle" | "saving" | "saved" | "rolled-back">("idle");
  const [snapshot, setSnapshot] = useState<string | null>(null);
  const timer = useRef<number | null>(null);
  const attempt = useRef(0);

  const clearTimer = () => {
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = null;
  };

  useEffect(() => clearTimer, []);

  const reset = () => {
    clearTimer();
    attempt.current++;
    setServerValue("Draft v1");
    setDraft("Draft v1");
    setShown("Draft v1");
    setPhase("idle");
    setSnapshot(null);
  };

  const save = () => {
    const next = draft.trim();
    if (!next || phase === "saving") return;
    const id = ++attempt.current;
    const previous = shown; // rollback target = what the user last saw accepted
    setSnapshot(previous);
    setShown(next); // optimistic: UI updates before the request resolves
    setPhase("saving");
    clearTimer();
    timer.current = window.setTimeout(() => {
      if (attempt.current !== id) return;
      if (next.toLowerCase().includes("fail")) {
        setShown(previous); // rollback
        setPhase("rolled-back");
      } else {
        setServerValue(next);
        setPhase("saved");
      }
    }, reduceDelay);
  };

  // Slightly faster than the real LOCATE round-trip would be; still long
  // enough to click around while the request is pending.
  const reduceDelay = SAVE_MS;

  return (
    <LabCard
      index="01"
      title="Optimistic save with snapshot rollback"
      summary="The value changes on screen immediately. Include “fail” in the text and the save rolls back to the last accepted value."
      pal={pal}
      onReset={reset}
      hint={
        <>
          Try saving “Draft v2”, then saving “please fail”. While a save is pending, keep typing — the
          rollback restores the last accepted value, not your in-progress draft.
        </>
      }
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <div className={`rounded-lg border px-3.5 py-3 ${pal.row}`}>
          <p className={`font-mono text-[10px] uppercase tracking-[0.14em] ${pal.faint}`}>Server has</p>
          <p className="mt-1.5 text-[15px] font-medium">{serverValue}</p>
        </div>
        <div className={`rounded-lg border px-3.5 py-3 ${pal.row}`}>
          <p className={`font-mono text-[10px] uppercase tracking-[0.14em] ${pal.faint}`}>
            UI shows {phase === "saving" ? "· optimistic" : phase === "rolled-back" ? "· rolled back" : ""}
          </p>
          <p className="mt-1.5 text-[15px] font-medium">{shown}</p>
        </div>
      </div>

      <form
        className="mt-4 flex flex-col gap-2 sm:flex-row"
        onSubmit={(event) => {
          event.preventDefault();
          save();
        }}
      >
        <label htmlFor="optimistic-input" className="sr-only">
          Draft title
        </label>
        <input
          id="optimistic-input"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          className={`h-10 w-full min-w-0 rounded-lg border px-3 text-[14px] transition-colors sm:flex-1 ${pal.focus} ${pal.input}`}
          placeholder="Draft title"
          autoComplete="off"
        />
        <button
          type="submit"
          disabled={phase === "saving" || !draft.trim()}
          className={`inline-flex h-10 items-center justify-center gap-2 rounded-lg px-4 text-[13.5px] font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${pal.btnPrimary}`}
        >
          {phase === "saving" ? "Saving…" : "Save"}
        </button>
      </form>

      <div className="mt-3">
        <StatusLine pal={pal} tone={phase === "rolled-back" ? "bad" : phase === "saved" ? "ok" : phase === "saving" ? "info" : "neutral"}>
          {phase === "saving" && (
            <>
              <span className="relative flex h-2 w-2" aria-hidden="true">
                <span className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-60 motion-reduce:hidden ${pal.dotA}`} />
                <span className={`relative inline-flex h-2 w-2 rounded-full ${pal.dotA}`} />
              </span>
              Saving “{shown}” · snapshot kept: “{snapshot ?? shown}”
            </>
          )}
          {phase === "saved" && (
            <>
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              Accepted. Server and UI both show “{serverValue}”.
            </>
          )}
          {phase === "rolled-back" && (
            <>
              <CircleAlert className="h-3.5 w-3.5" aria-hidden="true" />
              Rejected (contains “fail”). Rolled back to “{shown}”.
            </>
          )}
          {phase === "idle" && <>Idle. Server and UI agree on “{shown}”.</>}
        </StatusLine>
      </div>
    </LabCard>
  );
}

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
          pushLog(`#${id} ✕ ignored — #${seq.current} is newer`);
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
      index="02"
      title="Debounced search with a stale-response guard"
      summary="Queries wait 300 ms. Queries of three characters or fewer reply slowly (1.4 s), longer ones quickly (350 ms) — so an older reply can arrive late."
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
            className={`h-10 w-full rounded-lg border pl-9 pr-3 text-[14px] transition-colors ${pal.focus} ${pal.input}`}
          />
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={guard}
          onClick={() => setGuard((v) => !v)}
          className={`inline-flex h-10 shrink-0 items-center justify-between gap-3 rounded-lg border px-3 text-[13px] font-medium transition-colors ${pal.btn}`}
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

      <div className={`mt-3 rounded-lg border px-3.5 py-3 ${pal.row}`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-[13.5px] font-medium">
            {results.length} result{results.length === 1 ? "" : "s"} for “{applied}”
          </p>
          <span className={`font-mono text-[10.5px] uppercase tracking-[0.1em] ${pal.faint}`}>
            {pending > 0 ? `${pending} request${pending === 1 ? "" : "s"} in flight` : "idle"}
          </span>
        </div>
        <ul className="mt-2.5 flex flex-wrap gap-1.5" aria-label="Search results">
          {results.slice(0, 8).map((item) => (
            <li key={item} className={`rounded-md border px-2 py-1 text-[12px] ${pal.chip}`}>
              {item}
            </li>
          ))}
          {results.length > 8 ? (
            <li className={`rounded-md px-1 py-1 text-[12px] ${pal.faint}`}>+{results.length - 8} more</li>
          ) : null}
          {results.length === 0 ? (
            <li className={`py-1 text-[12.5px] ${pal.muted}`}>Nothing matched. Try “coat” or “bag”.</li>
          ) : null}
        </ul>
      </div>

      <ol className={`mt-3 space-y-1 font-mono text-[11px] leading-relaxed ${pal.muted}`} aria-label="Request log">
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
      index="03"
      title="Staggered entrance and shared-layout reorder"
      summary="Items enter one after another using the global distance and duration. Shuffle animates positions with layout — no CSS transitions."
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
        <button type="button" onClick={replay} className={`inline-flex h-9 items-center gap-2 rounded-lg px-3.5 text-[13px] font-medium transition-colors ${pal.btnPrimary}`}>
          <Play className="h-3.5 w-3.5" fill="currentColor" aria-hidden="true" />
          Replay entrance
        </button>
        <button type="button" onClick={shuffle} className={`inline-flex h-9 items-center gap-2 rounded-lg border px-3.5 text-[13px] font-medium transition-colors ${pal.btn}`}>
          <Shuffle className="h-3.5 w-3.5" aria-hidden="true" />
          Shuffle
        </button>
      </div>

      <motion.ul layout className="mt-4 grid gap-2 sm:grid-cols-2" aria-label="Demo category list">
        {items.map((label, index) => (
          <motion.li
            key={`${run}-${label}`}
            layout
            initial={reduce ? false : { opacity: 0, y: settings.distance }}
            animate={{ opacity: 1, y: 0 }}
            transition={motionTransition(settings, reduce, index * step)}
            className={`flex items-center justify-between gap-3 rounded-lg border px-3.5 py-2.5 text-[13.5px] ${pal.row}`}
          >
            <span className="font-medium">{label}</span>
            <span className={`font-mono text-[10.5px] ${pal.faint}`}>
              {String(index + 1).padStart(2, "0")}
            </span>
          </motion.li>
        ))}
      </motion.ul>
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
      index="04"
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
          <p className={`mt-1 max-w-[38ch] text-[12.5px] leading-relaxed ${pal.muted}`}>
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
          className={`inline-flex h-10 items-center gap-2 rounded-lg px-4 text-[13.5px] font-medium transition-colors ${pal.btnPrimary}`}
        >
          Open bag drawer
        </button>
      </div>

      <AnimatePresence>
        {open ? (
          <motion.div
            key="drawer-layer"
            className="absolute inset-0 z-20"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={fadeTransition(settings, reduce)}
          >
            <div
              aria-hidden="true"
              className={`absolute inset-0 rounded-xl ${pal.overlay}`}
              onClick={close}
            />
            <motion.div
              ref={panelRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby="lab-drawer-title"
              initial={reduce ? { opacity: 0, x: 0 } : { x: "100%" }}
              animate={reduce ? { opacity: 1, x: 0 } : { x: 0 }}
              exit={reduce ? { opacity: 0, x: 0 } : { x: "100%" }}
              transition={motionTransition(settings, reduce)}
              className={`absolute inset-y-0 right-0 flex w-[86%] max-w-[300px] flex-col rounded-xl border-l shadow-2xl ${pal.drawer}`}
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
                  className={`flex h-8 w-8 items-center justify-center rounded-lg border transition-colors ${pal.btn}`}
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
                  <li key={name} className={`flex items-center justify-between gap-3 rounded-lg border px-3 py-2.5 ${pal.row}`}>
                    <span>{name}</span>
                    <span className="font-mono text-[11.5px]">{price}</span>
                  </li>
                ))}
              </ul>
              <div className={`space-y-2 border-t p-4 ${pal.header}`}>
                <button type="button" onClick={close} className={`flex h-9 w-full items-center justify-center rounded-lg text-[13px] font-medium transition-colors ${pal.btnPrimary}`}>
                  Continue to checkout
                </button>
                <button type="button" onClick={close} className={`flex h-9 w-full items-center justify-center rounded-lg border text-[13px] font-medium transition-colors ${pal.btn}`}>
                  Keep shopping
                </button>
              </div>
            </motion.div>
          </motion.div>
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
    body: "A demo product panel used only to show the shared indicator moving between tabs. The selected pill is one element that changes parent with layoutId.",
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
    body: "Reduced motion zeroes the duration of both the pill and the panel, so state still changes clearly without travel. That is the same switch used across the site.",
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
      index="05"
      title="Tabs with a shared-layout indicator"
      summary="One pill element travels between tabs with layoutId; panel content fades and shifts by the global distance."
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
      <div role="tablist" aria-label="Demo product sections" className={`inline-flex max-w-full gap-1 overflow-x-auto rounded-full border p-1 ${pal.chip}`}>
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
              className={`relative shrink-0 rounded-full px-3.5 py-1.5 text-[12.5px] font-medium transition-colors ${
                selected ? "text-transparent" : pal.muted
              }`}
            >
              {selected ? (
                <motion.span
                  layoutId={`${baseId}-pill`}
                  className={`absolute inset-0 rounded-full ${pal.activeTab}`}
                  transition={motionTransition(settings, reduce)}
                />
              ) : null}
              <span className={`relative z-10 ${selected ? (settings.theme === "dark" ? "text-navy" : "text-paper") : ""}`}>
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
        className={`mt-4 min-h-[168px] rounded-lg border p-4 focus-visible:outline-offset-2 ${pal.row}`}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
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
                <li key={point} className="flex items-start gap-2 text-[12.5px] leading-snug">
                  <Check className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${pal.check}`} aria-hidden="true" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </motion.div>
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
      index="06"
      title="Spring vs tween, side by side"
      summary="The same distance, two transition models. Spring is physical (stiffness 170, damping 16); the tween lane uses the global duration and curve."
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
              <p className="text-[13px] font-medium">{lane.name}</p>
              <p className={`font-mono text-[10.5px] ${pal.faint}`}>{lane.meta}</p>
            </div>
            <div ref={lane.name === "Spring" ? laneRef : undefined} className={`relative h-12 overflow-hidden rounded-lg ${pal.rail}`}>
              <motion.span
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
          className={`inline-flex h-9 items-center gap-2 rounded-lg px-3.5 text-[13px] font-medium transition-colors ${pal.btnPrimary}`}
        >
          <Play className="h-3.5 w-3.5" fill="currentColor" aria-hidden="true" />
          {launched ? "Send back" : "Release both"}
        </button>
        <button
          type="button"
          onClick={() => setLaunched(false)}
          className={`inline-flex h-9 items-center rounded-lg border px-3.5 text-[13px] font-medium transition-colors ${pal.btn}`}
        >
          Return to start
        </button>
        <span className={`inline-flex items-center font-mono text-[10.5px] ${pal.faint}`}>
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
      index="07"
      title="Reduced motion, honoured everywhere"
      summary="Global switch. When on — or when the operating system asks for reduced motion — transforms are zeroed and durations collapse to 0 ms in every lab on this page."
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
          className={`inline-flex h-10 items-center gap-3 rounded-lg border px-3.5 text-[13px] font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-70 ${pal.btn}`}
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
          className={`inline-flex h-10 items-center gap-2 rounded-lg px-4 text-[13px] font-medium transition-colors ${pal.btnPrimary}`}
        >
          <Play className="h-3.5 w-3.5" fill="currentColor" aria-hidden="true" />
          Run entrance
        </button>
      </div>

      <div className={`mt-4 flex h-24 items-center overflow-hidden rounded-lg border px-5 ${pal.row}`}>
        <motion.div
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
          <span className={`flex h-10 w-10 items-center justify-center rounded-lg font-mono text-[12px] ${pal.badge}`}>
            07
          </span>
          <div>
            <p className="text-[13.5px] font-medium">A panel that would slide in</p>
            <p className={`text-[12px] ${pal.muted}`}>Fades only when motion is reduced</p>
          </div>
        </motion.div>
      </div>

      <div className="mt-3">
        <StatusLine pal={pal} tone={reduce ? "info" : "neutral"}>
          {systemReduce
            ? "System preference: reduce — movement is disabled for everyone on this page."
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
  "Wishlist updated — saved for later.",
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
    <motion.li
      layout
      initial={reduce ? { opacity: 0 } : { opacity: 0, y: settings.distance, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={reduce ? { opacity: 0 } : { opacity: 0, x: settings.distance * 2 }}
      transition={motionTransition(settings, reduce)}
      className={`flex items-center gap-3 rounded-lg border px-3 py-2.5 text-[13px] shadow-sm ${pal.toast}`}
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
    </motion.li>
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
      index="08"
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
          className={`inline-flex h-9 items-center gap-2 rounded-lg px-3.5 text-[13px] font-medium transition-colors ${pal.btnPrimary}`}
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Send a toast
        </button>
        <button
          type="button"
          onClick={() => setPaused((v) => !v)}
          aria-pressed={paused}
          disabled={toasts.length === 0}
          className={`inline-flex h-9 items-center gap-2 rounded-lg border px-3.5 text-[13px] font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${pal.btn}`}
        >
          {paused ? <Play className="h-3.5 w-3.5" aria-hidden="true" /> : <Pause className="h-3.5 w-3.5" aria-hidden="true" />}
          {paused ? "Resume" : "Pause"}
        </button>
        <button
          type="button"
          onClick={() => setToasts([])}
          disabled={toasts.length === 0}
          className={`inline-flex h-9 items-center rounded-lg border px-3.5 text-[13px] font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${pal.btn}`}
        >
          Clear all
        </button>
        <span className={`ml-auto inline-flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-[0.08em] ${pal.faint}`}>
          {paused ? "Paused" : "Running"} · {visible} visible
          {toasts.length > 3 ? ` · ${toasts.length - 3} queued` : ""}
        </span>
      </div>

      <div className={`mt-4 min-h-[200px] rounded-lg border p-3 sm:p-4 ${pal.row}`}>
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
          <p className={`flex h-[160px] items-center justify-center text-center text-[12.5px] ${pal.faint}`}>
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

function TinyLabel({ children, pal }: { children: ReactNode; pal: Palette }) {
  return (
    <span className={`font-mono text-[10px] uppercase tracking-[0.14em] ${pal.muted}`}>{children}</span>
  );
}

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
    <div className={`transition-colors ${settings.theme === "dark" ? "bg-navy text-slate-300" : "bg-[#f4f3f1] text-ink"}`}>
      {/* Global controls */}
      <section
        aria-label="Global motion controls"
        className={`no-print sticky top-16 z-30 border-b backdrop-blur-xl ${
          settings.theme === "dark"
            ? "border-slate-800 bg-navy/90"
            : "border-line bg-[#f4f3f1]/92"
        }`}
      >
        <div className="mx-auto flex max-w-site flex-wrap items-center gap-x-4 gap-y-3 px-5 py-3 sm:px-8">
          <div className="flex items-center gap-2.5">
            <TinyLabel pal={pal}>Duration</TinyLabel>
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
            <output className={`w-14 font-mono text-[11.5px] ${pal.muted}`}>{settings.duration} ms</output>
          </div>

          <div className="flex items-center gap-2.5">
            <TinyLabel pal={pal}>Distance</TinyLabel>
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
            <output className={`w-10 font-mono text-[11.5px] ${pal.muted}`}>{settings.distance}px</output>
          </div>

          <label className="flex items-center gap-2.5">
            <TinyLabel pal={pal}>Easing</TinyLabel>
            <select
              value={settings.easing}
              onChange={(event) => update("easing", event.target.value as EasingKey)}
              aria-label="Easing curve for tween animations"
              className={`h-8 rounded-lg border px-2 text-[12px] transition-colors ${pal.focus} ${pal.input}`}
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
            className={`inline-flex h-8 items-center gap-2 rounded-lg border px-2.5 text-[12px] font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-70 ${pal.btn}`}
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
            <div role="group" aria-label="Lab theme" className={`inline-flex rounded-lg border p-0.5 ${pal.chip}`}>
              {(["light", "dark"] as const).map((theme) => (
                <button
                  key={theme}
                  type="button"
                  aria-pressed={settings.theme === theme}
                  onClick={() => update("theme", theme)}
                  className={`rounded-md px-2.5 py-1 text-[12px] font-medium capitalize transition-colors ${
                    settings.theme === theme ? pal.activeTab : pal.muted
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
              className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-[12px] font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-45 ${pal.btn}`}
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Defaults
            </button>
          </div>
        </div>
        {reduce ? (
          <p className={`mx-auto max-w-site px-5 pb-2.5 font-mono text-[10.5px] sm:px-8 ${settings.theme === "dark" ? "text-teal" : "text-cobalt-strong"}`}>
            {systemReduce || prefersReduced
              ? "System preference detected: reduce — transforms are disabled and durations are 0 ms on this page."
              : "Reduced motion simulated: transforms are disabled and durations are 0 ms on this page."}
          </p>
        ) : null}
      </section>

      {/* Labs grid */}
      <div className="mx-auto max-w-site px-5 py-10 sm:px-8 sm:py-14">
        <div className="grid gap-5 lg:grid-cols-2">
          <OptimisticLab {...labProps} />
          <SearchLab {...labProps} />
          <StaggerLab {...labProps} />
          <DrawerLab {...labProps} />
          <TabsLab {...labProps} />
          <SpringTweenLab {...labProps} />
          <ReducedMotionLab
            {...labProps}
            systemReduce={systemReduce || Boolean(prefersReduced)}
            onToggleReduced={() => update("reduced", !settings.reduced)}
          />
          <ToastLab {...labProps} />
        </div>

        <p className={`mt-10 max-w-[72ch] text-[13px] leading-relaxed ${pal.muted}`}>
          Every lab uses the same small transition helper and the same colour tokens; nothing here
          is a screencast or a GIF. The source lives in{" "}
          <code className={`rounded px-1.5 py-0.5 font-mono text-[12px] ${pal.code}`}>
            components/lab/motion-lab.tsx
          </code>{" "}
          — read how it is put together in the{" "}
          <a href="/work/motion-lab" className={pal.link}>
            Motion Lab build notes
          </a>
          .
        </p>
      </div>
    </div>
  );
}
