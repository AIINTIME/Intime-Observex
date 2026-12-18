import { Cloud, CloudUpload, EyeOff, FileSearch, Layers, RefreshCw, Share2 } from "lucide-react";
import type { PromiseIcon } from "@/lib/security-promise";

/**
 * Icons for the security promise panel. Outline icons come from lucide-react; the solid ones in the mockup
 * (padlock, shield, monitor, database, clipboard, AI chip) are drawn here on the same 48 grid.
 * Colour comes from `currentColor`; the cut-outs (keyhole, check, pulse) use `--hole`.
 */
type SvgProps = { className?: string };

const base = { viewBox: "0 0 48 48", width: "1em", height: "1em", "aria-hidden": true, focusable: false } as const;

export function LockSolid({ className }: SvgProps) {
  return (
    <svg {...base} className={className}>
      <path d="M16 22v-6a8 8 0 0 1 16 0v6" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
      <rect x="9" y="21" width="30" height="22" rx="5" fill="currentColor" />
      <circle cx="24" cy="30.5" r="3.4" fill="var(--hole, #fff)" />
      <rect x="22.4" y="32" width="3.2" height="6.5" rx="1.6" fill="var(--hole, #fff)" />
    </svg>
  );
}

export function ShieldCheckSolid({ className }: SvgProps) {
  return (
    <svg {...base} className={className}>
      <path d="M24 3.5 40.5 9.5v13.7c0 9.6-6.8 17-16.5 21.3C14.3 40.2 7.5 32.8 7.5 23.2V9.5Z" fill="currentColor" strokeLinejoin="round" />
      <path d="m15.8 23.6 5.9 5.9 10.7-11.4" fill="none" stroke="var(--hole, #fff)" strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function MonitorPulse({ className }: SvgProps) {
  return (
    <svg {...base} className={className}>
      <rect x="4" y="6" width="40" height="27" rx="3.5" fill="currentColor" />
      <path d="M9.5 20.5h7l3-6.5 5 13 3.5-6.5h10.5" fill="none" stroke="var(--hole, #fff)" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="21" y="33" width="6" height="6" fill="currentColor" />
      <rect x="13" y="38.5" width="22" height="3.8" rx="1.9" fill="currentColor" />
    </svg>
  );
}

export function DatabaseSolid({ className }: SvgProps) {
  return (
    <svg {...base} className={className}>
      <path d="M7 10v28c0 3.6 7.6 6.5 17 6.5s17-2.9 17-6.5V10Z" fill="currentColor" />
      <ellipse cx="24" cy="10" rx="17" ry="6.5" fill="currentColor" />
      <path d="M7 17.5c0 3.6 7.6 6.5 17 6.5s17-2.9 17-6.5M7 27c0 3.6 7.6 6.5 17 6.5s17-2.9 17-6.5" fill="none" stroke="var(--hole, #fff)" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

export function ClipboardCheckSolid({ className }: SvgProps) {
  return (
    <svg {...base} className={className}>
      <rect x="8" y="7" width="32" height="37" rx="5" fill="currentColor" />
      <rect x="16" y="3.5" width="16" height="9" rx="3" fill="currentColor" stroke="var(--hole, #fff)" strokeWidth="2.2" />
      <path d="m16 27.5 5.6 5.6L32.5 21" fill="none" stroke="var(--hole, #fff)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function AiChip({ className }: SvgProps) {
  return (
    <svg {...base} className={className}>
      <rect x="11" y="11" width="26" height="26" rx="5" fill="none" stroke="currentColor" strokeWidth="3.2" />
      <path
        d="M17.5 4v7M24 4v7M30.5 4v7M17.5 37v7M24 37v7M30.5 37v7M4 17.5h7M4 24h7M4 30.5h7M37 17.5h7M37 24h7M37 30.5h7"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <text x="24" y="29.4" textAnchor="middle" fontSize="15" fontWeight="800" fill="currentColor" style={{ fontFamily: "inherit" }}>
        AI
      </text>
    </svg>
  );
}

/** Large outline shield with a solid padlock, used beside the panel title. */
export function ShieldLockOutline({ className }: SvgProps) {
  return (
    <svg viewBox="0 0 90 101" className={className} aria-hidden="true" focusable="false">
      <path
        d="M45 4.5 83 18v33.5c0 21-15.5 36.5-38 45C22.5 88 7 72.5 7 51.5V18Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="7"
        strokeLinejoin="round"
      />
      <path d="M36 50v-6.5a9 9 0 0 1 18 0V50" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" />
      <rect x="30" y="48" width="30" height="24" rx="5" fill="currentColor" />
      <circle cx="45" cy="57.5" r="3.6" fill="#fff" />
      <rect x="43.3" y="59" width="3.4" height="7" rx="1.7" fill="#fff" />
    </svg>
  );
}

const lucideProps = { strokeWidth: 2.1, absoluteStrokeWidth: false, "aria-hidden": true, focusable: false } as const;

/** Maps an icon name from lib/security-promise.ts to its drawing. Sized by the parent's font-size. */
export function PromiseGlyph({ name, className }: { name: PromiseIcon; className?: string }) {
  switch (name) {
    case "lock":
      return <LockSolid className={className} />;
    case "shield":
      return <ShieldCheckSolid className={className} />;
    case "database":
      return <DatabaseSolid className={className} />;
    case "monitor":
      return <MonitorPulse className={className} />;
    case "clipboard":
      return <ClipboardCheckSolid className={className} />;
    case "ai":
      return <AiChip className={className} />;
    case "privacy":
      return <EyeOff className={className} width="1em" height="1em" {...lucideProps} />;
    case "protocols":
      return <Share2 className={className} width="1em" height="1em" {...lucideProps} />;
    case "layers":
      return <Layers className={className} width="1em" height="1em" {...lucideProps} />;
    case "refresh":
      return <RefreshCw className={className} width="1em" height="1em" {...lucideProps} />;
    case "audit":
      return <FileSearch className={className} width="1em" height="1em" {...lucideProps} />;
    case "cloud":
      return <CloudUpload className={className} width="1em" height="1em" {...lucideProps} />;
    default:
      return <Cloud className={className} width="1em" height="1em" {...lucideProps} />;
  }
}

/** The big shield in the middle of the panel, with its glow and broken rings. Drawn on a 440 square. */
export function PromiseHeroShield({ className }: SvgProps) {
  const shield = "M116.5 0 233 42v93c0 70-53 110-116.5 132C53 245 0 205 0 135V42Z";
  return (
    <svg viewBox="0 0 440 440" className={className} aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="sp-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#e4f0fc" />
          <stop offset="0.62" stopColor="#edf5fd" stopOpacity="0.85" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="sp-shield" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#2b66b4" />
          <stop offset="0.5" stopColor="#15407f" />
          <stop offset="1" stopColor="#09214f" />
        </linearGradient>
        <filter id="sp-drop" x="-30%" y="-30%" width="160%" height="170%">
          <feDropShadow dx="0" dy="14" stdDeviation="12" floodColor="#0a2459" floodOpacity="0.28" />
        </filter>
      </defs>
      <circle cx="220" cy="220" r="214" fill="url(#sp-glow)" />
      {/* Broken rings: the outer set turns clockwise, the inner set anticlockwise (see .sp-ring in globals.css). */}
      <g fill="none" strokeLinecap="round">
        <g className="sp-ring sp-ring-out">
          <circle cx="220" cy="220" r="213" stroke="#d3e6f8" strokeWidth="1.6" strokeDasharray="120 14 40 20 210 16 70 22 150 12 50 18 180 14" transform="rotate(-20 220 220)" />
          <circle cx="220" cy="220" r="199" stroke="#c7def5" strokeWidth="2" strokeDasharray="260 12 24 12 300 16 90 14 230 14" transform="rotate(35 220 220)" />
          {/* Heavier arcs: top to upper right, and lower left */}
          <circle cx="220" cy="220" r="205" stroke="#a9d2f6" strokeWidth="9" strokeDasharray="250 1038" transform="rotate(-92 220 220)" />
          <circle cx="220" cy="220" r="205" stroke="#b9dbf8" strokeWidth="7" strokeDasharray="170 1118" transform="rotate(100 220 220)" />
        </g>
        <g className="sp-ring sp-ring-in">
          <circle cx="220" cy="220" r="181" stroke="#dcebfa" strokeWidth="1.6" strokeDasharray="200 10 60 12 160 20 260 12 120 14" transform="rotate(110 220 220)" />
          <circle cx="220" cy="220" r="165" stroke="#e5f0fb" strokeWidth="1.4" strokeDasharray="90 12 200 16 130 10 190 14 100 12" transform="rotate(200 220 220)" />
          <circle cx="220" cy="220" r="190" stroke="#c4e0f9" strokeWidth="5" strokeDasharray="90 1104" transform="rotate(-18 220 220)" />
          <circle cx="220" cy="220" r="171" stroke="#a9d2f6" strokeWidth="6" strokeDasharray="140 934" transform="rotate(120 220 220)" />
        </g>
      </g>
      <g transform="translate(103.5 95.5)">
        <g filter="url(#sp-drop)">
          <path d={shield} fill="url(#sp-shield)" />
        </g>
        <path d={shield} fill="none" stroke="#fff" strokeOpacity="0.92" strokeWidth="3.4" strokeLinejoin="round" transform="translate(11.650 13.350) scale(0.9)" />
        <path d="M93 134v-20a24 24 0 0 1 48 0v20" fill="none" stroke="#fff" strokeWidth="14" strokeLinecap="round" />
        <rect x="77" y="130" width="80" height="60" rx="13" fill="#fff" />
        <circle cx="117" cy="153" r="8.5" fill="#12397a" />
        <rect x="112.8" y="157" width="8.4" height="19" rx="4.2" fill="#12397a" />
      </g>
    </svg>
  );
}
