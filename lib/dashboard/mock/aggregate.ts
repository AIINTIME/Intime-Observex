import * as f from "../formulas";
import { chartTitle, COUNT_TOLERANCE_PCT, KPI_CATALOGUE, LOW_COVERAGE_THRESHOLD, REVIEW_SLA_MINUTES, vocabFor } from "../config";
import type { Attention, ChartPayload, DashboardPayload, Filters, KpiId, MapPin, PackId, Scenario, SeriesChart, Severity, TileData, UnitCode } from "../types";
import { eventsFor } from "./events";
import { ANCHOR_DATE, DAYS, dayIndex, dayIso, factsFor, type HourFact, type ShiftFact, type SiteFacts } from "./facts";
import { BINS, CLASSES, DEFECT_TYPES, ITEM_TYPES, siteById, STAGES, VIOLATION_TYPES, type MockSite } from "./sites";

/** The mock API. It calls the formulas module and returns finished aggregates. */

const AS_OF = new Date(`${ANCHOR_DATE}T08:31:00Z`); // 14:01 in India
const sum = (a: readonly number[]) => a.reduce((x, y) => x + y, 0);
const nn = (v: number | null | undefined): v is number => typeof v === "number";
const dayLabel = (day: number) => new Date(`${dayIso(day)}T00:00:00Z`).toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "UTC" });
const hh = (h: number) => `${String(h).padStart(2, "0")}:00`;
const num = (n: number | null, d = 1) => (n === null ? "no data" : n.toLocaleString("en-IN", { maximumFractionDigits: d }));

interface Sel { h: HourFact[]; covered: HourFact[]; s: ShiftFact[] }
interface Ctx { site: MockSite; facts: SiteFacts; filters: Filters; all: boolean; pack: PackId | null }

function select(ctx: Ctx, d0: number, d1: number): Sel {
  const sh = ctx.filters.shift;
  const h = ctx.facts.hours.filter((x) => x.day >= d0 && x.day <= d1 && (sh === "all" || x.shift === sh));
  const s = ctx.facts.shifts.filter((x) => x.day >= d0 && x.day <= d1 && (sh === "all" || x.shift === sh));
  return { h, covered: h.filter((x) => x.covered), s };
}
const sub = (sel: Sel, pred: (h: HourFact) => boolean, preds: (s: ShiftFact) => boolean): Sel => ({
  h: sel.h.filter(pred), covered: sel.covered.filter(pred), s: sel.s.filter(preds),
});
const byDay = (sel: Sel, d0: number, d1: number) =>
  Array.from({ length: d1 - d0 + 1 }, (_, i) => d0 + i).map((day) => ({ day, sel: sub(sel, (x) => x.day === day, (x) => x.day === day) }));

// ---- KPI values ---------------------------------------------------------

interface Kv { unit: UnitCode; value: number | null; secondary: TileData["secondary"] }

