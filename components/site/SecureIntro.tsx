"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import { orbitronHeading } from "@/components/site/fonts";
import { PromiseGlyph, PromiseHeroShield, ShieldLockOutline } from "@/components/site/SecurityIcons";
import { SecurityDetailModal } from "@/components/site/SecurityDetailModal";
import { content } from "@/lib/content";
import { easeInOut, SECTION_FADE_SCREENS, span } from "@/lib/scroll-math";
import { type PromiseCard, securityPromise } from "@/lib/security-promise";

/** Scroll distance the section is pinned for, as a multiple of the screen height. The first screen is the fade-in over the modules. */
const PIN_SCREENS = 6;
/**
 * Extra screens the section stays pinned after its bottom bar has arrived. "How businesses transformed with vision" fades in
 * over this stretch, so the panel has to still be on screen (not scrolled away) underneath it.
 */
const HOLD_SCREENS = 1;

/** Text with "\n" turned into a line break that only applies on wide screens (see .sp-br in globals.css). */
function Lines({ text }: { text: string }) {
  const parts = text.split("\n");
  return (
    <>
      {parts.map((part, i) => (
        <Fragment key={part}>
          {i > 0 && <br className="sp-br" />}
          {i > 0 && " "}
          {part}
        </Fragment>
      ))}
    </>
  );
}

/**
 * Traces from the shield to the eight cards, on the same 1672 x 941 canvas as the panel. Each line draws itself as its card
 * arrives (--c), then a pulse of light keeps travelling from the core out to the card. The end points are the middle of each
 * card's inner edge, including the sideways shift that bends the columns round the circle (--arc in globals.css).
 */
const CORE = { x: 836, y: 455 };
const CARD_ROW_Y = [259.5, 396.5, 533.5, 670.5];
const LEFT_EDGE_X = [655, 611, 611, 685];
const RIGHT_EDGE_X = [1017, 1061, 1061, 987];

function CoreLinks() {
  const links = CARD_ROW_Y.flatMap((y, row) => [
    { n: row * 2, x: LEFT_EDGE_X[row] ?? 0, y, dir: -1 },
    { n: row * 2 + 1, x: RIGHT_EDGE_X[row] ?? 0, y, dir: 1 },
  ]);
  return (
    <svg className="sp-links" viewBox="0 0 1672 941" aria-hidden="true" focusable="false">
      {links.map(({ n, x, y, dir }) => {
        // Leaves the core level, arrives at the card level: an S bend, like a circuit trace.
        const d = `M${CORE.x} ${CORE.y}C${CORE.x + dir * 140} ${CORE.y} ${x - dir * 120} ${y} ${x} ${y}`;
        const style = { "--c": `var(--c${n}, 0)`, "--i": n } as React.CSSProperties;
        return (
          <g key={n} style={style}>
            <path className="sp-link" d={d} pathLength={1} />
            <path className="sp-link-pulse" d={d} pathLength={100} />
            <circle className="sp-link-node" cx={x} cy={y} r={6.5} />
          </g>
        );
      })}
    </svg>
  );
}

