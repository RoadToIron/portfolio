"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Check, CircleAlert } from "lucide-react";
import { LabCard, PALETTE, StatusLine, type Palette } from "./shared";

const SAVE_MS = 1500;

/**
 * Optimistic save with snapshot rollback. Only needs a palette, so the home
 * page can embed it on its own.
 */
export default function OptimisticLab({
  pal = PALETTE.dark,
  headingLevel = 2,
}: {
  pal?: Palette;
  headingLevel?: 2 | 3;
}) {
  const inputId = useId();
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
    }, SAVE_MS);
  };

  return (
    <LabCard
      title="Optimistic save with rollback"
      summary="The screen updates before the fake server answers. Put “fail” anywhere in the text and the server rejects it."
      pal={pal}
      onReset={reset}
      headingLevel={headingLevel}
      hint={
        <>
          Save “Draft v2”, then save “please fail”. Keep typing while it saves. The rollback goes to
          the last value the server accepted, not to what you were typing.
        </>
      }
    >
      <div className="grid grid-cols-2 gap-3">
        <div className={`rounded border px-3.5 py-3 ${pal.row}`}>
          <p className={`text-[13px] ${pal.faint}`}>Server has</p>
          <p className="mt-1 break-words text-[16px] font-semibold">{serverValue}</p>
        </div>
        <div className={`rounded border px-3.5 py-3 ${pal.row}`}>
          <p className={`text-[13px] ${pal.faint}`}>
            Screen shows
            {phase === "saving" ? " (optimistic)" : phase === "rolled-back" ? " (rolled back)" : ""}
          </p>
          <p className="mt-1 break-words text-[16px] font-semibold">{shown}</p>
        </div>
      </div>

      <form
        className="mt-4 flex flex-col gap-2 sm:flex-row"
        onSubmit={(event) => {
          event.preventDefault();
          save();
        }}
      >
        <label htmlFor={inputId} className="sr-only">
          Draft title
        </label>
        <input
          id={inputId}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          className={`h-11 w-full min-w-0 rounded border px-3 text-[15px] transition-colors sm:flex-1 ${pal.focus} ${pal.input}`}
          placeholder="Draft title"
          autoComplete="off"
        />
        <button
          type="submit"
          disabled={phase === "saving" || !draft.trim()}
          className={`inline-flex h-11 items-center justify-center gap-2 rounded px-5 text-[15px] font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${pal.btnPrimary}`}
        >
          {phase === "saving" ? "Saving…" : "Save"}
        </button>
      </form>

      <div className="mt-3">
        <StatusLine
          pal={pal}
          tone={phase === "rolled-back" ? "bad" : phase === "saved" ? "ok" : phase === "saving" ? "info" : "neutral"}
        >
          {phase === "saving" && (
            <>
              <span className={`inline-flex h-2 w-2 shrink-0 rounded-full ${pal.dotA}`} aria-hidden="true" />
              Saving “{shown}”. Snapshot kept: “{snapshot ?? shown}”.
            </>
          )}
          {phase === "saved" && (
            <>
              <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
              Accepted. Server and screen both say “{serverValue}”.
            </>
          )}
          {phase === "rolled-back" && (
            <>
              <CircleAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
              Rejected. Rolled back to “{shown}”.
            </>
          )}
          {phase === "idle" && <>Idle. Server and screen agree on “{shown}”.</>}
        </StatusLine>
      </div>
    </LabCard>
  );
}
