import type { ChartPayload } from "@/lib/dashboard/types";
import { formatValue } from "./format";

/** Turns a chart payload into rows for the data table and the CSV. Values are passed through, never recalculated. */
export interface TableData {
  columns: string[];
  rows: (string | number | null)[][];
}

const STATE_NAMES = ["Active", "Idle", "Stopped", "No data"];

export function chartTable(c: ChartPayload): TableData {
  switch (c.shape) {
    case "series":
      return { columns: ["Category", ...c.series.map((s) => s.name)], rows: c.categories.map((cat, i) => [cat, ...c.series.map((s) => s.values[i] ?? null)]) };
    case "matrix":
      return { columns: ["", ...c.xLabels], rows: c.yLabels.map((y, yi) => [y, ...c.xLabels.map((_, xi) => c.cells[yi]?.[xi] ?? null)]) };
    case "states":
      return { columns: ["Row", ...c.slots], rows: c.rows.map((r, ri) => [r, ...c.slots.map((_, si) => { const s = c.states[ri]?.[si]; return s === null || s === undefined ? "Not scheduled" : STATE_NAMES[s] ?? ""; })]) };
    case "histogram":
      return {
        columns: ["Bin (seconds)", "Cycles"],
        rows: [...c.bins.map((b) => [b.label, b.count]), ["Median", c.p50], ["P90", c.p90], ...(c.takt !== null ? [["Takt", c.takt]] : [])] as (string | number | null)[][],
      };
    case "box":
      return { columns: ["Line", "Minimum", "Quartile 1", "Median", "Quartile 3", "Maximum"], rows: c.categories.map((cat, i) => [cat, ...(c.boxes[i] ?? [null, null, null, null, null])]) };
    case "scatter":
      return { columns: ["Session", "Expected", "Observed"], rows: c.points.map((p) => [p.label, p.expected, p.observed]) };
    case "funnel":
      return { columns: ["Stage", "Events"], rows: c.steps.map((s) => [s.name, s.value]) };
    case "waterfall":
      return { columns: ["Step", "Percentage points"], rows: c.steps.map((s) => [s.name, s.value]) };
    case "gauge":
      return { columns: ["Measure", "Percent"], rows: [[c.label, c.value]] };
  }
}

export function displayCell(v: string | number | null): string {
  if (v === null) return "No data";
  return typeof v === "number" ? formatValue(v, "pct").replace(/\.0$/, "") : v;
}

export function toCsv(t: TableData): string {
  const esc = (v: string | number | null) => {
    const s = v === null ? "" : String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return [t.columns, ...t.rows].map((r) => r.map(esc).join(",")).join("\n");
}
