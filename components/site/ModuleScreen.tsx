"use client";

import { ChartNoAxesCombined, Droplet, Package, SearchCheck, ShieldCheck, Sprout, Tractor, TriangleAlert } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { orbitronHeading } from "@/components/site/fonts";
import { ModuleOverlay } from "@/components/site/ModuleOverlay";

/**
 * One module view: a looping video on the left and the module's text on the right, on the site's navy and cyan.
 * No frames, cards or boxes. The video slides in from the left and the text from the right, the headline and the
 * description type themselves in, and the four features follow one by one, each icon appearing as its own text starts. See globals.css (.mod-*).
 */

export type ScreenContent = {
  video: string;
  videoLabel: string;
  title: string;
  description: string;
  features: readonly { icon: string; title: string; body: string }[];
};

type IconProps = { size?: number; strokeWidth?: number; fill?: string; fillOpacity?: number };

/** Solid delivery truck. */
function TruckSolid({ size = 84 }: IconProps) {
  return (
    <svg width={size} height={size * 0.62} viewBox="0 0 84 52" fill="currentColor" aria-hidden="true">
      <rect x="2" y="3" width="49" height="36" rx="3" />
      <path d="M55 12h14c2 0 3.400.800 4.600 2.400L80 25c.8 1 1 2 1 3.200V39H55Z" />
      <path d="M60 17h9l6 8H60Z" fill="#fff" fillOpacity=".6" />
      <rect x="2" y="38" width="79" height="5" rx="2" />
      <circle cx="22" cy="43" r="7" stroke="#fff" strokeWidth="3" />
      <circle cx="67" cy="43" r="7" stroke="#fff" strokeWidth="3" />
    </svg>
  );
}

/** Solid hard hat (the icon libraries only have an outline one). */
function HardHatSolid({ size = 80 }: IconProps) {
  return (
    <svg width={size} height={size * 0.75} viewBox="0 0 80 60" fill="currentColor" aria-hidden="true">
      <path d="M7 45C7 23 21 8 40 8s33 15 33 37Z" />
      <rect x="33" y="3" width="14" height="40" rx="3" />
      <path d="M27 14v31M53 14v31" stroke="#fff" strokeOpacity=".4" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      <rect x="1" y="44" width="78" height="11" rx="5.5" />
    </svg>
  );
}

