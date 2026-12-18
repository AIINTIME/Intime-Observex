import { Bell, Camera, ClipboardList, Server, TriangleAlert } from "lucide-react";
import type { ReactNode } from "react";
import type { Attention, Severity } from "@/lib/dashboard/types";
import { ageText } from "./format";

const SEV: { key: Severity; label: string; shape: string }[] = [
  { key: "critical", label: "Critical", shape: "rotate-45 rounded-[1px]" },
  { key: "high", label: "High", shape: "rounded-full" },
  { key: "medium", label: "Medium", shape: "rounded-[2px]" },
  { key: "low", label: "Low", shape: "rounded-full border-2 border-[#0B2756] bg-transparent!" },
];
const SEV_COLOR: Record<Severity, string> = { critical: "#B42318", high: "#C2570C", medium: "#B8860B", low: "#0B2756" };

function Cell({ href, icon, title, children, wall }: { href: string; icon: ReactNode; title: string; children: ReactNode; wall: boolean }) {
  const inner = (
    <>
      <div className="flex items-center gap-2 text-[#0B2756]">
        {icon}
        <h3 className={`font-sans ${wall ? "text-lg" : "text-sm"} font-semibold`}>{title}</h3>
      </div>
      {children}
    </>
  );
  const cls = "flex min-w-0 flex-col gap-2 rounded-xl border border-[#D5E1EC] bg-white p-3 shadow-sm";
  return wall ? <div className={cls}>{inner}</div> : <a href={href} className={`${cls} hover:border-[#0B2756] hover:bg-[#F7FAFC]`}>{inner}</a>;
}

export function AttentionStrip({ a, wall = false }: { a: Attention; wall?: boolean }) {
  const big = wall ? "text-4xl" : "text-2xl";
  const small = wall ? "text-base" : "text-xs";
  return (
    <section aria-label="Needs attention" data-testid="attention" className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
      <Cell wall={wall} href="/events?status=open" title="Open events" icon={<TriangleAlert className="size-5" aria-hidden="true" />}>
        <p className={`${big} font-semibold tabular-nums text-[#12203A]`}>{a.openTotal}</p>
        <ul className={`flex flex-wrap gap-x-3 gap-y-1 ${small} text-[#2B3A55]`}>
          {SEV.map((s) => (
            <li key={s.key} className="flex items-center gap-1">
              <span aria-hidden="true" className={`inline-block size-2.5 ${s.shape}`} style={{ background: SEV_COLOR[s.key] }} />
              {s.label} <strong className="tabular-nums">{a.openBySeverity[s.key]}</strong>
            </li>
          ))}
        </ul>
      </Cell>
      <Cell wall={wall} href="/review-queue" title="Review Queue" icon={<ClipboardList className="size-5" aria-hidden="true" />}>
        <p className={`${big} font-semibold tabular-nums text-[#12203A]`}>{a.reviewQueue.count}</p>
        <p className={`${small} text-[#2B3A55]`}>Oldest age <strong>{ageText(a.reviewQueue.oldestMinutes)}</strong></p>
      </Cell>
      <Cell wall={wall} href="/alerts" title="Active alerts" icon={<Bell className="size-5" aria-hidden="true" />}>
        <p className={`${big} font-semibold tabular-nums text-[#12203A]`}>{a.alerts.total}</p>
        <p className={`${small} text-[#2B3A55]`}>Confirmed <strong>{a.alerts.confirmed}</strong> · Unconfirmed <strong>{a.alerts.unconfirmed}</strong></p>
      </Cell>
      <Cell wall={wall} href="/cameras" title="Cameras online" icon={<Camera className="size-5" aria-hidden="true" />}>
        <p className={`${big} font-semibold tabular-nums text-[#12203A]`}>{a.cameras.online} <span className="text-[#4A566B]">of {a.cameras.total}</span></p>
        <p className={`${small} text-[#2B3A55]`}>{a.cameras.total ? `${Math.round((a.cameras.online / a.cameras.total) * 100)}% online` : "No cameras yet"}</p>
      </Cell>
      <Cell wall={wall} href="/edge-devices" title="Edge boxes healthy" icon={<Server className="size-5" aria-hidden="true" />}>
        <p className={`${big} font-semibold tabular-nums text-[#12203A]`}>{a.edgeBoxes.healthy} <span className="text-[#4A566B]">of {a.edgeBoxes.total}</span></p>
        <p className={`${small} text-[#2B3A55]`}>{a.edgeBoxes.healthy === a.edgeBoxes.total ? "All reporting" : `${a.edgeBoxes.total - a.edgeBoxes.healthy} offline`}</p>
      </Cell>
    </section>
  );
}
