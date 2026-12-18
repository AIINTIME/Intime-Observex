import { CircleAlert, Sparkles, TriangleAlert, WifiOff, Camera } from "lucide-react";
import type { AiSummary, DashboardPayload, EventItem, MapPin } from "@/lib/dashboard/types";
import { formatTime } from "@/lib/dashboard/dates";
import { Badge } from "./ui";

const card = "flex min-w-0 flex-col rounded-xl border border-[#D5E1EC] bg-white p-4 shadow-sm";

const PIN_LABEL: Record<MapPin["status"], string> = { ok: "Online", alert: "Alert", critical: "Critical", offline: "Offline" };
const PIN_COLOR: Record<MapPin["status"], string> = { ok: "#0F7A3E", alert: "#B8860B", critical: "#B42318", offline: "#6B7686" };

function Pin({ p }: { p: MapPin }) {
  const c = PIN_COLOR[p.status];
  return (
    <g transform={`translate(${p.x} ${p.y})`}>
      <title>{`${p.label}, ${p.zone}: ${PIN_LABEL[p.status]}`}</title>
      {p.status === "critical" ? (
        <path d="M0 -5 L5 0 L0 5 L-5 0 Z" fill={c} stroke="#fff" strokeWidth="1" />
      ) : p.status === "alert" ? (
        <path d="M0 -5 L5 4 L-5 4 Z" fill={c} stroke="#fff" strokeWidth="1" />
      ) : p.status === "offline" ? (
        <rect x="-4" y="-4" width="8" height="8" fill="#fff" stroke={c} strokeWidth="1.6" strokeDasharray="2 1.5" />
      ) : (
        <circle r="4" fill={c} stroke="#fff" strokeWidth="1" />
      )}
    </g>
  );
}

export function MiniMap({ map, siteName }: { map: DashboardPayload["siteMap"]; siteName: string }) {
  const counts = (["ok", "alert", "critical", "offline"] as const).map((s) => ({ s, n: map.pins.filter((p) => p.status === s).length }));
  return (
    <section aria-labelledby="map-t" className={card} data-testid="mini-map">
      <h3 id="map-t" className="font-sans text-base font-semibold text-[#12203A]">Site map</h3>
      <svg viewBox="0 0 100 100" role="img" aria-label={`Schematic map of ${siteName} with ${map.pins.length} camera pins. ${counts.map((c) => `${c.n} ${PIN_LABEL[c.s].toLowerCase()}`).join(", ")}.`} className="mt-2 aspect-[16/10] w-full rounded-lg bg-[#EEF4F9]" preserveAspectRatio="xMidYMid meet">
        {map.zones.map((z) => (
          <g key={z.id}>
            <rect x={z.x} y={z.y} width={z.w} height={z.h} rx="2" fill="#fff" stroke="#B9C7D6" strokeWidth="0.6" />
            <text x={z.x + 2} y={z.y + 5} fontSize="4" fill="#2B3A55">{z.label}</text>
          </g>
        ))}
        {map.pins.map((p) => <Pin key={p.id} p={p} />)}
      </svg>
      <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#2B3A55]">
        {counts.map(({ s, n }) => (
          <li key={s} className="flex items-center gap-1.5">
            <svg viewBox="-6 -6 12 12" className="size-3" aria-hidden="true"><Pin p={{ id: s, label: s, zone: "", x: 0, y: 0, status: s }} /></svg>
            {PIN_LABEL[s]} <strong className="tabular-nums">{n}</strong>
          </li>
        ))}
      </ul>
    </section>
  );
}

const SEV_TONE = { critical: "bad", high: "warn", medium: "warn", low: "neutral" } as const;