/** Solid security camera on a bracket. */
function CctvSolid({ size = 80 }: IconProps) {
  return (
    <svg width={size} height={size * 0.8} viewBox="0 0 80 64" fill="currentColor" aria-hidden="true">
      <g transform="rotate(-18 40 26)">
        <rect x="4" y="14" width="58" height="24" rx="5" />
        <rect x="58" y="17" width="12" height="18" rx="3" />
        <circle cx="20" cy="26" r="8" fill="#fff" fillOpacity=".55" />
        <circle cx="20" cy="26" r="4.5" />
        <rect x="2" y="9" width="46" height="6" rx="2" />
      </g>
      <path d="M44 42v14h14" fill="none" stroke="currentColor" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Boxes riding a conveyor belt. */
function ConveyorBoxes({ size = 78 }: IconProps) {
  return (
    <svg width={size} height={size * 0.82} viewBox="0 0 78 64" fill="none" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
      <g fill="currentColor" fillOpacity=".28">
        <rect x="28" y="5" width="22" height="16" />
        <rect x="14" y="22" width="22" height="16" />
        <rect x="42" y="22" width="22" height="16" />
      </g>
      <path d="M39 5v6M25 22v6M53 22v6" strokeWidth="2" />
      <rect x="4" y="40" width="70" height="17" rx="8.500" fill="currentColor" fillOpacity=".12" />
      {[17, 31, 45, 59].map((x) => (
        <circle key={x} cx={x} cy="48.500" r="3.200" fill="currentColor" stroke="none" />
      ))}
    </svg>
  );
}

/** A pothole: a jagged-edged crater. */
function PotholeIcon({ size = 80 }: IconProps) {
  return (
    <svg width={size} height={size * 0.75} viewBox="0 0 80 60" fill="none" stroke="currentColor" strokeWidth="4" strokeLinejoin="round" aria-hidden="true">
      <polygon points="40,5 47,16 58,8 60,21 75,21 67,31 78,40 64,44 69,56 54,50 46,57 40,48 32,57 26,48 11,53 16,40 3,34 16,27 10,14 24,19 28,6 34,15" />
      <ellipse cx="40" cy="32" rx="18" ry="10" fill="currentColor" stroke="none" fillOpacity=".85" />
    </svg>
  );
}

/** A cracked surface: branching fractures. */
function CrackIcon({ size = 80 }: IconProps) {
  return (
    <svg width={size} height={size * 0.9} viewBox="0 0 80 72" fill="none" stroke="currentColor" strokeWidth="3.600" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6 6 22 24 17 34 33 46 38 68" />
      <path d="M72 4 56 26 62 35 46 46" />
      <path d="M22 24 37 22 45 31 46 46" />
      <path d="M56 26 70 34 76 50" />
      <path d="M17 34 5 38M33 46 22 58M62 35 74 30" strokeWidth="2.800" />
    </svg>
  );
}

/** A location pin standing on a ring. */
function GeoPinIcon({ size = 80 }: IconProps) {
  return (
    <svg width={size} height={size * 0.9} viewBox="0 0 80 72" fill="none" stroke="currentColor" strokeWidth="3.800" strokeLinejoin="round" aria-hidden="true">
      <path d="M40 4C28 4 19 13 19 25c0 14 21 31 21 31s21-17 21-31C61 13 52 4 40 4Z" fill="currentColor" />
      <circle cx="40" cy="25" r="8.500" fill="#fff" stroke="none" fillOpacity=".92" />
      <path d="M26 54C15 56 8 60 8 64c0 5 14 7 32 7s32-2 32-7c0-4-7-8-18-10" />
    </svg>
  );
}

const ICONS: Record<string, React.ComponentType<IconProps>> = {
  sprout: Sprout,
  yield: ChartNoAxesCombined,
  water: Droplet,
  tractor: Tractor,
  hardhat: HardHatSolid,
  progress: ChartNoAxesCombined,
  alert: TriangleAlert,
  cctv: CctvSolid,
  package: Package,
  truck: TruckSolid,
  shield: ShieldCheck,
  insights: ChartNoAxesCombined,
  inspect: SearchCheck,
  conveyor: ConveyorBoxes,
  pothole: PotholeIcon,
  crack: CrackIcon,
  geo: GeoPinIcon,
};
/** Icon width in px where it differs from the default (the custom shapes are wider than they are tall). */
const ICON_SIZE: Record<string, number> = { hardhat: 32, cctv: 32, truck: 32, conveyor: 32, pothole: 32, crack: 30, geo: 28 };

/* ---------- Typewriter ---------- */

type Segment = { text: string; cps: number; group: number };

/**
 * Drives the typewriter from one clock. Groups type one after another; segments in the same group type together.
 * Returns, per segment, how many characters are showing and whether it is the one being typed right now.
 */
function useTypewriter(active: boolean, segments: Segment[], delay: number) {
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    if (!active) return;
    const start = performance.now();
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const id = window.setInterval(() => setElapsed(reduce ? Number.POSITIVE_INFINITY : performance.now() - start), 33);
    return () => {
      window.clearInterval(id);
      setElapsed(0);
    };
  }, [active]);

  return useMemo(() => {
    const t = active ? elapsed - delay : -1;
    const groups = Math.max(...segments.map((s) => s.group)) + 1;
    // How long each group takes: its slowest segment.
    const groupMs = Array.from({ length: groups }, (_, g) =>
      Math.max(...segments.filter((s) => s.group === g).map((s) => (s.text.length / s.cps) * 1000)),
    );
    const groupStart = groupMs.map((_, g) => groupMs.slice(0, g).reduce((a, b) => a + b + 120, 0));
    return segments.map((s) => {
      const local = t - (groupStart[s.group] ?? 0);
      const shown = Math.max(0, Math.min(s.text.length, Math.floor((local / 1000) * s.cps)));
      return { shown, typing: local >= 0 && shown < s.text.length };
    });
  }, [active, elapsed, segments, delay]);
}

