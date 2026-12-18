"use client";

import { useEffect } from "react";

/**
 * Drives the call to action's entrance. The section starts as data-reveal="pending" (everything held back, see .cta-* in
 * globals.css) and becomes "in" while more than a third of it is on screen, so the sequence plays when you arrive and plays
 * again when you scroll back to it. On the way in the copy on the left is typed out, block after block, fast, with a caret that
 * follows the last character and blinks for a moment at the end. Renders nothing.
 */
export function CtaMotion({ targetId }: { targetId: string }) {
  useEffect(() => {
    const el = document.getElementById(targetId);
    if (!el) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const blocks = Array.from(el.querySelectorAll<HTMLElement>(".cta-typed")).map((block) => ({
      chars: Array.from(block.querySelectorAll<HTMLElement>(".cta-ch")),
      cps: Number(block.dataset.cps) || 80,
      start: 0,
      shown: 0,
    }));
    const all = blocks.flatMap((block) => block.chars);

    let raf = 0;
    let endTimer = 0;
    let caret: HTMLElement | null = null;

    const clear = () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(endTimer);
      raf = 0;
      caret?.remove();
      caret = null;
    };
    const reset = () => {
      clear();
      all.forEach((c) => c.classList.remove("on"));
    };
    const placeCaret = (after: HTMLElement | null, idle: boolean) => {
      if (!after) return;
      if (!caret) {
        caret = document.createElement("span");
        caret.className = "cta-caret";
        caret.setAttribute("aria-hidden", "true");
      }
      caret.classList.toggle("idle", idle);
      if (caret.previousSibling !== after) after.after(caret);
    };

    const type = () => {
      reset();
      if (reduceMotion) {
        all.forEach((c) => c.classList.add("on"));
        return;
      }
      // Blocks are typed one after the other; each starts when the one before it is done.
      let total = 0.15;
      for (const block of blocks) {
        block.start = total;
        block.shown = 0;
        total += block.chars.length / block.cps + 0.03;
      }
      const t0 = performance.now();

      const tick = () => {
        const now = (performance.now() - t0) / 1000;
        let last: HTMLElement | null = null;
        for (const block of blocks) {
          const n = Math.max(0, Math.min(block.chars.length, Math.floor((now - block.start) * block.cps)));
          for (let k = block.shown; k < n; k++) block.chars[k]?.classList.add("on");
          block.shown = n;
          if (n > 0) last = block.chars[n - 1] ?? last;
        }
        const done = now >= total;
        placeCaret(last, done);
        if (done) {
          endTimer = window.setTimeout(() => {
            caret?.remove();
            caret = null;
          }, 2800);
          raf = 0;
          return;
        }
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[entries.length - 1];
        if (!entry) return;
        if (entry.isIntersecting) {
          if (el.dataset.reveal !== "in") {
            el.dataset.reveal = "in";
            type();
          }
        } else {
          el.dataset.reveal = "pending";
          reset();
        }
      },
      { threshold: 0.35 },
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      clear();
    };
  }, [targetId]);
  return null;
}
