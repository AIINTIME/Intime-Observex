import { ArrowDown, ArrowRight, ArrowUpRight, CircleX, ShieldCheck } from "lucide-react";
import type { ImpactIcon } from "@/lib/business-impact";

/**
 * Icons and factory drawings for the business impact panel. The arrows, shield and circled cross come from lucide-react;
 * the solid ones in the mockup (bars, gear, coins, clock, target, factories) are drawn here.
 * Colour comes from `currentColor` unless noted; cut-outs use `--hole`.
 */
type SvgProps = { className?: string };
const hidden = { "aria-hidden": true, focusable: false } as const;

/** Rising bars with a trend arrow: the header mark and the first result row. */
export function ChartUp({ className }: SvgProps) {
  return (
    <svg viewBox="0 0 92 88" width="1em" height="1em" className={className} {...hidden}>
      <defs>
        <linearGradient id="chart-bars" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#1f82c9" />
          <stop offset="1" stopColor="#0a478a" />
        </linearGradient>
      </defs>
      <g fill="url(#chart-bars)">
        <rect x="2" y="68" width="17.5" height="20" rx="1" />
        <rect x="27" y="54.5" width="16.5" height="33.5" rx="1" />
        <rect x="51" y="49" width="16.5" height="39" rx="1" />
        <rect x="74" y="33" width="18" height="55" rx="1" />
      </g>
      <path d="M2 59 32 31l13.5 8L82 8" fill="none" stroke="#0d4a8a" strokeWidth="6.5" strokeLinejoin="miter" />
      <path d="M90 0 70 4.5l16.5 16.5Z" fill="#0d4a8a" />
    </svg>
  );
}

function GearSolid({ className }: SvgProps) {
  return (
    <svg viewBox="0 0 48 48" width="1em" height="1em" className={className} {...hidden}>
      <g fill="currentColor">
        <circle cx="24" cy="24" r="15" />
        {[0, 45, 90, 135].map((a) => (
          <rect key={a} x="19.5" y="2" width="9" height="44" rx="2.5" transform={`rotate(${a} 24 24)`} />
        ))}
      </g>
      <circle cx="24" cy="24" r="7" fill="var(--hole, #fff)" />
    </svg>
  );
}

function CoinsSolid({ className }: SvgProps) {
  const disc = (cx: number, y: number) => (
    <g key={`${cx}-${y}`}>
      <path d={`M${cx - 13} ${y}v5a13 5 0 0 0 26 0v-5Z`} fill="currentColor" />
      <ellipse cx={cx} cy={y} rx="13" ry="5" fill="currentColor" stroke="var(--hole, #fff)" strokeWidth="1.6" />
    </g>
  );
  return (
    <svg viewBox="0 0 48 48" width="1em" height="1em" className={className} {...hidden}>
      {disc(14, 41)}
      {disc(14, 34)}
      {disc(14, 27)}
      {disc(33, 33)}
      {disc(33, 26)}
      {disc(33, 19)}
      {disc(33, 12)}
    </svg>
  );
}

function ClockRing({ className }: SvgProps) {
  return (
    <svg viewBox="0 0 48 48" width="1em" height="1em" className={className} {...hidden}>
      <circle cx="24" cy="25" r="19" fill="none" stroke="currentColor" strokeWidth="4.2" />
      <path d="M24 24.5V13M24 3.5V6.5" fill="none" stroke="currentColor" strokeWidth="4.2" strokeLinecap="round" />
      <circle cx="24" cy="25" r="3" fill="currentColor" />
    </svg>
  );
}

/** White bullseye with an arrow in it, for the outcome bar. Drawn on a 104 x 102 grid. */
export function TargetArrow({ className }: SvgProps) {
  return (
    <svg viewBox="0 0 104 102" width="1em" height="1em" className={className} {...hidden}>
      <g fill="none" stroke="currentColor">
        <circle cx="48" cy="55" r="43" strokeWidth="11" />
        <circle cx="48" cy="55" r="24" strokeWidth="10" />
      </g>
      <circle cx="48" cy="55" r="10" fill="currentColor" />
      <path d="M50 53 86 17" fill="none" stroke="#14497f" strokeWidth="14" strokeLinecap="round" />
      <path d="M50 53 86 17" fill="none" stroke="currentColor" strokeWidth="7" strokeLinecap="round" />
      <path d="M80 23 82 6l8 8 13-3-12 18Z" fill="currentColor" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
    </svg>
  );
}