function kpiValue(kpi: KpiId, sel: Sel, ctx: Ctx): Kv {
  const c = sel.covered;
  const u = ctx.all;
  switch (kpi) {
    case 1: {
      const items = sum(c.map((x) => sum(x.inBy)));
      const out = sum(c.map((x) => sum(x.outBy)));
      const minute = vocabFor(ctx.pack).rate === "minute";
      const value = c.length === 0 ? null : minute ? f.throughputPerMinute(items, c.length) : f.throughputPerHour(items, c.length);
      return { unit: minute ? "per_minute" : "per_hour", value, secondary: [{ key: "net", label: "Net count", value: c.length === 0 ? null : f.netCount(items, out), unit: "count" }] };
    }
    case 2: {
      const def = sum(c.map((x) => x.defC + (u ? x.defU : 0)));
      return { unit: "pct", value: f.defectRate(def, sum(c.map((x) => x.inspected))), secondary: [] };
    }
    case 3: {
      const fpy = f.firstPassYield(sum(c.map((x) => x.passedFirst)), sum(c.map((x) => x.started)));
      const stageYields = STAGES.map((_, k) => f.pct(sum(c.map((x) => x.stagePass[k]!)), sum(c.map((x) => x.stageIn[k]!))));
      const secondary: TileData["secondary"] = [{ key: "rolled", label: "Rolled yield", value: f.rolledYield(stageYields), unit: "pct" }];
      if (ctx.facts.plots.length > 0 && (ctx.pack === null || ctx.pack === "agriculture") && ctx.site.packs.includes("agriculture")) {
        const mean = (k: "plotYield" | "controlYield") => sum(ctx.facts.plots.map((p) => p[k])) / ctx.facts.plots.length;
        secondary.push({ key: "uplift", label: "Agri uplift", value: f.agriUplift(mean("plotYield"), mean("controlYield")), unit: "pct" });
      }
      return { unit: "pct", value: fpy, secondary };
    }
    case 4: {
      let correct = 0, total = 0;
      for (const x of c) for (let b = 0; b < 4; b++) {
        correct += x.binClassC[b]![b]!;
        total += sum(x.binClassC[b]!) + (u ? sum(x.binClassU[b]!) : 0);
      }
      const p = f.purity(correct, total);
      return { unit: "pct", value: p, secondary: [{ key: "contam", label: "Contamination", value: f.contamination(p), unit: "pct" }] };
    }
    case 5: {
      const v = sum(c.map((x) => sum(x.violC) + (u ? sum(x.violU) : 0)));
      return { unit: "per_1000_ph", value: f.violationRate(v, sum(c.map((x) => sum(x.personHours)))), secondary: [] };
    }
    case 6: {
      let a = 0, i = 0, st = 0;
      for (const x of c) if (x.scheduled) for (const m of x.assetMin) { a += m[0]; i += m[1]; st += m[2]; }
      const sched = a + i + st;
      return { unit: "pct", value: f.utilisation(a, sched), secondary: [{ key: "idle", label: "Idle", value: f.idleRate(i, sched), unit: "pct" }] };
    }
    case 7: {
      const d = c.flatMap((x) => x.cycles.flat());
      const st = f.cycleStats(d);
      return {
        unit: "seconds", value: st.median,
        secondary: [
          { key: "p90", label: "P90", value: st.p90, unit: "seconds" },
          { key: "sd", label: "Std dev", value: st.stdDev, unit: "seconds" },
          ...(ctx.site.takt ? [{ key: "takt", label: "Takt adherence", value: f.taktAdherence(d, ctx.site.takt), unit: "pct" as const }] : []),
        ],
      };
    }
    case 8: {
      const e = sum(sel.s.map((x) => x.session.expected));
      const v = sum(sel.s.map((x) => x.session.verified));
      return { unit: "pct", value: sel.s.length ? f.countVariance(v, e) : null, secondary: [{ key: "match", label: "Match rate", value: f.matchRate(sel.s.map((x) => x.session), COUNT_TOLERANCE_PCT), unit: "pct" }] };
    }
    case 9: {
      const dm = sel.s.flatMap((x) => x.review.decisionMinutes);
      const reviewed = sum(sel.s.map((x) => x.review.reviewed));
      return {
        unit: "pct",
        value: sel.s.length ? f.confirmRate(sum(sel.s.map((x) => x.review.confirmed)), sum(sel.s.map((x) => x.review.rejected))) : null,
        secondary: [
          { key: "ttr", label: "Median time to review", value: f.median(dm), unit: "minutes" },
          { key: "ttr90", label: "P90 time to review", value: f.percentile(dm, 90), unit: "minutes" },
          { key: "sla", label: "SLA compliance", value: f.slaCompliance(f.countWithin(dm, REVIEW_SLA_MINUTES), reviewed), unit: "pct" },
        ],
      };
    }
    case 10: {
      const cams = sel.s.flatMap((x) => x.cameras);
      return {
        unit: "pct",
        value: f.cameraUptime(sum(cams.map((x) => x.scheduledHours)), sum(cams.map((x) => x.offlineHours))),
        secondary: [{ key: "analytics", label: "Analytics coverage", value: f.analyticsCoverage(sum(cams.map((x) => x.healthyHours)), sum(cams.map((x) => x.scheduledHours))), unit: "pct" }],
      };
    }
  }
}

function coverageOf(sel: Sel): number | null {
  return sel.h.length === 0 ? null : (sel.covered.length / sel.h.length) * 100;
}

// ---- helpers for charts ---------------------------------------------------

function gaps(values: (number | null)[]): { from: number; to: number }[] {
  const out: { from: number; to: number }[] = [];
  let start = -1;
  values.forEach((v, i) => {
    if (v === null && start < 0) start = i;
    if (v !== null && start >= 0) { out.push({ from: start, to: i - 1 }); start = -1; }
  });
  if (start >= 0) out.push({ from: start, to: values.length - 1 });
  return out;
}

type Draft = ChartPayload extends infer T ? (T extends ChartPayload ? Omit<T, "summary" | "includesUnconfirmed"> : never) : never;

