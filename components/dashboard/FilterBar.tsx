"use client";

import { MonitorPlay, Sparkles } from "lucide-react";
import type { ReactNode } from "react";
import { PACKS } from "@/lib/dashboard/config";
import { formatDay, formatTime, presetRange, type RangeId } from "@/lib/dashboard/dates";
import type { DashboardPayload, ShiftId, SiteOption } from "@/lib/dashboard/types";
import { Badge } from "./ui";
import type { ViewState } from "./useViewState";

const field = "h-10 rounded-lg border border-[#B9C7D6] bg-white px-2.5 text-sm text-[#12203A] focus-visible:outline-2 focus-visible:outline-[#0B2756]";
const SHIFT_LABELS: Record<ShiftId, string> = { all: "All shifts", A: "Shift A (06:00 to 14:00)", B: "Shift B (14:00 to 22:00)", C: "Shift C (22:00 to 06:00)" };
const RANGE_LABELS: Record<RangeId, string> = { today: "Today", "7d": "Last 7 days", "30d": "Last 30 days", custom: "Custom" };

function Field({ label, htmlFor, children }: { label: string; htmlFor: string; children: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <label htmlFor={htmlFor} className="text-xs font-semibold text-[#2B3A55]">{label}</label>
      {children}
    </div>
  );
}

export function FilterBar({ view, update, sites, meta }: { view: ViewState; update: (p: Partial<ViewState>) => void; sites: SiteOption[]; meta: DashboardPayload["meta"] | null }) {
  const site = sites.find((s) => s.id === view.site);
  const packs = site?.packs ?? meta?.enabledPacks ?? [];
  const askHref = `/platform-ai?site=${view.site}&from=${view.from}&to=${view.to}&shift=${view.shift}&basis=${view.basis}`;
  const lowCoverage = meta?.coverage !== null && meta?.coverage !== undefined && meta.coverage < meta.lowCoverageThreshold;

  return (
    <section aria-label="Filters" className="rounded-xl border border-[#D5E1EC] bg-white p-3 shadow-sm sm:p-4">
      {/* Read-only summary on phones */}
      <p className="text-sm text-[#12203A] sm:hidden" data-testid="filter-summary">
        {site?.name ?? view.site} · {formatDay(view.from)}{view.from !== view.to ? ` to ${formatDay(view.to)}` : ""} · {SHIFT_LABELS[view.shift]} · {view.pack === "all" ? "All packs" : PACKS[view.pack].name} · {view.basis === "confirmed" ? "Confirmed only" : "Includes unconfirmed"}
      </p>

      <div className="hidden flex-wrap items-end gap-x-4 gap-y-3 sm:flex">
        <Field label="Site" htmlFor="f-site">
          <select id="f-site" className={field} value={view.site} onChange={(e) => update({ site: e.target.value, pack: "all" })}>
            {sites.length === 0 ? <option value={view.site}>{view.site}</option> : null}
            {sites.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </Field>
        <Field label="Date range" htmlFor="f-range">
          <select
            id="f-range" className={field} value={view.range}
            onChange={(e) => {
              const range = e.target.value as RangeId;
              update(range === "custom" ? { range, from: view.from, to: view.to } : { range, ...presetRange(range) });
            }}
          >
            {(Object.keys(RANGE_LABELS) as RangeId[]).map((r) => <option key={r} value={r}>{RANGE_LABELS[r]}</option>)}
          </select>
        </Field>
        {view.range === "custom" ? (
          <>
            <Field label="From" htmlFor="f-from"><input id="f-from" type="date" className={field} value={view.from} max={view.to} onChange={(e) => e.target.value && update({ from: e.target.value })} /></Field>
            <Field label="To" htmlFor="f-to"><input id="f-to" type="date" className={field} value={view.to} min={view.from} onChange={(e) => e.target.value && update({ to: e.target.value })} /></Field>
          </>
        ) : null}
        <Field label="Shift" htmlFor="f-shift">
          <select id="f-shift" className={field} value={view.shift} onChange={(e) => update({ shift: e.target.value as ShiftId })}>
            {(Object.keys(SHIFT_LABELS) as ShiftId[]).map((s) => <option key={s} value={s}>{SHIFT_LABELS[s]}</option>)}
          </select>
        </Field>
        <Field label="Use-case pack" htmlFor="f-pack">
          <select id="f-pack" className={field} value={view.pack} onChange={(e) => update({ pack: e.target.value as ViewState["pack"] })}>
            <option value="all">All enabled packs</option>
            {packs.map((p) => <option key={p} value={p}>{PACKS[p].name}</option>)}
          </select>
        </Field>

        <label className="flex h-10 cursor-pointer items-center gap-2 text-sm font-medium text-[#12203A]">
          <input type="checkbox" role="switch" className="size-4 accent-[#0B2756]" checked={view.compare} onChange={(e) => update({ compare: e.target.checked })} />
          Compare with previous period
        </label>

        <fieldset className="flex flex-col gap-1">
          <legend className="mb-1 text-xs font-semibold text-[#2B3A55]">Data basis</legend>
          <div role="radiogroup" aria-label="Data basis" className="inline-flex h-10 overflow-hidden rounded-lg border border-[#B9C7D6]">
            {([["confirmed", "Confirmed only"], ["all", "Include unconfirmed"]] as const).map(([v, l]) => (
              <label key={v} className={`flex cursor-pointer items-center px-3 text-sm font-medium has-[:focus-visible]:outline-2 has-[:focus-visible]:-outline-offset-2 has-[:focus-visible]:outline-[#0B2756] ${view.basis === v ? "bg-[#0B2756] text-white" : "bg-white text-[#0B2756] hover:bg-[#F2F7FB]"}`}>
                <input type="radio" name="basis" value={v} checked={view.basis === v} onChange={() => update({ basis: v })} className="sr-only" />
                {l}
              </label>
            ))}
          </div>
        </fieldset>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-[#E6EDF4] pt-3 text-sm">
        {view.basis === "all" ? <Badge tone="warn">Unconfirmed values are included and marked</Badge> : null}
        {meta ? <span className="text-[#2B3A55]" data-testid="freshness">Data as of {formatTime(meta.asOf)}</span> : null}
        {meta?.coverage !== null && meta?.coverage !== undefined ? (
          <Badge tone={lowCoverage ? "warn" : "good"} className="text-sm">Coverage {Math.round(meta.coverage)}%</Badge>
        ) : null}
        <span className="hidden grow sm:block" />
        <a href={askHref} className="hidden h-10 items-center gap-2 rounded-lg bg-[#0B2756] px-3 text-sm font-semibold text-white hover:bg-[#12397A] sm:inline-flex">
          <Sparkles className="size-4" aria-hidden="true" /> Ask Platform AI about this view
        </a>
        <button type="button" aria-pressed={view.wall} onClick={() => update({ wall: !view.wall })} className="hidden h-10 items-center gap-2 rounded-lg border border-[#B9C7D6] px-3 text-sm font-semibold text-[#0B2756] hover:bg-[#F2F7FB] sm:inline-flex">
          <MonitorPlay className="size-4" aria-hidden="true" /> Wall mode
        </button>
      </div>
    </section>
  );
}