/** Text that types in. Line breaks in the text are kept only where `breaks` is set (headlines); elsewhere text wraps to its box. The untyped remainder stays in the layout, invisible, so lines never re-wrap while typing. */
function Typed({ text, shown, typing, breaks = false }: { text: string; shown: number; typing: boolean; breaks?: boolean }) {
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className={breaks ? "whitespace-pre-line" : undefined}>
        {text.slice(0, shown)}
        {typing ? <span className="mod-caret" /> : null}
        <span className="opacity-0">{text.slice(shown)}</span>
      </span>
    </>
  );
}

/* ---------- Video ---------- */

/** A muted, looping video that plays only while its screen is showing. */
function ModuleVideo({ src, label, active }: { src: string; label: string; active: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (active && !reduce) {
      video.play().catch(() => {});
    } else {
      video.pause();
    }
  }, [active]);

  return <video ref={ref} className="mod-video" src={src} aria-label={label} muted loop playsInline preload="auto" />;
}

/* ---------- Screen ---------- */

export function ModuleScreen({
  screen,
  index,
  active,
  slides,
}: {
  screen: ScreenContent;
  /** 1-based position among the modules, shown above the headline. */
  index: number;
  /** True while this screen is showing: starts the video, the typing and the feature animations. */
  active: boolean;
  /** Whether the video and the text slide in. Off when the cross-fade is the entrance. */
  slides: boolean;
}) {
  const segments = useMemo<Segment[]>(
    () => [
      { text: screen.title, cps: 22, group: 0 },
      { text: screen.description, cps: 90, group: 1 },
      // One group per feature, so they type one after another and each icon can arrive with its own text.
      ...screen.features.flatMap((f, i) => [
        { text: f.title, cps: 40, group: 2 + i },
        { text: f.body, cps: 70, group: 2 + i },
      ]),
    ],
    [screen],
  );
  const typed = useTypewriter(active, segments, slides ? 1000 : 450);
  /** Props for the segment at index i. */
  const seg = (i: number) => ({ text: segments[i]?.text ?? "", shown: typed[i]?.shown ?? 0, typing: typed[i]?.typing ?? false });

  return (
    <div className="mod" data-active={active ? "" : undefined} data-noslide={slides ? undefined : ""} aria-hidden={active ? undefined : true}>
      <ModuleOverlay index={index} />
      <div className="mod-inner">
        <div className="mod-media mod-slide-left">
          <ModuleVideo src={screen.video} label={screen.videoLabel} active={active} />
          <div className="mod-scan" aria-hidden="true" />
        </div>

        <div className="mod-copy mod-slide-right">
          <p className="mod-eyebrow">Module {String(index).padStart(2, "0")}</p>
          <h2 className={`${orbitronHeading.className} mod-h`}>
            <Typed {...seg(0)} breaks />
          </h2>
          <span className="mod-rule" aria-hidden="true" />
          <p className="mod-desc">
            <Typed {...seg(1)} />
          </p>

          <ul className="mod-features">
            {screen.features.map((feature, i) => {
              const Icon = ICONS[feature.icon] ?? Sprout;
              // The icon shows up the moment its own text starts typing, not before.
              const started = (typed[2 + i * 2]?.shown ?? 0) > 0 || (typed[2 + i * 2]?.typing ?? false);
              return (
                <li key={feature.title} className="mod-feature" data-on={started ? "" : undefined}>
                  <span className="mod-icon" aria-hidden="true">
                    <Icon
                      size={ICON_SIZE[feature.icon] ?? 26}
                      strokeWidth={1.9}
                      {...(feature.icon === "package" || feature.icon === "shield" ? { fill: "currentColor", fillOpacity: 0.16 } : {})}
                    />
                  </span>
                  <div>
                    <h3>
                      <Typed {...seg(2 + i * 2)} />
                    </h3>
                    <p>
                      <Typed {...seg(3 + i * 2)} />
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
}
