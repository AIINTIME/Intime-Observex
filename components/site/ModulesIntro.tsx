"use client";

import { Pause, Play } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { orbitronHeading } from "@/components/site/fonts";
import { ModuleScreen } from "@/components/site/ModuleScreen";
import { content } from "@/lib/content";

import { clamp01, easeInOut, SECTION_FADE_SCREENS, span } from "@/lib/scroll-math";

/** Scroll distance the intro is pinned for, as a multiple of the screen height. */
const PIN_SCREENS = 7;
/** The hero wash-out, the heading and the first appearance of the module view are timed over this many screens. */
const FIRST_SCREENS = 4.6;
/** How long each module screen stays up before it fades to the next one, in seconds. */
const DWELL_SECONDS = 10;

const SCREENS = ["farming", "construction", "inventory", "food", "road"] as const;
const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Pins the hero to the screen while you scroll. The hero first eases back and washes out to white, then the
 * heading arrives letter by letter: each letter rises out of a clipped line, un-blurs, straightens and
 * tightens into place, shifting from navy to cyan along the word, and a cyan rule draws underneath.
 * The module view then runs on its own, with no scrolling: each screen stays up for 10 seconds, then it fades out and
 * the next fades in, round and round. A bar across the top fills over each 10 seconds and a pager shows which screen is up.
 * The intro itself is driven by scroll position through CSS variables, so React never re-renders on scroll.
 */
