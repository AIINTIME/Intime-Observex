"use client";

import { Info } from "lucide-react";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";

/** Small shared pieces: info tooltip, badges, sparkline. Colours here pass 4.5:1 on white. */

export function InfoTip({ label, children, align = "left" }: { label: string; children: ReactNode; align?: "left" | "right" }) {
  const [hover, setHover] = useState(false);
  const [pinned, setPinned] = useState(false);
  const open = hover || pinned;
  const id = useId();
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = () => { setHover(false); setPinned(false); };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    const onDown = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && close();
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onDown);
    };
  }, [open]);
  return (
    <span ref={ref} className="relative inline-flex" onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}>
      <button
        type="button"
        aria-label={label}
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setPinned((p) => !p)}
        className="grid size-6 place-items-center rounded-full text-[#0B5FA5] hover:bg-[#E8F1F9]"
      >
        <Info className="size-4" strokeWidth={2} aria-hidden="true" />
      </button>
      {open ? (
        <span
          id={id}
          role="tooltip"
          className={`absolute top-full z-40 mt-1 w-72 rounded-lg border border-[#D5E1EC] bg-white p-3 text-left text-xs leading-5 font-normal whitespace-normal text-[#12203A] shadow-lg ${align === "right" ? "right-0" : "left-0"}`}
        >
          {children}
        </span>
      ) : null}
    </span>
  );
}

export function Badge({ tone = "neutral", children, className = "" }: { tone?: "neutral" | "warn" | "good" | "info" | "bad"; children: ReactNode; className?: string }) {
  const tones = {
    neutral: "bg-[#EEF2F7] text-[#2B3A55] border-[#D5E1EC]",
    info: "bg-[#E6F3FB] text-[#0B4F85] border-[#B9DDF2]",
    warn: "bg-[#FFF4D6] text-[#6B4500] border-[#EBCB7A]",
    good: "bg-[#E3F5EA] text-[#0B5E2F] border-[#A9DDBC]",
    bad: "bg-[#FDE8E6] text-[#8F1D14] border-[#F0B4AE]",
  };
  return <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-medium whitespace-nowrap ${tones[tone]} ${className}`}>{children}</span>;
}

/** Inline sparkline. Missing values break the line into segments, so a gap stays a gap. */
export function Sparkline({ values, target, className = "" }: { values: (number | null)[]; target: number | null; className?: string }) {
  const W = 120;
  const H = 32;
  const nums = values.filter((v): v is number => v !== null);
  if (nums.length < 2) return <div className={`h-8 ${className}`} aria-hidden="true" />;
  const domain = target !== null ? [...nums, target] : nums;
  const min = Math.min(...domain);
  const max = Math.max(...domain);
  const span = max - min || 1;
  const x = (i: number) => (values.length === 1 ? 0 : (i / (values.length - 1)) * (W - 4) + 2);
  const y = (v: number) => H - 3 - ((v - min) / span) * (H - 6);
  const segments: string[] = [];
  let cur: string[] = [];
  values.forEach((v, i) => {
    if (v === null) {
      if (cur.length) segments.push(cur.join(" "));
      cur = [];
    } else cur.push(`${cur.length ? "L" : "M"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`);
  });
  if (cur.length) segments.push(cur.join(" "));
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={`h-8 w-full ${className}`} preserveAspectRatio="none" aria-hidden="true" focusable="false">
      {target !== null ? <line x1="0" x2={W} y1={y(target)} y2={y(target)} stroke="#0B2756" strokeWidth="1" strokeDasharray="3 3" vectorEffect="non-scaling-stroke" /> : null}
      {segments.map((d, i) => (
        <path key={i} d={d} fill="none" stroke="#0B2756" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
      ))}
    </svg>
  );
}