export function LatestEvents({ events }: { events: EventItem[] }) {
  return (
    <section aria-labelledby="ev-t" className={card} data-testid="latest-events">
      <div className="flex items-center justify-between">
        <h3 id="ev-t" className="font-sans text-base font-semibold text-[#12203A]">Latest confirmed events</h3>
        <a href="/events?status=confirmed" className="text-sm font-medium text-[#0B5FA5] hover:underline">View all</a>
      </div>
      {events.length === 0 ? <p className="mt-3 text-sm text-[#2B3A55]">No confirmed events yet.</p> : (
        <ul className="mt-3 flex flex-col gap-3">
          {events.map((e) => (
            <li key={e.id} className="flex items-center gap-3">
              {e.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={e.image} alt="" className="h-12 w-20 shrink-0 rounded-md object-cover" />
              ) : (
                <span className="grid h-12 w-20 shrink-0 place-items-center rounded-md bg-[#EEF4F9] text-[#0B2756]"><Camera className="size-5" aria-hidden="true" /></span>
              )}
              <div className="min-w-0 flex-1">
                <a href={`/events/${e.id}`} className="block truncate text-sm font-semibold text-[#0B2756] hover:underline">{e.title}</a>
                <p className="truncate text-xs text-[#4A566B]">{e.id} · {e.zone} · {e.camera}</p>
              </div>
              <div className="flex shrink-0 flex-col items-end gap-1">
                <Badge tone={SEV_TONE[e.severity]}>{e.severity[0]!.toUpperCase() + e.severity.slice(1)}</Badge>
                <span className="text-xs text-[#2B3A55]">{formatTime(e.at)}</span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function AiSummaryCard({ summary, plain = false }: { summary: AiSummary | null; plain?: boolean }) {
  return (
    <section aria-labelledby="ai-t" className={card} data-testid="ai-summary">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 id="ai-t" className="flex items-center gap-2 font-sans text-base font-semibold text-[#12203A]"><Sparkles className="size-4 text-[#0B5FA5]" aria-hidden="true" /> Summary</h3>
        <Badge tone="info">AI generated</Badge>
      </div>
      {summary ? (
        <>
          <p className="mt-3 text-sm leading-6 text-[#12203A]">{summary.text}</p>
          <p className="mt-3 flex flex-wrap items-center gap-2 text-xs text-[#2B3A55]">
            <Badge tone={summary.approval === "approved" ? "good" : "warn"}>{summary.approval === "approved" ? `Approved by ${summary.approvedBy}` : "Pending approval"}</Badge>
            <span>Generated {formatTime(summary.generatedAt)}</span>
          </p>
          {summary.eventIds.length > 0 ? (
            <p className="mt-2 text-xs text-[#2B3A55]">
              Source events:{" "}
              {summary.eventIds.map((id, i) => (
                <span key={id}>{i > 0 ? ", " : ""}{plain ? <span className="font-medium">{id}</span> : <a href={`/events/${id}`} className="font-medium text-[#0B5FA5] hover:underline">{id}</a>}</span>
              ))}
            </p>
          ) : null}
        </>
      ) : <p className="mt-3 text-sm text-[#2B3A55]">No summary yet.</p>}
    </section>
  );
}

export function OfflineBanner({ items, asOf }: { items: DashboardPayload["meta"]["edgeOffline"]; asOf: string }) {
  if (items.length === 0) return null;
  return (
    <div role="status" data-testid="offline-banner" className="flex items-start gap-3 rounded-xl border border-[#EBCB7A] bg-[#FFF4D6] p-3 text-sm text-[#4A3000]">
      <WifiOff className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
      <div>
        {items.map((i) => {
          const mins = Math.round((Date.parse(asOf) - Date.parse(i.lastSync)) / 60000);
          return (
            <p key={i.boxId}>
              <strong>Edge box {i.boxId} is offline.</strong> Last sync {formatTime(i.lastSync)} ({Math.floor(mins / 60)} hours {mins % 60} minutes ago). Figures from its cameras may be incomplete.
            </p>
          );
        })}
      </div>
    </div>
  );
}

export function LowCoverageBanner({ coverage, threshold }: { coverage: number; threshold: number }) {
  return (
    <div role="status" data-testid="low-coverage" className="flex items-start gap-3 rounded-xl border border-[#EBCB7A] bg-[#FFF4D6] p-3 text-sm text-[#4A3000]">
      <TriangleAlert className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
      <p><strong>Low coverage.</strong> Only {Math.round(coverage)}% of scheduled hours had data, below the {threshold}% threshold. Values may understate activity. Gaps are shown as gaps, not as zero.</p>
    </div>
  );
}

export function SampleBanner({ children }: { children?: React.ReactNode }) {
  return (
    <div role="note" data-testid="sample-banner" className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#B9DDF2] bg-[#E6F3FB] px-3 py-2 text-sm text-[#0B3D66]">
      <p className="flex items-center gap-2"><CircleAlert className="size-4 shrink-0" aria-hidden="true" /> <strong>Sample data.</strong> Every figure on this page is a fixture. It is not from your site.</p>
      {children}
    </div>
  );
}