function summarise(title: string, c: Draft, includesUnconfirmed: boolean): string {
  const note = includesUnconfirmed ? " Includes unconfirmed events." : "";
  const base = `${title}.`;
  const none = `${base} No data in this view.`;
  if (c.empty) return none;
  switch (c.shape) {
    case "series": {
      const main = c.series[0];
      if (!main) return none;
      const pts = main.values.map((v, i) => ({ v, i })).filter((p): p is { v: number; i: number } => nn(p.v));
      if (!pts.length) return none;
      const hi = pts.reduce((a, b) => (b.v > a.v ? b : a));
      const lo = pts.reduce((a, b) => (b.v < a.v ? b : a));
      const g = gaps(main.values).length;
      return `${base} ${main.name}: highest ${num(hi.v)} at ${c.categories[hi.i]}, lowest ${num(lo.v)} at ${c.categories[lo.i]}.${g ? ` ${g} period${g > 1 ? "s" : ""} with no data.` : ""}${note}`;
    }
    case "matrix": {
      let best = { v: -1, x: 0, y: 0 };
      c.cells.forEach((row, y) => row.forEach((v, x) => { if (nn(v) && v > best.v) best = { v, x, y }; }));
      return best.v < 0 ? none : `${base} Highest value ${num(best.v)} for ${c.yLabels[best.y]} and ${c.xLabels[best.x]}.${note}`;
    }
    case "states": return `${base} ${c.rows.length} rows across ${c.slots.length} hours. Hatched cells have no data.`;
    case "histogram": return `${base} Median ${num(c.p50)} seconds, P90 ${num(c.p90)} seconds.${c.takt ? ` Takt ${c.takt} seconds.` : ""}`;
    case "box": return `${base} Overall median ${num(c.overallMedian)} seconds.`;
    case "scatter": return `${base} ${c.points.length} sessions. Points on the diagonal match the record.`;
    case "funnel": return `${base} ${c.steps.map((s) => `${s.name} ${num(s.value, 0)}`).join(", ")}.`;
    case "waterfall": return `${base} ${c.steps.map((s) => `${s.name} ${num(s.value)}`).join(", ")}.`;
    case "gauge": return `${base} ${num(c.value)} percent.`;
  }
}

// ---- charts -------------------------------------------------------------------

