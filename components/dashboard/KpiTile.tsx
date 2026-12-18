"use client";

import { ArrowDown, ArrowRight, ArrowUp } from "lucide-react";
import { KPI_CATALOGUE, kpiLabel, vocabFor } from "@/lib/dashboard/config";
import type { Basis, PackId, TileData } from "@/lib/dashboard/types";
import { changeView, formatValue, formatWithUnit, unitSuffix } from "./format";
import { Badge, InfoTip, Sparkline } from "./ui";

const TONE = { good: "text-[#0B5E2F]", bad: "text-[#8F1D14]", flat: "text-[#2B3A55]" };

export function KpiTile({
  tile, pack, basis, threshold, onDrill, wall = false, align = "left",
}: { tile: TileData; pack: PackId | null; basis: Basis; threshold: number; onDrill?: (kpi: TileData["kpi"]) => void; wall?: boolean; align?: "left" | "right" }) {
  const def = KPI_CATALOGUE[tile.kpi];
  const label = kpiLabel(tile.kpi, pack);
  const change = changeView(tile.change, tile.kpi);
  const low = tile.coverage !== null && tile.coverage < threshold;
  const unit = tile.unit === "pct" ? "%" : unitSuffix(tile.unit).trim();
  const vocab = vocabFor(pack);

  const body = (
    <>
      <div className="flex items-baseline gap-1.5">
        <span className={`font-semibold tabular-nums text-[#0B2756] ${wall ? "text-5xl" : "text-3xl"}`} data-testid={`tile-value-${tile.kpi}`}>
          {formatValue(tile.value, tile.unit)}
        </span>
        {tile.value !== null ? <span className={`${wall ? "text-lg" : "text-sm"} font-medium text-[#4A566B]`}>{unit}</span> : null}
      </div>
      {tile.value !== null ? (
        <div className={`mt-1 flex items-center gap-1 ${wall ? "text-base" : "text-xs"} font-medium ${change ? TONE[change.tone] : "text-[#4A566B]"}`}>
          {change ? (
            <>
              {change.arrow === "up" ? <ArrowUp className="size-3.5" aria-hidden="true" /> : change.arrow === "down" ? <ArrowDown className="size-3.5" aria-hidden="true" /> : <ArrowRight className="size-3.5" aria-hidden="true" />}
              <span>{change.text} vs previous period</span>
              <span className="sr-only">, {change.word}</span>
            </>
          ) : (
            <span>No comparison</span>
          )}
        </div>
      ) : null}
      <Sparkline values={tile.spark} target={tile.target} className="mt-2" />
      <p className={`mt-1 ${wall ? "text-base" : "text-xs"} text-[#2B3A55]`}>
        {tile.target !== null ? `Target ${formatWithUnit(tile.target, tile.unit)}` : "Target not set, pilot pending"}
      </p>
      {tile.secondary.length > 0 && !wall ? (
        <p className="mt-1 text-xs text-[#4A566B]">
          {tile.secondary.slice(0, 2).map((s) => `${s.label} ${formatWithUnit(s.value, s.unit)}`).join(" · ")}
        </p>
      ) : null}
    </>
  );

  return (
    <article data-testid={`tile-${tile.kpi}`} aria-label={label} className={`relative flex h-full flex-col rounded-xl border bg-white p-4 shadow-sm ${tile.includesUnconfirmed ? "border-dashed border-[#B8860B]" : "border-[#D5E1EC]"}`}>
      <header className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-xs font-semibold tracking-wide text-[#4A566B] uppercase">KPI {tile.kpi}</p>
          <h3 className={`font-sans ${wall ? "text-xl" : "text-sm"} font-semibold text-[#12203A]`}>{label}</h3>
        </div>
        {!wall ? (
          <InfoTip label={`How ${label} is calculated`} align={align}>
            <strong className="block text-[#0B2756]">{label}</strong>
            <span className="block">{def.formula}</span>
            <span className="mt-1 block"><strong>Denominator.</strong> {def.denominator}</span>
            <span className="mt-1 block"><strong>Data basis.</strong> {basis === "confirmed" ? "Confirmed events only." : "Confirmed and unconfirmed events."}{def.eventBased ? "" : " Not affected by the data basis."}</span>
            {tile.kpi === 1 ? <span className="mt-1 block">Shown {vocab.rate === "minute" ? "per minute" : "per hour"} for this pack.</span> : null}
          </InfoTip>
        ) : null}
      </header>
      {onDrill && !wall ? (
        <button type="button" onClick={() => onDrill(tile.kpi)} className="mt-2 block w-full rounded-md text-left hover:bg-[#F2F7FB]">
          <span className="sr-only">Open {label} charts. </span>
          {body}
        </button>
      ) : (
        <div className="mt-2">{body}</div>
      )}
      <footer className="mt-auto flex pt-3 flex-wrap items-center gap-1.5">
        {tile.coverage !== null ? (
          <Badge tone={low ? "warn" : "neutral"}>{low ? "Low coverage" : "Coverage"} {formatValue(tile.coverage, "pct")}%</Badge>
        ) : null}
        {tile.includesUnconfirmed ? <Badge tone="warn">Includes unconfirmed</Badge> : null}
      </footer>
    </article>
  );
}
