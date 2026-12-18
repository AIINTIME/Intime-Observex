"use client";

import { useEffect, useRef } from "react";
import { BusinessImpactPanel } from "@/components/site/BusinessImpactPanel";
import { orbitronHeading } from "@/components/site/fonts";
import { content } from "@/lib/content";
import { easeInOut, SECTION_FADE_SCREENS, span } from "@/lib/scroll-math";

/** Scroll distance the section is pinned for, as a multiple of the screen height. The first screen is the fade-in over "How secure we are". */
const PIN_SCREENS = 7;
/** When each block of the panel arrives, as a share of the pinned stretch: before card, arrow, after card, results card. */
const CARD_WINDOWS = [
  [0.6, 0.69],
  [0.66, 0.74],
  [0.68, 0.77],
  [0.74, 0.84],
] as const;

/**
 * "How businesses transformed with vision": pins to the screen the same way "How secure we are" does, and fades in over the
 * end of it while that section is still pinned (nothing scrolls away). Then the heading rises letter by letter and a cyan rule
 * draws under it, it lifts away and fades out, and the "Client Business Impact with AI Vision" panel arrives: header first, then
 * the before card, the arrow, the after card, the results card and the outcome bar. Driven by scroll position through CSS variables
 * (--bg, --r0.., --rule, --exit, --stage, --c0..c3, --bar), so React never re-renders on scroll.
 * It reuses the heading, backdrop and stage styles of the security section (.modules-intro-*, .secure-bg, .secure-stage).
 * See globals.css (.vision-intro, .bi-*).
 */
export function VisionIntro() {
  const rootRef = useRef<HTMLElement>(null);
  const { lines } = content.visionIntro;

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let raf = 0;
    const update = () => {
      raf = 0;
      const rect = root.getBoundingClientRect();
      // Scroll position as a share of the pinned stretch, 0 when the section reaches the top, 1 when it lets go.
      const p = Math.min(1, Math.max(0, -rect.top / Math.max(1, window.innerHeight)) / PIN_SCREENS);

      // 0 - 0.14 backdrop fades in over the security panel (which stays pinned underneath)
      // 0.16 - 0.42 heading arrives, line by line | 0.40 - 0.47 rule draws | 0.52 - 0.60 heading lifts away and fades
      // 0.56 - 0.64 panel header appears | 0.60 - 0.84 the cards arrive one by one | 0.82 - 0.92 the outcome bar rises in.
      root.style.setProperty("--bg", String(easeInOut(span(p, 0, 1 / PIN_SCREENS))));
      lines.forEach((_, i) => {
        root.style.setProperty(`--r${i}`, String(span(p, 0.16 + i * 0.04, 0.3 + i * 0.04)));
      });
      root.style.setProperty("--rule", String(easeInOut(span(p, 0.4, 0.47))));
      root.style.setProperty("--exit", String(easeInOut(span(p, 0.52, 0.6))));
      root.style.setProperty("--stage", String(easeInOut(span(p, 0.56, 0.64))));
      CARD_WINDOWS.forEach(([from, to], i) => {
        root.style.setProperty(`--c${i}`, String(easeInOut(span(p, from, to))));
      });
      root.style.setProperty("--bar", String(easeInOut(span(p, 0.82, 0.92))));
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
      <section
        ref={rootRef}
        id="vision"
        aria-label={lines.join(" ")}
        className="modules-intro vision-intro relative"
        // The negative margin pulls it up over the end of the security section, so it is pinned (and fading in) while that is still pinned.
        style={{ height: `${(1 + PIN_SCREENS) * 100}svh`, marginTop: `-${(1 + SECTION_FADE_SCREENS) * 100}svh` }}
      >
        <div className="sticky top-0 h-svh w-full overflow-hidden">
          <div aria-hidden="true" className="secure-bg absolute inset-0" />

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
                      style={{ "--d": all.length > 1 ? charIndex / (all.length - 1) : 0 } as React.CSSProperties}
                    >
                      {char === " " ? "\u00A0" : char}
                    </span>
                  ))}
                </span>
              ))}
            </h2>
            <span aria-hidden="true" className="modules-intro-rule" />
          </div>

          <BusinessImpactPanel />
        </div>
      </section>
      {/* Without scripts nothing would drive the scroll effect: show the panel on a single screen. */}
      <noscript>
        <style>{`.vision-intro{height:100svh!important;margin-top:0!important}.vision-intro .secure-bg{opacity:1}.vision-intro .modules-intro-title{display:none}.vision-intro .secure-stage{opacity:1}.vision-intro .bi-card,.vision-intro .bi-results,.vision-intro .bi-arrow,.vision-intro .bi-outcome{opacity:1;transform:none}`}</style>
      </noscript>
    </>
  );
}