function buildChart(id: ChartPayload["id"], ctx: Ctx, sel: Sel, prev: Sel | null, d0: number, d1: number): Draft {
  const c = sel.covered;
  const u = ctx.all;
  const days = byDay(sel, d0, d1).filter((d) => d.sel.h.length > 0);
  const dayCats = days.map((d) => dayLabel(d.day));
  const sh = ctx.filters.shift;
  const hourSet = Array.from({ length: 24 }, (_, i) => i).filter((h) => sh === "all" || (sh === "A" ? h >= 6 && h < 14 : sh === "B" ? h >= 14 && h < 22 : h >= 22 || h < 6));
  const unit1: UnitCode = vocabFor(ctx.pack).rate === "minute" ? "per_minute" : "per_hour";

  switch (id) {
    case "throughput-line": {
      const perHour = (s: Sel) => hourSet.map((h) => {
        const hs = s.covered.filter((x) => x.hour === h);
        if (!hs.length) return null;
        const items = sum(hs.map((x) => sum(x.inBy)));
        return unit1 === "per_minute" ? f.throughputPerMinute(items, hs.length) : f.throughputPerHour(items, hs.length);
      });
      const cur = perHour(sel);
      const series: SeriesChart["series"] = [{ name: "Current period", values: cur, role: "main" }];
      if (prev) series.push({ name: "Previous period", values: perHour(prev), role: "previous" });
      const bands: { from: number; to: number; label: string }[] = [];
      for (const [name, a, b] of [["Shift A", 6, 13], ["Shift B", 14, 21], ["Shift C", 22, 23], ["Shift C", 0, 5]] as const) {
        const from = hourSet.indexOf(a);
        const to = hourSet.indexOf(b);
        if (from >= 0 && to >= 0) bands.push({ from, to, label: name });
      }
      return { id, kpi: 1, shape: "series", unit: unit1, categories: hourSet.map(hh), series, bands, gaps: gaps(cur), target: ctx.site.targets[1] ?? null, empty: cur.every((v) => v === null) };
    }
    case "throughput-stack": {
      const series = ITEM_TYPES.map((name, t) => ({ name, stack: "items", values: days.map((d) => (d.sel.covered.length ? sum(d.sel.covered.map((x) => x.inBy[t]!)) : null)) }));
      return { id, kpi: 1, shape: "series", unit: "count", categories: dayCats, series, gaps: gaps(series[0]!.values), empty: days.length === 0 || series[0]!.values.every((v) => v === null) };
    }
    case "defect-p": {
      const def = (s: Sel) => sum(s.covered.map((x) => x.defC + (u ? x.defU : 0)));
      const insp = (s: Sel) => sum(s.covered.map((x) => x.inspected));
      const pBar = insp(sel) > 0 ? def(sel) / insp(sel) : null;
      const rows = days.map((d) => ({ p: f.defectRate(def(d.sel), insp(d.sel)), lim: f.pChartLimits(pBar, insp(d.sel)) }));
      const p = rows.map((r) => r.p);
      return {
        id, kpi: 2, shape: "series", unit: "pct", categories: dayCats,
        series: [
          { name: "Defect rate", values: p, role: "main" },
          { name: "Centre line", values: rows.map((r) => r.lim?.centre ?? null), role: "limit" },
          { name: "Upper limit", values: rows.map((r) => r.lim?.ucl ?? null), role: "limit" },
          { name: "Lower limit", values: rows.map((r) => r.lim?.lcl ?? null), role: "limit" },
        ],
        gaps: gaps(p), empty: p.every((v) => v === null),
      };
    }
    case "defect-pareto": {
      const p = f.pareto(DEFECT_TYPES.map((name, i) => ({ name, count: sum(c.map((x) => x.defTypeC[i]! + (u ? x.defTypeU[i]! : 0))) })));
      return { id, kpi: 2, shape: "series", unit: "count", categories: p.map((x) => x.name), series: [{ name: "Defects", values: p.map((x) => x.count), role: "main" }, { name: "Cumulative share (%)", values: p.map((x) => x.cumulativePct), role: "cumulative" }], empty: c.length === 0 };
    }
    case "yield-line": {
      const rows = days.map((d) => {
        const cc = d.sel.covered;
        const fpy = f.firstPassYield(sum(cc.map((x) => x.passedFirst)), sum(cc.map((x) => x.started)));
        const ys = STAGES.map((_, k) => f.pct(sum(cc.map((x) => x.stagePass[k]!)), sum(cc.map((x) => x.stageIn[k]!))));
        return { fpy, rolled: f.rolledYield(ys) };
      });
      return { id, kpi: 3, shape: "series", unit: "pct", categories: dayCats, series: [{ name: "First-pass yield", values: rows.map((r) => r.fpy), role: "main" }, { name: "Rolled yield", values: rows.map((r) => r.rolled), role: "dashed" }], gaps: gaps(rows.map((r) => r.fpy)), target: ctx.site.targets[3] ?? null, empty: rows.every((r) => r.fpy === null) };
    }
    case "yield-waterfall": {
      const ys = STAGES.map((_, k) => f.pct(sum(c.map((x) => x.stagePass[k]!)), sum(c.map((x) => x.stageIn[k]!))));
      const cum = ys.map((_, k) => f.rolledYield(ys.slice(0, k + 1)));
      const steps: Extract<ChartPayload, { shape: "waterfall" }>["steps"] = [{ name: "Started", value: c.length ? 100 : null, kind: "total" }];
      cum.forEach((v, k) => {
        const before = k === 0 ? (c.length ? 100 : null) : cum[k - 1]!;
        steps.push({ name: STAGES[k]!, value: v !== null && before !== null ? before - v : null, kind: "loss" });
      });
      steps.push({ name: "Rolled yield", value: cum[cum.length - 1] ?? null, kind: "total" });
      return { id, kpi: 3, shape: "waterfall", unit: "pct", steps, empty: c.length === 0 };
    }
    case "yield-plot": {
      const p = ctx.facts.plots;
      return {
        id, kpi: 3, shape: "series", unit: "count", categories: p.map((x) => x.plot),
        series: [{ name: "Plot yield", values: p.map((x) => x.plotYield), role: "main" }, { name: "Control yield", values: p.map((x) => x.controlYield), role: "previous" }, { name: "Uplift (%)", values: p.map((x) => f.agriUplift(x.plotYield, x.controlYield)), role: "dashed" }],
        empty: p.length === 0,
      };
    }
    case "purity-stack": {
      const shiftsShown = sh === "all" ? (["A", "B", "C"] as const) : ([sh] as const);
      const cats: string[] = [];
      const correctV: (number | null)[] = [];
      const contamV: (number | null)[] = [];
      for (let b = 0; b < 4; b++) for (const s of shiftsShown) {
        const cc = c.filter((x) => x.shift === s);
        const correct = sum(cc.map((x) => x.binClassC[b]![b]!));
        const total = sum(cc.map((x) => sum(x.binClassC[b]!) + (u ? sum(x.binClassU[b]!) : 0)));
        const p = f.purity(correct, total);
        cats.push(`${BINS[b]} · ${s}`);
        correctV.push(p);
        contamV.push(f.contamination(p));
      }
      return { id, kpi: 4, shape: "series", unit: "pct", categories: cats, series: [{ name: "Correct class", values: correctV, stack: "p" }, { name: "Contamination", values: contamV, stack: "p" }], gaps: gaps(correctV), empty: correctV.every((v) => v === null) };
    }
    case "purity-heat": {
      const cells = BINS.map((_, b) => CLASSES.map((__, k) => {
        if (k === b) return c.length ? 0 : null;
        const total = sum(c.map((x) => sum(x.binClassC[b]!) + (u ? sum(x.binClassU[b]!) : 0)));
        return f.pct(sum(c.map((x) => x.binClassC[b]![k]! + (u ? x.binClassU[b]![k]! : 0))), total);
      }));
      return { id, kpi: 4, shape: "matrix", unit: "pct", xLabels: CLASSES, yLabels: BINS, cells, max: Math.max(1, ...cells.flat().filter(nn)), empty: c.length === 0 };
    }
    case "safety-heat": {
      const cells = ctx.site.zones.map((_, z) => hourSet.map((h) => {
        const hs = c.filter((x) => x.hour === h);
        return hs.length ? f.violationRate(sum(hs.map((x) => x.violC[z]! + (u ? x.violU[z]! : 0))), sum(hs.map((x) => x.personHours[z]!))) : null;
      }));
      return { id, kpi: 5, shape: "matrix", unit: "per_1000_ph", xLabels: hourSet.map(hh), yLabels: ctx.site.zones, cells, max: Math.max(1, ...cells.flat().filter(nn)), empty: c.length === 0 };
    }
    case "safety-trend": {
      const r = days.map((d) => f.violationRate(sum(d.sel.covered.map((x) => sum(x.violC) + (u ? sum(x.violU) : 0))), sum(d.sel.covered.map((x) => sum(x.personHours)))));
      return { id, kpi: 5, shape: "series", unit: "per_1000_ph", categories: dayCats, series: [{ name: "Violation rate", values: r, role: "main" }, { name: "3-day moving average", values: f.movingAverage(r, 3), role: "average" }], gaps: gaps(r), empty: r.every((v) => v === null) };
    }
    case "safety-pareto": {
      const p = f.pareto(VIOLATION_TYPES.map((name, i) => ({ name, count: sum(c.map((x) => x.violTypeC[i]! + (u ? x.violTypeU[i]! : 0))) })));
      return { id, kpi: 5, shape: "series", unit: "count", categories: p.map((x) => x.name), series: [{ name: "Violations", values: p.map((x) => x.count), role: "main" }, { name: "Cumulative share (%)", values: p.map((x) => x.cumulativePct), role: "cumulative" }], empty: c.length === 0 };
    }
    case "util-bar": {
      const sched = c.filter((x) => x.scheduled);
      const rows = ctx.site.assets.map((_, a) => {
        const m = [0, 1, 2, 3].map((i) => sum(sched.map((x) => x.assetMin[a]![i]!)));
        const total = sum(m);
        return m.map((v) => f.pct(v, total));
      });
      return {
        id, kpi: 6, shape: "series", unit: "pct", categories: ctx.site.assets,
        series: ["Active", "Idle", "Stopped", "No data"].map((name, i) => ({ name, stack: "t", values: rows.map((r) => r[i] ?? null) })),
        empty: sched.length === 0,
      };
    }
    case "util-timeline": {
      const last = [...days].reverse().find((d) => d.sel.h.some((x) => x.scheduled));
      const slots = hourSet.filter((h) => h >= 6 && h < 22);
      const states = ctx.site.assets.map((_, a) => slots.map((h) => {
        const x = last?.sel.h.find((y) => y.hour === h);
        if (!x) return null;
        if (!x.covered) return 3;
        const m = x.assetMin[a]!;
        if (m[3] > 30) return 3;
        return m[0] >= m[1] && m[0] >= m[2] ? 0 : m[1] >= m[2] ? 1 : 2;
      }));
      return { id, kpi: 6, shape: "states", rows: ctx.site.assets, slots: slots.map(hh), states, empty: !last };
    }
    case "cycle-hist": {
      const d = c.flatMap((x) => x.cycles.flat());
      if (!d.length) return { id, kpi: 7, shape: "histogram", unit: "seconds", bins: [], p50: null, p90: null, takt: ctx.site.takt, empty: true };
      const start = Math.floor(Math.min(...d) / 5) * 5;
      const count = Math.min(18, Math.ceil((Math.max(...d) - start) / 5) + 1);
      const bins = f.histogram(d, 5, start, count).map((b) => ({ ...b, label: `${b.from} to ${b.to}` }));
      return { id, kpi: 7, shape: "histogram", unit: "seconds", bins, p50: f.median(d), p90: f.percentile(d, 90), takt: ctx.site.takt, empty: false };
    }
    case "cycle-box": {
      const boxes = ctx.site.lines.map((_, l) => {
        const d = c.flatMap((x) => x.cycles[l] ?? []);
        const q = [0, 25, 50, 75, 100].map((p) => f.percentile(d, p));
        return q.every(nn) ? (q as [number, number, number, number, number]) : null;
      });
      return { id, kpi: 7, shape: "box", unit: "seconds", categories: ctx.site.lines, boxes, overallMedian: f.median(c.flatMap((x) => x.cycles.flat())), empty: c.length === 0 };
    }
    case "count-scatter": {
      const pts = sel.s.map((x) => ({ label: `${dayLabel(x.day)} · Shift ${x.shift}`, expected: x.session.expected, observed: x.session.verified }));
      return { id, kpi: 8, shape: "scatter", points: pts, max: Math.ceil(Math.max(0, ...pts.flatMap((p) => [p.expected, p.observed])) / 50) * 50, empty: pts.length === 0 };
    }
    case "count-variance": {
      const shown = (sh === "all" ? ["A", "B", "C"] : [sh]) as string[];
      const v = shown.map((s) => {
        const ss = sel.s.filter((x) => x.shift === s);
        return ss.length ? f.countVariance(sum(ss.map((x) => x.session.verified)), sum(ss.map((x) => x.session.expected))) : null;
      });
      return { id, kpi: 8, shape: "series", unit: "pct", categories: shown.map((s) => `Shift ${s}`), series: [{ name: "Variance against record", values: v, role: "main" }], empty: v.every((x) => x === null) };
    }
    case "review-funnel": {
      const t = (k: "detected" | "reviewed" | "confirmed" | "resolved") => sum(sel.s.map((x) => x.review[k]));
      return { id, kpi: 9, shape: "funnel", steps: [{ name: "Detected", value: t("detected") }, { name: "Reviewed", value: t("reviewed") }, { name: "Confirmed", value: t("confirmed") }, { name: "Resolved", value: t("resolved") }], empty: sel.s.length === 0 };
    }
    case "review-line": {
      const sd = byDay(sel, d0, d1).filter((d) => d.sel.s.length > 0);
      const dm = (d: { sel: Sel }) => d.sel.s.flatMap((x) => x.review.decisionMinutes);
      const med = sd.map((d) => f.median(dm(d)));
      return { id, kpi: 9, shape: "series", unit: "minutes", categories: sd.map((d) => dayLabel(d.day)), series: [{ name: "Median", values: med, role: "main" }, { name: "P90", values: sd.map((d) => f.percentile(dm(d), 90)), role: "dashed" }], gaps: gaps(med), threshold: { label: `SLA ${REVIEW_SLA_MINUTES} minutes`, value: REVIEW_SLA_MINUTES }, empty: sd.length === 0 };
    }
    case "coverage-cal": {
      const sd = byDay(sel, d0, d1).filter((d) => d.sel.s.length > 0);
      const rows = Array.from({ length: ctx.site.cameras }, (_, i) => `Cam-${String(i + 1).padStart(2, "0")}`);
      const cells = rows.map((_, i) => sd.map((d) => {
        const cs = d.sel.s.map((x) => x.cameras[i]!);
        return f.cameraUptime(sum(cs.map((x) => x.scheduledHours)), sum(cs.map((x) => x.offlineHours)));
      }));
      return { id, kpi: 10, shape: "matrix", unit: "pct", xLabels: sd.map((d) => dayLabel(d.day)), yLabels: rows, cells, max: 100, empty: sd.length === 0 };
    }
    case "coverage-line": {
      const sd = byDay(sel, d0, d1).filter((d) => d.sel.s.length > 0);
      const cams = (d: { sel: Sel }) => d.sel.s.flatMap((x) => x.cameras);
      const up = sd.map((d) => f.cameraUptime(sum(cams(d).map((x) => x.scheduledHours)), sum(cams(d).map((x) => x.offlineHours))));
      return { id, kpi: 10, shape: "series", unit: "pct", categories: sd.map((d) => dayLabel(d.day)), series: [{ name: "Camera uptime", values: up, role: "main" }, { name: "Analytics coverage", values: sd.map((d) => f.analyticsCoverage(sum(cams(d).map((x) => x.healthyHours)), sum(cams(d).map((x) => x.scheduledHours)))), role: "dashed" }], gaps: gaps(up), target: ctx.site.targets[10] ?? null, empty: sd.length === 0 };
    }
    case "coverage-gauge": {
      const kv = kpiValue(10, sel, ctx);
      return { id, kpi: 10, shape: "gauge", unit: "pct", value: kv.value, label: "Camera uptime", empty: kv.value === null };
    }
  }
}

