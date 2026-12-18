/** The sample data runs to this date. The page treats it as today until a real back end supplies the date. */
export const SAMPLE_TODAY = "2026-12-17";

export type RangeId = "today" | "7d" | "30d" | "custom";

export function addDays(iso: string, n: number): string {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

export function presetRange(range: Exclude<RangeId, "custom">): { from: string; to: string } {
  return range === "today" ? { from: SAMPLE_TODAY, to: SAMPLE_TODAY } : { from: addDays(SAMPLE_TODAY, range === "7d" ? -6 : -29), to: SAMPLE_TODAY };
}

export function formatDay(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}
export function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true, timeZone: "Asia/Kolkata" }).toUpperCase();
}
