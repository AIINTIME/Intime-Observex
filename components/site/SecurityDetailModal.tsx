"use client";

import { Check, X } from "lucide-react";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { PromiseGlyph } from "@/components/site/SecurityIcons";
import type { PromiseCard } from "@/lib/security-promise";

/**
 * The pop-up that opens when a security card is clicked. A native <dialog> (opened with showModal), so focus stays inside,
 * Escape closes it and the page behind is inert. The explanation and the list of what the card protects type themselves
 * in, one after another. See globals.css (.sd-*).
 */

const SUMMARY_CPS = 85;
const ITEM_CPS = 60;
const GAP_MS = 140;

/** One clock for the whole pop-up: the summary types first, then each protected item in turn. */
function useSequence(texts: readonly string[]) {
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const start = performance.now();
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const id = window.setInterval(() => setElapsed(reduce ? Number.POSITIVE_INFINITY : performance.now() - start), 33);
    return () => window.clearInterval(id);
  }, []);

  return useMemo(() => {
    const cpsOf = (i: number) => (i === 0 ? SUMMARY_CPS : ITEM_CPS);
    return texts.map((text, i) => {
      const cps = cpsOf(i);
      // Each text starts when the one before it has finished typing, plus a short pause.
      const begin = texts.slice(0, i).reduce((at, t, j) => at + (t.length / cpsOf(j)) * 1000 + GAP_MS, 350);
      const shown = Math.max(0, Math.min(text.length, Math.floor(((elapsed - begin) / 1000) * cps)));
      return { shown, typing: elapsed >= begin && shown < text.length };
    });
  }, [elapsed, texts]);
}

/** Text that types in. The untyped rest stays in the layout, invisible, so lines never re-wrap while typing. */
function Typed({ text, shown, typing }: { text: string; shown: number; typing: boolean }) {
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {text.slice(0, shown)}
        {typing ? <span className="sd-caret" /> : null}
        <span className="sd-hidden">{text.slice(shown)}</span>
      </span>
    </>
  );
}

function DetailBody({ card, titleId }: { card: PromiseCard; titleId: string }) {
  const texts = useMemo(() => [card.detail.summary, ...card.detail.protects], [card]);
  const typed = useSequence(texts);
  const protectsStarted = (typed[1]?.shown ?? 0) > 0 || (typed[1]?.typing ?? false);

  return (
    <>
      <header className="sd-head">
        <span className="sd-tile" aria-hidden="true">
          <PromiseGlyph name={card.icon} className="sd-glyph" />
        </span>
        <div>
          <p className="sd-eyebrow">Security detail</p>
          <h3 id={titleId} className="sd-title">
            {card.title}
          </h3>
        </div>
      </header>

      <p className="sd-summary">
        <Typed text={texts[0] ?? ""} shown={typed[0]?.shown ?? 0} typing={typed[0]?.typing ?? false} />
      </p>

      <p className="sd-label" data-on={protectsStarted ? "" : undefined}>
        What it protects for you
      </p>
      <ul className="sd-list">
        {card.detail.protects.map((item, i) => {
          const t = typed[i + 1];
          const started = (t?.shown ?? 0) > 0 || (t?.typing ?? false);
          return (
            <li key={item} data-on={started ? "" : undefined}>
              <span className="sd-tick" aria-hidden="true">
                <Check size={13} strokeWidth={3} />
              </span>
              <span>
                <Typed text={item} shown={t?.shown ?? 0} typing={t?.typing ?? false} />
              </span>
            </li>
          );
        })}
      </ul>
    </>
  );
}

export function SecurityDetailModal({ card, onClose }: { card: PromiseCard | null; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (card && !dialog.open) dialog.showModal();
    if (!card && dialog.open) dialog.close();
  }, [card]);

  // Freeze the page behind (it scrolls with Lenis, so wheel and touch on the dim backdrop are swallowed as well).
  useEffect(() => {
    const dialog = ref.current;
    if (!card || !dialog) return;
    const swallow = (e: Event) => {
      if (e.target === dialog) e.preventDefault();
    };
    const previous = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    dialog.addEventListener("wheel", swallow, { passive: false });
    dialog.addEventListener("touchmove", swallow, { passive: false });
    return () => {
      document.documentElement.style.overflow = previous;
      dialog.removeEventListener("wheel", swallow);
      dialog.removeEventListener("touchmove", swallow);
    };
  }, [card]);

  return (
    <dialog
      ref={ref}
      className="sd-dialog"
      aria-labelledby={titleId}
      data-lenis-prevent
      onClose={onClose}
      // A click on the dim backdrop lands on the dialog element itself, not on the panel inside it.
      onClick={(e) => {
        if (e.target === e.currentTarget) e.currentTarget.close();
      }}
    >
      <div className="sd-panel">
        <button type="button" className="sd-close" aria-label="Close" onClick={() => ref.current?.close()}>
          <X size={18} strokeWidth={2.4} />
        </button>
        {card ? <DetailBody key={card.title} card={card} titleId={titleId} /> : null}
      </div>
    </dialog>
  );
}