// ---- the payload ------------------------------------------------------------

const clampDay = (n: number) => Math.min(DAYS - 1, Math.max(0, n));

export function buildDashboard(filters: Filters, scenario: Scenario): DashboardPayload {
  const site = siteById(filters.site);
  const facts = factsFor(site.id, scenario === "lowcoverage");
  const all = filters.basis === "all";
  const activePacks = filters.pack === "all" ? site.packs : site.packs.includes(filters.pack) ? [filters.pack] : site.packs;
  const pack: PackId | null = filters.pack !== "all" && site.packs.includes(filters.pack) ? filters.pack : site.packs.length === 1 ? site.packs[0]! : null;
  const ctx: Ctx = { site, facts, filters, all, pack };
  const kpis = (Object.keys(KPI_CATALOGUE).map(Number) as KpiId[]).filter((k) => KPI_CATALOGUE[k].packs.some((p) => activePacks.includes(p)));

  const rawFrom = dayIndex(filters.from);
  const rawTo = dayIndex(filters.to);
  const length = Math.max(1, rawTo - rawFrom + 1);
  const d0 = clampDay(rawFrom);
  const d1 = clampDay(rawTo);
  const inWindow = rawTo >= 0 && rawFrom <= DAYS - 1;
  const sel: Sel = inWindow ? select(ctx, d0, d1) : { h: [], covered: [], s: [] };
  const prevFrom = rawFrom - length;
  const prevTo = rawFrom - 1;
  const prevSel = filters.compare && prevTo >= 0 ? select(ctx, Math.max(0, prevFrom), prevTo) : null;
  const hasData = site.hasData && scenario !== "empty" && sel.h.length + sel.s.length > 0;

  const offline = scenario === "offline" && site.edgeBoxes > 0 ? [{ boxId: "EB-04", lastSync: new Date(AS_OF.getTime() - 195 * 60_000).toISOString() }] : [];
  const events = scenario === "empty" ? [] : eventsFor(site.id, AS_OF);
  const open = events.filter((e) => !e.resolved);
  const sev = (s: Severity) => open.filter((e) => e.severity === s).length;
  const queue = open.filter((e) => e.status === "unconfirmed");
  const alerts = open.filter((e) => e.severity === "critical" || e.severity === "high");
  const attention: Attention = {
    openBySeverity: { critical: sev("critical"), high: sev("high"), medium: sev("medium"), low: sev("low") },
    openTotal: open.length,
    reviewQueue: { count: queue.length, oldestMinutes: queue.length ? Math.max(...queue.map((e) => e.minutesAgo)) : null },
    alerts: { confirmed: alerts.filter((e) => e.status === "confirmed").length, unconfirmed: alerts.filter((e) => e.status === "unconfirmed").length, total: alerts.length },
    cameras: { online: Math.max(0, site.cameras - (offline.length ? 2 : 0)), total: site.cameras },
    edgeBoxes: { healthy: site.edgeBoxes - offline.length, total: site.edgeBoxes },
  };

  const spanDays = d1 - d0 + 1;
  const tiles: TileData[] = hasData
    ? kpis.map((kpi) => {
        const def = KPI_CATALOGUE[kpi];
        const kv = kpiValue(kpi, sel, ctx);
        const pv = prevSel ? kpiValue(kpi, prevSel, ctx).value : null;
        let change: TileData["change"] = null;
        if (kv.value !== null && pv !== null) {
          const pp = f.changePoints(kv.value, pv);
          const pc = f.changePct(kv.value, pv);
          if (kv.unit === "pct" && pp !== null) change = { kind: "pp", value: pp };
          else if (kv.unit !== "pct" && pc !== null) change = { kind: "pct", value: pc };
        }
        const spark = spanDays > 1
          ? byDay(sel, d0, d1).map((d) => kpiValue(kpi, d.sel, ctx).value)
          : Array.from(new Set(sel.h.map((x) => x.hour))).sort((a, b) => a - b).map((h) => kpiValue(kpi, sub(sel, (x) => x.hour === h, () => true), ctx).value);
        let cov = coverageOf(sel);
        if (kpi === 6) {
          const s = sel.covered.filter((x) => x.scheduled);
          const total = sum(s.map((x) => x.assetMin.length * 60));
          const noData = sum(s.map((x) => sum(x.assetMin.map((m) => m[3]))));
          cov = total ? ((total - noData) / total) * 100 : null;
        }
        return { kpi, unit: kv.unit, value: kv.value, previous: pv, change, spark, target: site.targets[kpi] ?? null, coverage: cov, includesUnconfirmed: all && def.eventBased, secondary: kv.secondary };
      })
    : [];

  const charts: ChartPayload[] = [];
  if (hasData) {
    for (const k of kpis) for (const id of KPI_CATALOGUE[k].charts) {
      if (id === "yield-plot" && !(site.packs.includes("agriculture") && activePacks.includes("agriculture"))) continue;
      const draft = buildChart(id, ctx, sel, prevSel, d0, d1);
      const includes = all && KPI_CATALOGUE[draft.kpi].eventBased;
      charts.push({ ...draft, includesUnconfirmed: includes, summary: summarise(chartTitle(id, pack), draft, includes) } as ChartPayload);
    }
  }

  const latest = events.filter((e) => e.status === "confirmed").slice(0, 4).map((e) => ({ id: e.id, title: e.title, zone: e.zone, camera: e.camera, severity: e.severity, at: e.at, status: e.status, image: e.image }));
  const zones = site.zones.map((z, i) => ({ id: z, label: z, x: 4 + (i % 3) * 32, y: 8 + Math.floor(i / 3) * 44, w: 29, h: 38 }));
  const pins: MapPin[] = Array.from({ length: site.cameras }, (_, i) => {
    const zone = site.zones[i % Math.max(1, site.zones.length)] ?? "Zone A";
    const zoneEvents = open.filter((e) => e.zone === zone);
    const first = i < site.zones.length;
    const status: MapPin["status"] = offline.length && i >= site.cameras - 2 ? "offline" : first && zoneEvents.some((e) => e.severity === "critical") ? "critical" : first && zoneEvents.some((e) => e.severity === "high") ? "alert" : "ok";
    const z = zones.find((x) => x.id === zone) ?? zones[0];
    const n = Math.floor(i / Math.max(1, zones.length));
    const label = `Cam-${String(i + 1).padStart(2, "0")}`;
    return { id: label, label, zone, status, x: (z?.x ?? 0) + 6 + (n % 3) * 9, y: (z?.y ?? 0) + 12 + Math.floor(n / 3) * 13 };
  });

  const aiSummary = hasData
    ? {
        text: `${attention.openTotal} events are open, ${attention.openBySeverity.critical} of them critical. ${attention.reviewQueue.count} events wait for review.${attention.reviewQueue.oldestMinutes !== null ? ` The oldest has waited ${Math.floor(attention.reviewQueue.oldestMinutes / 60)} hours ${attention.reviewQueue.oldestMinutes % 60} minutes.` : ""} The text uses logged events and tracker counts only. The model did not count or decide anything.`,
        generatedAt: AS_OF.toISOString(),
        approval: site.id === "site-01" ? ("approved" as const) : ("pending" as const),
        approvedBy: site.id === "site-01" ? "Site Manager" : null,
        eventIds: open.filter((e) => e.severity === "critical").slice(0, 3).map((e) => e.id),
      }
    : null;

  return {
    sample: true,
    meta: {
      siteId: site.id, siteName: site.name, enabledPacks: site.packs, vocabPack: pack, asOf: AS_OF.toISOString(),
      coverage: hasData ? coverageOf(sel) : null, lowCoverageThreshold: LOW_COVERAGE_THRESHOLD, basis: filters.basis, kpis: hasData ? kpis : [],
      edgeOffline: offline, hasData, newSite: !site.hasData || scenario === "empty",
    },
    attention, tiles, charts, siteMap: { zones, pins }, latestEvents: latest, aiSummary,
  };
}
