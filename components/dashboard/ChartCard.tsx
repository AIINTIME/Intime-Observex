"use client";

import { Download, ExternalLink, Table2 } from "lucide-react";
import dynamic from "next/dynamic";
import { useId, useState } from "react";
import { chartTitle, KPI_CATALOGUE, kpiLabel } from "@/lib/dashboard/config";
import type { ChartPayload, Filters, PackId } from "@/lib/dashboard/types";
import { chartTable, displayCell, toCsv } from "./chartTable";
import { Badge, InfoTip } from "./ui";

const EChart = dynamic(() => import("./EChart"), {
  ssr: false,
  loading: () => <div className="h-64 animate-pulse rounded-lg bg-[#EEF2F7] motion-reduce:animate-none" aria-hidden="true" />,
});

const TALL = new Set<ChartPayload["id"]>(["util-bar", "util-timeline", "coverage-cal", "safety-heat", "purity-heat"]);

export function ChartCard({
  chart, pack, filters, interactive = true, wall = false, height,
}: { chart: ChartPayload; pack: PackId | null; filters: Filters; interactive?: boolean; wall?: boolean; height?: number }) {
  const [asTable, setAsTable] = useState(false);
  const uid = useId();
  const title = chartTitle(chart.id, pack);
  const def = KPI_CATALOGUE[chart.kpi];
  const table = chartTable(chart);
  const h = height ?? (TALL.has(chart.id) ? 300 : 260);
  const hasGaps = chart.shape === "series" && (chart.gaps?.length ?? 0) > 0;

  const exportCsv = () => {
    const blob = new Blob([toCsv(table)], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${chart.id}-${filters.site}-${filters.from}-${filters.to}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  const eventsHref = `/events?kpi=${chart.kpi}&site=${filters.site}&from=${filters.from}&to=${filters.to}&shift=${filters.shift}&basis=${filters.basis}`;

  return (
    <section id={`chart-${chart.id}`} data-testid={`chart-${chart.id}`} aria-labelledby={`${uid}-t`} className="flex min-w-0 flex-col rounded-xl border border-[#D5E1EC] bg-white p-4 shadow-sm">
      <header className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <p className={`${wall ? "text-sm" : "text-xs"} font-semibold tracking-wide text-[#4A566B] uppercase`}>KPI {chart.kpi} · {kpiLabel(chart.kpi, pack)}</p>
          <h3 id={`${uid}-t`} tabIndex={-1} className={`font-sans ${wall ? "text-2xl" : "text-base"} font-semibold text-[#12203A] outline-none`}>{title}</h3>
        </div>
        <div className="flex items-center gap-1">
          {chart.includesUnconfirmed ? <Badge tone="warn">Includes unconfirmed</Badge> : null}
          {!wall ? (
            <InfoTip label={`Formula for ${title}`} align="right">
              <span className="block">{def.formula}</span>
              <span className="mt-1 block"><strong>Denominator.</strong> {def.denominator}</span>
            </InfoTip>
          ) : null}
        </div>
      </header>

      {interactive && !wall ? (
        <div className="mt-2 hidden flex-wrap items-center gap-2 text-xs sm:flex">
          <a href={eventsHref} className="inline-flex items-center gap-1 rounded-md border border-[#D5E1EC] px-2 py-1 font-medium text-[#0B5FA5] hover:bg-[#F2F7FB]">
            View events <ExternalLink className="size-3" aria-hidden="true" />
          </a>
          <button type="button" aria-pressed={asTable} onClick={() => setAsTable((v) => !v)} className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 font-medium ${asTable ? "border-[#0B2756] bg-[#0B2756] text-white" : "border-[#D5E1EC] text-[#0B2756] hover:bg-[#F2F7FB]"}`}>
            <Table2 className="size-3" aria-hidden="true" /> Table view
          </button>
          <button type="button" onClick={exportCsv} className="inline-flex items-center gap-1 rounded-md border border-[#D5E1EC] px-2 py-1 font-medium text-[#0B2756] hover:bg-[#F2F7FB]">
            <Download className="size-3" aria-hidden="true" /> Export CSV
          </button>
        </div>
      ) : null}

      <p className="sr-only" data-testid="chart-summary">{chart.summary}</p>

      <div className="mt-3 min-h-0 flex-1">
        {chart.empty ? (
          <div className="grid place-items-center rounded-lg border border-dashed border-[#B9C7D6] bg-[#F7FAFC] text-sm text-[#2B3A55]" style={{ height: h }}>
            No data in this view.
          </div>
        ) : asTable ? (
          <div className="overflow-auto rounded-lg border border-[#D5E1EC]" style={{ maxHeight: h }} tabIndex={0} role="region" aria-label={`${title} data table`}>
            <table className="w-full border-collapse text-left text-xs">
              <caption className="sr-only">{title}. {chart.summary}</caption>
              <thead className="sticky top-0 bg-[#F2F7FB]">
                <tr>{table.columns.map((c, i) => <th key={i} scope="col" className="border-b border-[#D5E1EC] px-2 py-1.5 font-semibold text-[#0B2756]">{c}</th>)}</tr>
              </thead>
              <tbody>
                {table.rows.map((r, ri) => (
                  <tr key={ri} className="odd:bg-white even:bg-[#FAFCFE]">
                    {r.map((v, ci) => (ci === 0 ? <th key={ci} scope="row" className="px-2 py-1 font-medium whitespace-nowrap text-[#12203A]">{v}</th> : <td key={ci} className={`px-2 py-1 tabular-nums ${v === null ? "text-[#4A566B] italic" : "text-[#12203A]"}`}>{displayCell(v)}</td>))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EChart chart={chart} height={h} fontSize={wall ? 15 : 12} label={`${title}. ${chart.summary}`} />
        )}
      </div>
      {hasGaps && !asTable && !chart.empty ? <p className="mt-1 text-xs text-[#4A566B]">Hatched areas have no data. They are not zero.</p> : null}
    </section>
  );
}
