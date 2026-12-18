import { Layers, ShieldCheck, Zap } from "lucide-react";
import { FooterSubscribe } from "@/components/site/FooterSubscribe";
import { footerSection } from "@/lib/footer-section";

const badgeIcon = {
  shield: <ShieldCheck className="ft-badge-icon" strokeWidth={1.8} aria-hidden="true" />,
  bolt: <Zap className="ft-badge-icon" strokeWidth={1.8} fill="currentColor" fillOpacity={0.9} aria-hidden="true" />,
  layers: <Layers className="ft-badge-icon" strokeWidth={1.8} fill="currentColor" fillOpacity={0.6} aria-hidden="true" />,
} as const;

/** The eye inside four scan corners that sits beside the wordmark. */
function EyeMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 80" className={className} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="ft-eye" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#7fdcff" />
          <stop offset="1" stopColor="#1ea6ea" />
        </linearGradient>
      </defs>
      <g fill="none" stroke="#3cbcf4" strokeWidth="6.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 24V12A9 9 0 0 1 12 3H24" />
        <path d="M76 3H88A9 9 0 0 1 97 12V24" />
        <path d="M97 56V68A9 9 0 0 1 88 77H76" />
        <path d="M24 77H12A9 9 0 0 1 3 68V56" />
      </g>
      <path d="M12 40C26 22 40 15 50 15S74 22 88 40C74 58 60 65 50 65S26 58 12 40Z" fill="url(#ft-eye)" />
      <circle cx="50" cy="40" r="15" fill="#0b3a6d" />
      <circle cx="50" cy="40" r="9" fill="#7fdcff" />
    </svg>
  );
}

/**
 * Site footer, laid out on the 1920 x 643 top of the mockup in mockup pixels times --u (see .ft-* in globals.css): wordmark, three
 * link columns and the "Stay Updated" field above the glowing wave. Used by the home page and the legal pages.
 */
export function Footer() {
  const { brand, tagline, badges, columns, subscribe } = footerSection;
  return (
    <footer id={footerSection.id} className="ft surface-dark">
      <div className="ft-frame">
        <div className="ft-canvas">
          <div aria-hidden="true" className="ft-art">
            <svg viewBox="0 0 1920 643" preserveAspectRatio="none" focusable="false">
              <defs>
                <linearGradient id="ft-blob" x1="0.2" y1="0" x2="0.9" y2="1">
                  <stop offset="0" stopColor="#002a55" />
                  <stop offset="0.6" stopColor="#005ba3" />
                  <stop offset="1" stopColor="#0d7ad4" />
                </linearGradient>
                <linearGradient id="ft-wave" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0" stopColor="#17a4ec" />
                  <stop offset="0.12" stopColor="#1fd0f8" />
                  <stop offset="0.4" stopColor="#0a8fdc" />
                  <stop offset="0.64" stopColor="#1ea0ee" />
                  <stop offset="0.8" stopColor="#3cecff" />
                  <stop offset="1" stopColor="#2a9bf0" />
                </linearGradient>
                <linearGradient id="ft-wave-fill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#0e6fd0" stopOpacity="0.4" />
                  <stop offset="1" stopColor="#0e6fd0" stopOpacity="0" />
                </linearGradient>
                <radialGradient id="ft-glow-a" cx="0.5" cy="0.5" r="0.5">
                  <stop offset="0" stopColor="#0a6fd8" stopOpacity="0.5" />
                  <stop offset="1" stopColor="#0a6fd8" stopOpacity="0" />
                </radialGradient>
                <filter id="ft-soft" x="-5%" y="-50%" width="110%" height="200%">
                  <feGaussianBlur stdDeviation="5" />
                </filter>
              </defs>
              <path d="M0 0H392C330 72 262 118 178 128C104 136 44 154 0 188Z" fill="url(#ft-blob)" />
              <ellipse cx="1500" cy="560" rx="420" ry="110" fill="url(#ft-glow-a)" />
              <ellipse cx="1210" cy="580" rx="300" ry="70" fill="url(#ft-glow-a)" opacity="0.6" />
              <path
                d="M0 600C90 566 170 550 235 550C400 552 520 620 740 637C940 645 1080 540 1210 540C1330 540 1400 592 1510 592C1650 592 1780 505 1920 470V644H0Z"
                fill="url(#ft-wave-fill)"
              />
              <path
                d="M0 600C90 566 170 550 235 550C400 552 520 620 740 637C940 645 1080 540 1210 540C1330 540 1400 592 1510 592C1650 592 1780 505 1920 470"
                fill="none"
                stroke="url(#ft-wave)"
                strokeWidth="6"
                opacity="0.55"
                filter="url(#ft-soft)"
              />
              <path
                d="M0 600C90 566 170 550 235 550C400 552 520 620 740 637C940 645 1080 540 1210 540C1330 540 1400 592 1510 592C1650 592 1780 505 1920 470"
                fill="none"
                stroke="url(#ft-wave)"
                strokeWidth="2.5"
              />
            </svg>
          </div>

          <div className="ft-brand">
            <p className="ft-logo">
              <EyeMark className="ft-logo-mark" />
              <span className="ft-logo-text">
                {brand.primary} <span className="ft-logo-accent">{brand.accent}</span>
              </span>
            </p>
            <p className="ft-tagline">
              {tagline[0]} <br className="ft-br" />
              {tagline[1]} <br className="ft-br" />
              {tagline[2]}
            </p>
            <ul className="ft-badges">
              {badges.map((badge) => (
                <li key={badge.label} className="ft-badge">
                  {badgeIcon[badge.icon]}
                  <span>{badge.label}</span>
                </li>
              ))}
            </ul>
          </div>

          {columns.map((column, i) => (
            <nav key={column.title} aria-labelledby={`ft-col-${i}`} className="ft-col" data-col={i}>
              <p id={`ft-col-${i}`} className="ft-col-title">
                {column.title}
              </p>
              <ul className="ft-links">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <a href={link.href}>{link.label}</a>
                  </li>
                ))}
              </ul>
            </nav>
          ))}

          <div className="ft-subscribe">
            <p className="ft-col-title">{subscribe.title}</p>
            <p className="ft-subscribe-text">
              {subscribe.body[0]} <br className="ft-br" />
              {subscribe.body[1]}
            </p>
            <FooterSubscribe />
          </div>

        </div>
      </div>
    </footer>
  );
}
