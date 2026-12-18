import { ArrowDisc, ChartUp, CheckDisc, CrossCircle, FactoryBlue, FactoryGrey, ImpactGlyph, TargetArrow, TrendArrow } from "@/components/site/ImpactIcons";
import { orbitronHeading } from "@/components/site/fonts";
import { businessImpact } from "@/lib/business-impact";

const cardStyle = (n: number) => ({ "--c": `var(--c${n}, 0)` }) as React.CSSProperties;

/**
 * "Client Business Impact with AI Vision": the panel that arrives after the "How businesses transformed with vision" heading.
 * Laid out on the 1672 x 941 mockup, in mockup pixels times --u (see .bi-* in globals.css). Each block arrives on its own
 * scroll progress: --c0 (before), --c1 (arrow), --c2 (after), --c3 (results), --bar (outcome bar). They are set by VisionIntro.
 */
export function BusinessImpactPanel() {
  const { title, subtitle, before, after, results, outcome } = businessImpact;
  const [outcomeA, outcomeB] = outcome.title.split("\n");
  return (
    <div className="secure-stage">
      <div aria-hidden="true" className="bi-bg">
        <svg className="bi-wave bi-wave-top" viewBox="0 0 300 200" preserveAspectRatio="none" focusable="false">
          <defs>
            <linearGradient id="bi-wave-a" x1="0" y1="1" x2="1" y2="0">
              <stop offset="0" stopColor="#f2f8fe" />
              <stop offset="0.6" stopColor="#d4e7fb" />
              <stop offset="1" stopColor="#a9d0f7" />
            </linearGradient>
          </defs>
          <path d="M40 200C130 172 235 108 300 0V200Z" fill="url(#bi-wave-a)" />
          <path d="M40 200C130 172 235 108 300 0" fill="none" stroke="#bcd9f7" strokeWidth="1.500" />
        </svg>
        <svg className="bi-wave bi-wave-bottom" viewBox="0 0 400 120" preserveAspectRatio="none" focusable="false">
          <defs>
            <linearGradient id="bi-wave-c" x1="0" y1="1" x2="1" y2="0">
              <stop offset="0" stopColor="#7db9f1" />
              <stop offset="1" stopColor="#e6f1fc" />
            </linearGradient>
          </defs>
          <path d="M0 24C60 78 170 112 400 120H0Z" fill="url(#bi-wave-c)" />
        </svg>
      </div>

      <div className="bi-frame">
        <div className="bi-canvas">
          <header className="bi-head">
            <ChartUp className="bi-head-icon" />
            <span className="bi-head-rule" aria-hidden="true" />
            <div className="bi-head-text">
              <h3 className={`${orbitronHeading.className} bi-title`}>{title}</h3>
              <p className="bi-sub">{subtitle}</p>
            </div>
          </header>

          <section className="bi-card bi-before" style={cardStyle(0)}>
            <h4 className="bi-card-head">{before.title}</h4>
            <div className="bi-art" aria-hidden="true">
              <FactoryGrey className="bi-factory bi-factory-grey" />
            </div>
            <ul className="bi-list">
              {before.items.map((item) => (
                <li key={item}>
                  <CrossCircle className="bi-mark" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>

          <span className="bi-arrow" aria-hidden="true" style={cardStyle(1)}>
            <ArrowDisc className="bi-arrow-glyph" />
          </span>

          <section className="bi-card bi-after" style={cardStyle(2)}>
            <h4 className="bi-card-head">{after.title}</h4>
            <div className="bi-art" aria-hidden="true">
              <FactoryBlue className="bi-factory bi-factory-blue" />
            </div>
            <ul className="bi-list">
              {after.items.map((item) => (
                <li key={item}>
                  <CheckDisc className="bi-mark" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="bi-results" style={cardStyle(3)}>
            <h4 className="bi-results-head">{results.title}</h4>
            <ul className="bi-rows">
              {results.rows.map((row) => (
                <li key={row.title}>
                  <span className="bi-icon-tile" aria-hidden="true">
                    <ImpactGlyph name={row.icon} className="bi-row-glyph" />
                  </span>
                  <div className="bi-row-text">
                    <h5>{row.title}</h5>
                    <p>{row.body}</p>
                  </div>
                  <span className="bi-pill">
                    <TrendArrow dir={row.dir} className="bi-pill-arrow" />
                    <span className="sr-only">{row.dir === "up" ? "Up " : "Down "}</span>
                    {row.value}
                  </span>
                </li>
              ))}
            </ul>
          </section>

          <section className="bi-outcome">
            <TargetArrow className="bi-target" />
            <h4 className="bi-outcome-title">
              {outcomeA} <br className="bi-br" />
              {outcomeB}
            </h4>
            <span className="bi-outcome-rule" aria-hidden="true" />
            <ul className="bi-outcome-list">
              {outcome.items.map((item) => (
                <li key={item}>
                  <CheckDisc className="bi-outcome-mark" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
