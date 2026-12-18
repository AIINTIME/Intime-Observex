"use client";

import { CalendarDays, ChevronDown, ChevronRight, Headset } from "lucide-react";
import { useState } from "react";
import { faqSection } from "@/lib/faq-section";

/** The two speech bubbles of the help card: a blue one with a question mark and a pale one with three dots. */
function Bubbles({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 210 170" className={className} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="faq-bubble-a" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#2386d2" />
          <stop offset="1" stopColor="#0f5eab" />
        </linearGradient>
        <linearGradient id="faq-bubble-b" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#dcebfd" />
          <stop offset="1" stopColor="#cde3fa" />
        </linearGradient>
      </defs>
      <path
        d="M37 5H98A34 34 0 0 1 132 39V74A34 34 0 0 1 98 108H64Q50 108 40 112L20 122Q12 124 15 116L24 100Q3 94 3 74V39A34 34 0 0 1 37 5Z"
        fill="url(#faq-bubble-a)"
      />
      <text x="68" y="78" textAnchor="middle" fontSize="74" fontWeight="800" fill="#fff" fontFamily="var(--font-inter), sans-serif">
        ?
      </text>
      <path
        d="M123 74H173A30 30 0 0 1 203 104V118A30 30 0 0 1 173 148H198L206 166Q190 160 176 148H123A30 30 0 0 1 93 118V104A30 30 0 0 1 123 74Z"
        fill="url(#faq-bubble-b)"
      />
      <g fill="#0b5da6">
        <circle cx="126" cy="114" r="7" />
        <circle cx="148" cy="114" r="7" />
        <circle cx="171" cy="114" r="7" />
      </g>
    </svg>
  );
}

/** Two soft waves along the foot of the help card. */
function Waves({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 393 90" preserveAspectRatio="none" className={className} aria-hidden="true" focusable="false">
      <path d="M0 90V62C70 40 150 20 215 24C290 28 350 50 393 38V90Z" fill="#dcecfc" />
      <path d="M0 90V74C60 64 110 56 170 66C240 78 320 80 393 56V90Z" fill="#c9e2fb" />
    </svg>
  );
}

/**
 * "Frequently Asked Questions": a help card on the left and an accordion on the right, one answer open at a time, the first
 * open to begin with. Laid out on the 1536 x 1024 mockup, in mockup pixels times --u (see .faq-* in globals.css).
 */
export function FaqSection() {
  const { pill, title, subtitle, items, help } = faqSection;
  const [open, setOpen] = useState(0);

  return (
    <section id={faqSection.id} aria-labelledby="faq-heading" className="faq-section">
      <div className="faq-frame">
        <div className="faq-canvas">
          <span className="faq-pill">{pill}</span>
          <h2 id="faq-heading" className="faq-title">
            {title}
          </h2>
          <p className="faq-sub">{subtitle}</p>

          <aside className="faq-help" aria-label={help.title}>
            <Waves className="faq-help-wave" />
            <Bubbles className="faq-help-bubbles" />
            <p className="faq-help-title">{help.title}</p>
            <p className="faq-help-text">{help.body}</p>
            <a href={help.primary.href} className="faq-btn faq-btn-primary">
              <Headset className="faq-btn-icon" strokeWidth={1.8} aria-hidden="true" />
              <span>{help.primary.label}</span>
              <ChevronRight className="faq-btn-chevron" strokeWidth={2.2} aria-hidden="true" />
            </a>
            <a href={help.secondary.href} className="faq-btn faq-btn-secondary">
              <CalendarDays className="faq-btn-icon" strokeWidth={1.8} aria-hidden="true" />
              <span>{help.secondary.label}</span>
            </a>
          </aside>

          <ul className="faq-list">
            {items.map((item, i) => {
              const isOpen = open === i;
              return (
                <li key={item.q} className="faq-item" data-open={isOpen ? "true" : "false"}>
                  <button
                    type="button"
                    id={`faq-q-${i}`}
                    className="faq-q"
                    aria-expanded={isOpen}
                    aria-controls={`faq-a-${i}`}
                    onClick={() => setOpen(isOpen ? -1 : i)}
                  >
                    <span>{item.q}</span>
                    <ChevronDown className="faq-chev" strokeWidth={2.4} aria-hidden="true" />
                  </button>
                  <div id={`faq-a-${i}`} role="region" aria-labelledby={`faq-q-${i}`} className="faq-a-wrap">
                    <div className="faq-a">
                      <p>{item.a}</p>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