/** Filled circle with a white tick: the "after" list and the outcome list. Uses `--hole` for the tick. */
export function CheckDisc({ className }: SvgProps) {
  return (
    <svg viewBox="0 0 24 24" width="1em" height="1em" className={className} {...hidden}>
      <circle cx="12" cy="12" r="12" fill="currentColor" />
      <path d="m6.8 12.4 3.6 3.6 6.9-7.3" fill="none" stroke="var(--hole, #fff)" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function CrossCircle({ className }: SvgProps) {
  return <CircleX className={className} width="1em" height="1em" strokeWidth={1.7} {...hidden} />;
}

export function ArrowDisc({ className }: SvgProps) {
  return <ArrowRight className={className} width="1em" height="1em" strokeWidth={2.8} {...hidden} />;
}

export function TrendArrow({ dir, className }: { dir: "up" | "down"; className?: string }) {
  const Arrow = dir === "up" ? ArrowUpRight : ArrowDown;
  return <Arrow className={className} width="1em" height="1em" strokeWidth={2.6} {...hidden} />;
}

/** Maps a result row's icon name to its drawing. Sized by the parent's font-size. */
export function ImpactGlyph({ name, className }: { name: ImpactIcon; className?: string }) {
  switch (name) {
    case "efficiency":
      return <ChartUp className={className} />;
    case "quality":
      return <ShieldCheck className={className} width="1em" height="1em" strokeWidth={2.4} {...hidden} />;
    case "downtime":
      return <GearSolid className={className} />;
    case "cost":
      return <CoinsSolid className={className} />;
    case "resolution":
      return <ClockRing className={className} />;
  }
}

/** The factory in the "before" card: flat and grey. Drawn on a 240 x 110 grid, placed where the mockup has it. */
export function FactoryGrey({ className }: SvgProps) {
  return (
    <svg viewBox="0 0 240 110" className={className} {...hidden}>
      <g fill="#7d8ca3">
        <rect x="11.5" y="84.5" width="55.5" height="17.5" rx="1" />
        <rect x="24.5" y="71" width="42.5" height="11" rx="1" />
        <rect x="37" y="58" width="25.5" height="14" rx="1" />
        <path d="M69.5 70V19a4 4.5 0 0 1 4-4.5h22.5a4 4.5 0 0 1 4 4.5v51Z" />
        <path d="M70 74.5h44.5V98.5H70Z" />
        <path d="M107 74.5V56l5-5h32l5 5v18.5Z" />
        <path d="M140.5 71h53.5v27.5h-53.5Z" />
        <rect x="160" y="30" width="12.5" height="42" rx="1.5" />
        <rect x="158" y="30" width="16.5" height="5" rx="1" />
        <path d="M194 58.5h24a1.5 1.5 0 0 1 1.5 1.5v38.5H194Z" />
        <path d="M166 34V26q0-12 9.5-12T185 26v44" fill="none" stroke="#7d8ca3" strokeWidth="4.5" />
      </g>
      <g fill="#6a7a93">
        <rect x="69.5" y="14.5" width="30.5" height="7" rx="2" />
        <rect x="192" y="58.5" width="26" height="4.5" rx="1" />
      </g>
      <g fill="#eef3f9">
        <path d="M81.7 70V28a2.8 2.8 0 0 1 5.5 0v42Z" />
        <rect x="44" y="65" width="10" height="4.5" rx="0.7" />
        <rect x="116.5" y="59.5" width="5" height="5" />
        <rect x="126.5" y="59.5" width="5" height="5" />
        <rect x="136" y="59.5" width="5.5" height="5" />
        <rect x="114.5" y="76.5" width="26.5" height="22" />
        <rect x="156" y="80" width="10" height="9" rx="1" />
        <rect x="174" y="81" width="10" height="8" rx="1" />
        <rect x="201" y="75" width="9" height="12" rx="1" />
      </g>
    </svg>
  );
}

/** The factory in the "after" card: blue, with a tick badge. Drawn on a 220 x 115 grid, placed where the mockup has it. */
export function FactoryBlue({ className }: SvgProps) {
  return (
    <svg viewBox="0 0 220 115" className={className} {...hidden}>
      <defs>
        <linearGradient id="factory-blue" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#2b92da" />
          <stop offset="1" stopColor="#0e69b8" />
        </linearGradient>
        <linearGradient id="factory-badge" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#0f95e6" />
          <stop offset="1" stopColor="#0a63b8" />
        </linearGradient>
      </defs>
      <g fill="url(#factory-blue)">
        <path d="M16.5 97.8V60L44.5 44v17.5L65.8 44.5v17L72.5 59v38.8Z" />
        <rect x="78" y="15" width="18" height="83" />
        <rect x="76" y="15" width="21" height="6" />
        <rect x="114" y="9" width="13" height="58" />
        <path d="M96 97.8V60l26-11v10l22-12.5v51.3Z" />
        <rect x="146" y="41.5" width="19" height="14" rx="1" />
      </g>
      <g fill="#fff">
        <rect x="31.5" y="71.5" width="9.5" height="8" rx="1" />
        <rect x="49.5" y="71.5" width="10" height="8" rx="1" />
        <rect x="99" y="76" width="10.5" height="8" rx="1" />
        <rect x="112" y="76" width="10.5" height="8" rx="1" />
      </g>
      <circle cx="165" cy="79" r="30" fill="#fff" />
      <circle cx="165" cy="79" r="27.5" fill="url(#factory-badge)" />
      <path d="m151 76 11.5 13.5L182 68" fill="none" stroke="#fff" strokeWidth="7.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