/** Cards arrive row by row, left then right, so a card's place in that order is `row * 2 + side`. */
function CardList({
  cards,
  side,
  className,
  onOpen,
}: {
  cards: readonly PromiseCard[];
  side: 0 | 1;
  className: string;
  onOpen: (card: PromiseCard) => void;
}) {
  return (
    <ul className={`sp-col ${className}`}>
      {cards.map((card, row) => {
        const n = row * 2 + side;
        return (
          <li key={card.title} className="sp-card" data-n={n} style={{ "--c": `var(--c${n}, 0)`, order: n } as React.CSSProperties}>
            {/* Stretched over the whole card, so the card is one big button without changing its layout. */}
            <button type="button" className="sp-card-hit" aria-haspopup="dialog" onClick={() => onOpen(card)}>
              <span className="sr-only">{card.title}: show details</span>
            </button>
            <span className="sp-tile" aria-hidden="true">
              <PromiseGlyph name={card.icon} className="sp-glyph" />
            </span>
            <div className="sp-text">
              <h4>{card.title}</h4>
              <p>
                <Lines text={card.body} />
              </p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

/**
 * "How secure we are": pins to the screen while you scroll, the same way the modules intro does.
 * The heading rises letter by letter (navy to cyan) and a cyan rule draws under it. It then lifts away and fades out,
 * and the "Our Security & Protocols Promise" panel arrives: header and shield first, then the eight cards one by one,
 * then the bottom bar. All of it is driven by scroll position through CSS variables
 * (--r0.., --rule, --exit, --stage, --c0..c7, --bar), so React never re-renders on scroll. See globals.css (.secure-*, .sp-*).
 * The heading classes (.modules-intro-*) are shared with the modules intro.
 */
export function SecureIntro() {
  const rootRef = useRef<HTMLElement>(null);
  const { lines } = content.secureIntro;
  const { title, subtitle, left, right, bar } = securityPromise;
  const cardCount = left.length + right.length;
  const [openCard, setOpenCard] = useState<PromiseCard | null>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const cardEls = Array.from(root.querySelectorAll<HTMLElement>(".sp-card"));
    let raf = 0;
    const update = () => {
      raf = 0;
      const rect = root.getBoundingClientRect();
      // Scroll position as a share of the pinned stretch, 0 when the section reaches the top, 1 when it lets go.
      const screens = Math.max(0, -rect.top / Math.max(1, window.innerHeight));
      const p = Math.min(1, screens / PIN_SCREENS);
      // Once the next section starts fading in over this one, the cards beneath it stop taking clicks.
      root.toggleAttribute("data-leaving", screens > PIN_SCREENS);

      // 0 - 0.17 backdrop fades in over the module view (it stays pinned, it does not scroll away)
      // 0.16 - 0.46 heading arrives | 0.40 - 0.48 rule draws | 0.52 - 0.60 heading lifts away and fades
      // 0.56 - 0.64 panel header and shield appear | 0.60 - 0.89 the cards arrive one by one | 0.84 - 0.93 the bottom bar rises in.
      root.style.setProperty("--bg", String(easeInOut(span(p, 0, 0.17))));
      lines.forEach((_, i) => {
        root.style.setProperty(`--r${i}`, String(span(p, 0.16 + i * 0.06, 0.34 + i * 0.06)));
      });
      root.style.setProperty("--rule", String(easeInOut(span(p, 0.4, 0.48))));
      root.style.setProperty("--exit", String(easeInOut(span(p, 0.52, 0.6))));
      root.style.setProperty("--stage", String(easeInOut(span(p, 0.56, 0.64))));
      for (let i = 0; i < cardCount; i++) {
        const c = easeInOut(span(p, 0.6 + i * 0.035, 0.68 + i * 0.035));
        root.style.setProperty(`--c${i}`, String(c));
        // A card takes clicks once it has mostly arrived, so the invisible ones do not block what is underneath.
        const el = cardEls.find((e) => e.dataset.n === String(i));
        if (el) el.toggleAttribute("data-live", c > 0.7);
      }
      root.style.setProperty("--bar", String(easeInOut(span(p, 0.84, 0.93))));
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
  }, [lines, cardCount]);

  return (
    <>
      <section
        ref={rootRef}
        id="secure"
        aria-label="How secure we are"
        className="modules-intro secure-intro relative"
        // The negative margin pulls it up over the end of the module view, so it is pinned (and fading in) while the modules are still pinned.
        style={{ height: `${(1 + PIN_SCREENS + HOLD_SCREENS) * 100}svh`, marginTop: `-${(1 + SECTION_FADE_SCREENS) * 100}svh` }}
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

          <div className="secure-stage">
            <div aria-hidden="true" className="sp-bg">
              <svg className="sp-wave sp-wave-top" viewBox="0 0 300 200" preserveAspectRatio="none" focusable="false">
                <path d="M118 0C150 70 215 100 300 92V0Z" fill="#eaf3fd" />
                <path d="M40 0C112 28 150 92 213 128 251 150 276 150 300 148V92C215 100 150 70 118 0Z" fill="#dcebfb" opacity="0.85" />
                <path d="M118 0C150 70 215 100 300 92" fill="none" stroke="#c4def8" strokeWidth="2" />
              </svg>
              <svg className="sp-wave sp-wave-bottom" viewBox="0 0 120 120" preserveAspectRatio="none" focusable="false">
                <path d="M0 18C34 52 66 98 120 120H0Z" fill="#e3effc" />
                <path d="M0 18C34 52 66 98 120 120" fill="none" stroke="#c4def8" strokeWidth="2" />
              </svg>
            </div>

            <div className="sp-frame">
              <div className="sp-canvas">
                <header className="sp-head">
                  <ShieldLockOutline className="sp-head-icon" />
                  <span className="sp-head-rule" aria-hidden="true" />
                  <div className="sp-head-text">
                    <h3 className={`${orbitronHeading.className} sp-title`}>{title}</h3>
                    <p className="sp-sub">{subtitle}</p>
                  </div>
                </header>

                <CoreLinks />

                <div className="sp-cards">
                  <CardList cards={left} side={0} className="sp-col-left" onOpen={setOpenCard} />
                  <CardList cards={right} side={1} className="sp-col-right" onOpen={setOpenCard} />
                </div>

                <div className="sp-center" aria-hidden="true">
                  <PromiseHeroShield className="sp-hero" />
                </div>

                <ul className="sp-bar">
                  {bar.map((item) => (
                    <li key={item.label}>
                      <PromiseGlyph name={item.icon} className="sp-bar-glyph" />
                      <span>
                        <Lines text={item.label} />
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
        <SecurityDetailModal card={openCard} onClose={() => setOpenCard(null)} />
      </section>
      {/* Without scripts nothing would drive the scroll effect: drop the pinned height and show everything. */}
      <noscript>
        <style>{`.secure-intro{height:auto!important;margin-top:0!important}.secure-intro>div{position:static;height:auto;overflow:visible}.secure-intro .secure-bg{display:none}.secure-intro .modules-intro-title{display:none}.secure-intro .secure-stage{position:relative;height:100svh;opacity:1}.secure-intro .sp-card,.secure-intro .sp-bar{opacity:1;transform:none}`}</style>
      </noscript>
    </>
  );
}
