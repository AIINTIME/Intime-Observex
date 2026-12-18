"use client";

import { Minimize2 } from "lucide-react";
import { useEffect, useState } from "react";
import { formatDay, formatTime } from "@/lib/dashboard/dates";
import type { ChartPayload, DashboardPayload, Filters, PackId, TileData } from "@/lib/dashboard/types";
import { AttentionStrip } from "./AttentionStrip";
import { AiSummaryCard } from "./BottomRow";
import { ChartCard } from "./ChartCard";
import { KpiTile } from "./KpiTile";
import { Badge } from "./ui";

const W = 1920;
const H = 1080;

function useFitScale() {
  const [s, setS] = useState(1);
  useEffect(() => {
    const f = () => setS(Math.min(window.innerWidth / W, window.innerHeight / H));
    f();
    window.addEventListener("resize", f);
    return () => window.removeEventListener("resize", f);
  }, []);
  return s;
}

/**
 * Wall mode: a fixed 1920 by 1080 canvas scaled to fit the screen. Larger type, no filters, no links, no drill-down.
 * The data refreshes on a timer (set in DashboardApp).
 */
export function WallView({
  data, tiles, charts, filters, pack, onExit,
}: { data: DashboardPayload; tiles: TileData[]; charts: ChartPayload[]; filters: Filters; pack: PackId | null; onExit: () => void }) {
  const scale = useFitScale();
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onExit();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onExit]);

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-[#F2F7FB]" data-testid="wall">
      <div style={{ width: W, height: H, transform: `translate(-50%, -50%) scale(${scale})`, left: "50%", top: "50%" }} className="absolute flex flex-col gap-3 p-6">
        <header className="flex items-center justify-between">
          <div>
            <h1 className="font-[family-name:var(--font-playfair)] text-4xl font-bold text-[#0B2756]">Site Operations Dashboard</h1>
            <p className="mt-1 text-lg text-[#12203A]">
              {data.meta.siteName} · {formatDay(filters.from)}{filters.from !== filters.to ? ` to ${formatDay(filters.to)}` : ""} · {filters.shift === "all" ? "All shifts" : `Shift ${filters.shift}`} · {filters.basis === "confirmed" ? "Confirmed only" : "Includes unconfirmed"}
            </p>
          </div>
          <div className="flex items-center gap-4 text-lg text-[#12203A]">
            <Badge tone="info" className="text-base">Sample data</Badge>
            {data.meta.coverage !== null ? <Badge tone={data.meta.coverage < data.meta.lowCoverageThreshold ? "warn" : "good"} className="text-base">Coverage {Math.round(data.meta.coverage)}%</Badge> : null}
            {data.meta.edgeOffline.length > 0 ? <Badge tone="warn" className="text-base">Edge box {data.meta.edgeOffline[0]!.boxId} offline since {formatTime(data.meta.edgeOffline[0]!.lastSync)}</Badge> : null}
            <span data-testid="wall-updated">Updated {formatTime(data.meta.asOf)}</span>
            <button type="button" onClick={onExit} className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#B9C7D6] bg-white px-3 text-base font-semibold text-[#0B2756]">
              <Minimize2 className="size-5" aria-hidden="true" /> Exit Wall mode
            </button>
          </div>
        </header>
        <AttentionStrip a={data.attention} wall />
        <div className="grid grid-cols-6 gap-3">
          {tiles.slice(0, 6).map((t) => <KpiTile key={t.kpi} tile={t} pack={pack} basis={filters.basis} threshold={data.meta.lowCoverageThreshold} wall />)}
        </div>
        <div className="grid min-h-0 flex-1 grid-cols-3 gap-3">
          {charts.slice(0, 3).map((c) => <ChartCard key={c.id} chart={c} pack={pack} filters={filters} interactive={false} wall height={230} />)}
        </div>
        <AiSummaryCard summary={data.aiSummary} plain />
      </div>
    </div>
  );
}
