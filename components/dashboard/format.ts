import type { KpiId, TileData, UnitCode } from "@/lib/dashboard/types";
import { KPI_CATALOGUE } from "@/lib/dashboard/config";

/** Display formatting only. No KPI arithmetic happens here. */

export const NO_DATA = "No data";

export function nf(n: number, max = 1): string {
  return n.toLocaleString("en-IN", { maximumFractionDigits: max, minimumFractionDigits: 0 });
}

const DIGITS: Record<UnitCode | "count", number> = { per_hour: 0, per_minute: 1, pct: 1, per_1000_ph: 1, seconds: 1, minutes: 1, count: 0 };

export function formatValue(value: number | null, unit: UnitCode | "count"): string {
  return value === null ? NO_DATA : nf(value, DIGITS[unit]);
}

export function unitSuffix(unit: UnitCode | "count"): string {
  switch (unit) {
    case "pct": return "%";
    case "seconds": return " s";
    case "minutes": return " min";
    case "per_hour": return " per hour";
    case "per_minute": return " per minute";
    case "per_1000_ph": return " per 1,000 person-hours";
    default: return "";
  }
}

export function formatWithUnit(value: number | null, unit: UnitCode | "count"): string {
  return value === null ? NO_DATA : `${formatValue(value, unit)}${unitSuffix(unit)}`;
}

export interface ChangeView { text: string; tone: "good" | "bad" | "flat"; word: string; arrow: "up" | "down" | "flat" }

export function changeView(change: TileData["change"], kpi: KpiId): ChangeView | null {
  if (!change) return null;
  const rounded = Math.round(change.value * 10) / 10;
  const good = KPI_CATALOGUE[kpi].good;
  const arrow = rounded > 0 ? "up" : rounded < 0 ? "down" : "flat";
  const tone = arrow === "flat" ? "flat" : (arrow === "up") === (good === "up") ? "good" : "bad";
  const sign = rounded > 0 ? "+" : rounded < 0 ? "-" : "";
  const text = `${sign}${nf(Math.abs(rounded), 1)}${change.kind === "pp" ? " pp" : "%"}`;
  return { text, tone, arrow, word: tone === "good" ? "better" : tone === "bad" ? "worse" : "no change" };
}

export function ageText(minutes: number | null): string {
  if (minutes === null) return "None waiting";
  const h = Math.floor(minutes / 60);
  return h > 0 ? `${h}h ${minutes % 60}m` : `${minutes}m`;
}
