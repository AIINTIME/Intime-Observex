import Image from "next/image";
import { ArrowRight, CalendarDays, Headset, Layers, Rocket } from "lucide-react";
import { CtaMotion } from "@/components/site/CtaMotion";
import { Typed } from "@/components/site/Typed";
import { ctaSection } from "@/lib/cta-section";

const featureIcon = {
  rocket: <Rocket className="cta-feature-glyph" fill="currentColor" strokeWidth={1.5} aria-hidden="true" />,
  layers: <Layers className="cta-feature-glyph" fill="currentColor" fillOpacity={0.75} strokeWidth={2} aria-hidden="true" />,
  // Solid rising bars: lucide only has outline charts, so these three are drawn.
  bars: (
    <svg viewBox="0 0 24 24" className="cta-feature-glyph" fill="currentColor" aria-hidden="true" focusable="false">
      <rect x="2.5" y="12.5" width="5" height="8" rx="0.6" />
      <rect x="9.5" y="8" width="5" height="12.5" rx="0.6" />
      <rect x="16.5" y="3" width="5" height="17.5" rx="0.6" />
    </svg>
  ),
} as const;

/**
 * "Bring AI Vision to Your Operations": the closing call to action, right after the Client Business Impact panel.
 * Laid out on the 1920 x 819 mockup, in mockup pixels times --u (see .cta-* in globals.css). The picture is the mockup's own
 * artwork with the left-hand copy painted out (scripts/clean-cta-art.mjs); the copy, icons and buttons are live.
 */
export function CtaSection() {
  const { eyebrow, title, lead, features, primary, secondary } = ctaSection;
  return (
    <section id={ctaSection.id} aria-labelledby="cta-heading" className="cta-section surface-dark" data-reveal="pending">
      <CtaMotion targetId={ctaSection.id} />
      <div aria-hidden="true" className="cta-backdrop">
        <Image src="/cta/ai-vision-bg.webp" alt="" fill sizes="480px" quality={75} />
      </div>

      <div className="cta-frame">
        <div className="cta-canvas">
          <div className="cta-art">
            <Image src="/cta/ai-vision-bg.webp" alt="" fill sizes="100vw" quality={90} priority={false} />
          </div>
          <span aria-hidden="true" className="cta-scan" />
          <p className="sr-only">{ctaSection.artDescription}</p>

          <p className="cta-eyebrow">
            <Typed
              cps={140}
              parts={[{ text: eyebrow.accent, className: "cta-eyebrow-accent" }, { text: ` ${eyebrow.rest}` }]}
            />
            <span aria-hidden="true" className="cta-eyebrow-rule" />
          </p>

          <h2 id="cta-heading" className="cta-title">
            <Typed
              cps={110}
              parts={[
                { text: `${title.before} ` },
                { text: title.accent, className: "cta-accent" },
                { text: ` ${title.after}` },
                { br: true },
                { text: title.second },
              ]}
            />
          </h2>

          <p className="cta-lead">
            <Typed cps={240} parts={[{ text: lead[0] }, { br: true, className: "cta-lead-br" }, { text: ` ${lead[1]}` }]} />
          </p>

          <ul className="cta-features">
            {features.map((feature) => (
              <li key={feature.icon} className="cta-feature">
                <span className="cta-feature-disc" aria-hidden="true">
                  {featureIcon[feature.icon]}
                </span>
                <span className="cta-feature-text">
                  <Typed
                    cps={130}
                    parts={[{ text: `${feature.lines[0]} ` }, { br: true, className: "cta-feature-br" }, { text: feature.lines[1] }]}
                  />
                </span>
              </li>
            ))}
          </ul>

          <div className="cta-actions">
            <a href={primary.href} className="cta-btn cta-btn-primary">
              <CalendarDays className="cta-btn-icon" strokeWidth={1.9} aria-hidden="true" />
              <span>
                <Typed cps={110} parts={[{ text: primary.label }]} />
              </span>
              <ArrowRight className="cta-btn-arrow" strokeWidth={1.9} aria-hidden="true" />
            </a>
            <a href={secondary.href} className="cta-btn cta-btn-secondary">
              <Headset className="cta-btn-icon" strokeWidth={1.7} aria-hidden="true" />
              <span>
                <Typed cps={110} parts={[{ text: secondary.label }]} />
              </span>
            </a>
          </div>
        </div>
      </div>
      {/* Without scripts nothing would lift the hold on the entrance: show everything at once. */}
      <noscript>
        <style>{`.cta-section[data-reveal="pending"] *{opacity:1!important;animation:none!important}.cta-ch{visibility:visible!important}`}</style>
      </noscript>
    </section>
  );
}