export function ModulesIntro({ children }: { children: React.ReactNode }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const runningRef = useRef(false);
  const lines = content.modulesIntro.lines;
  const screensContent = content.modulesIntro.screens;
  // True while the module view is on screen and playing.
  const [running, setRunning] = useState(false);
  // Which screen is up, which one just turned away, and a counter that restarts the progress bar.
  const [slot, setSlot] = useState({ cur: 0, prev: -1, epoch: 0 });
  const [paused, setPaused] = useState(false);
  // The first screen slides in as the view appears; later screens arrive by the cross-fade instead.
  const [firstEntrance, setFirstEntrance] = useState(true);

  const showScreen = useCallback((index: number) => {
    setFirstEntrance(false);
    setSlot((s) => (s.cur === index ? s : { cur: index, prev: s.cur, epoch: s.epoch + 1 }));
  }, []);
  const next = useCallback(() => {
    setFirstEntrance(false);
    setSlot((s) => ({ cur: (s.cur + 1) % SCREENS.length, prev: s.cur, epoch: s.epoch + 1 }));
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let raf = 0;
    const update = () => {
      raf = 0;
      const rect = root.getBoundingClientRect();
      // Scroll position in screens, from the start of the pinned stretch.
      const screens = Math.max(0, -rect.top / Math.max(1, window.innerHeight));
      const p = clamp01(screens / FIRST_SCREENS);

      // Phases, as a share of the pinned scroll:
      // 0 - 0.14 hero washes out to white | 0.11 - 0.45 heading arrives | 0.40 - 0.50 rule draws
      // 0.52 - 0.64 heading lifts away    | 0.56 - 0.66 module screen appears, then slides and types in.
      root.style.setProperty("--white", String(easeInOut(span(p, 0, 0.14))));
      lines.forEach((_, i) => {
        root.style.setProperty(`--r${i}`, String(span(p, 0.11 + i * 0.08, 0.37 + i * 0.08)));
      });
      root.style.setProperty("--rule", String(easeInOut(span(p, 0.4, 0.5))));
      root.style.setProperty("--exit", String(easeInOut(span(p, 0.52, 0.64))));
      root.style.setProperty("--stage", String(easeInOut(span(p, 0.56, 0.66))));
      // Two thresholds so it does not flicker on and off at the edge. It stops when the pinned stretch is over.
      // While "How secure we are" fades in over the module view, the module view stops taking clicks.
      if (screens > PIN_SCREENS - SECTION_FADE_SCREENS + 0.3) root.dataset.leaving = "";
      else delete root.dataset.leaving;
      const nowRunning = runningRef.current ? p > 0.6 && screens < PIN_SCREENS : p > 0.64 && screens < PIN_SCREENS;
      if (nowRunning !== runningRef.current) {
        runningRef.current = nowRunning;
        setRunning(nowRunning);
        if (!nowRunning) {
          // Scrolled back out of the module view: the next visit starts again from the first screen.
          setSlot({ cur: 0, prev: -1, epoch: 0 });
          setFirstEntrance(true);
        }
      }
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    root.dataset.motion = reduceMotion ? "reduced" : "full";
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [lines]);

  return (
    <>
      <div ref={rootRef} className="modules-intro relative" style={{ height: `${(1 + PIN_SCREENS) * 100}svh` }}>
        <div className="sticky top-0 h-svh w-full overflow-hidden">
          <div className="modules-intro-hero h-svh w-full">{children}</div>
          <div aria-hidden="true" className="modules-intro-white pointer-events-none absolute inset-0 z-20 bg-white" />
          <div className="modules-intro-title pointer-events-none absolute inset-0 z-30 flex flex-col items-center justify-center px-4">
            <h2 className={`${orbitronHeading.className} modules-intro-heading text-center leading-[0.98] font-black uppercase`}>
              <span className="sr-only">{lines.join(" ")}</span>
              {lines.map((line, lineIndex) => (
                <span
                  key={line}
                  aria-hidden="true"
                  className="modules-intro-line block"
                  style={{ "--r": `var(--r${lineIndex}, 0)` } as React.CSSProperties}
                >
                  {Array.from(line).map((char, charIndex, all) => (
                    <span
                      key={charIndex}
                      className="modules-intro-char"
                      style={
                        {
                          // 0 for the first letter, 1 for the last: sets stagger order and the navy-to-cyan position.
                          "--d": all.length > 1 ? charIndex / (all.length - 1) : 0,
                        } as React.CSSProperties
                      }
                    >
                      {char === " " ? "\u00A0" : char}
                    </span>
                  ))}
                </span>
              ))}
            </h2>
            <span aria-hidden="true" className="modules-intro-rule" />
          </div>
          <div
            className="module-carousel"
            data-running={running ? "" : undefined}
            role="region"
            aria-roledescription="carousel"
            aria-label="Offerings"
          >
            {SCREENS.map((key, i) => {
              const state = i === slot.cur ? "cur" : i === slot.prev ? "out" : "wait";
              return (
                <div key={key} className="module-layer" data-slot={state}>
                  <ModuleScreen
                    screen={screensContent[key]}
                    index={i + 1}
                    active={running && (state === "cur" || state === "out")}
                    slides={firstEntrance && i === 0}
                  />
                </div>
              );
            })}

            <div className="module-progress" aria-hidden="true">
              {running ? (
                <div
                  key={slot.epoch}
                  className="module-progress-fill"
                  style={{ "--dwell": `${DWELL_SECONDS}s`, "--play": paused ? "paused" : "running" } as React.CSSProperties}
                  onAnimationEnd={next}
                />
              ) : null}
            </div>

            <div className="module-pager" role="group" aria-label="Choose a module">
              <span aria-live="off">
                {pad(slot.cur + 1)} / {pad(SCREENS.length)}
              </span>
              {SCREENS.map((key, i) => (
                <button
                  key={key}
                  type="button"
                  className="module-dotbtn"
                  aria-label={`Module ${i + 1} of ${SCREENS.length}: ${screensContent[key].title.replace("\n", " ")}`}
                  aria-current={i === slot.cur ? "true" : undefined}
                  onClick={() => showScreen(i)}
                  tabIndex={running ? undefined : -1}
                >
                  <span className="module-dot" aria-current={i === slot.cur ? "true" : undefined} />
                </button>
              ))}
              <button
                type="button"
                className="module-pause"
                aria-label={paused ? "Resume automatic rotation" : "Pause automatic rotation"}
                onClick={() => setPaused((v) => !v)}
                tabIndex={running ? undefined : -1}
              >
                {paused ? <Play size={14} fill="currentColor" /> : <Pause size={14} fill="currentColor" />}
              </button>
            </div>
          </div>
        </div>
      </div>
      {/* Without scripts nothing would drive the scroll effect, so drop the pinned height. */}
      <noscript>
        <style>{`.modules-intro{height:auto!important}`}</style>
      </noscript>
    </>
  );
}
