/**
 * The only place KPI arithmetic lives. Pure functions, no I/O.
 * Rules shared by every function:
 *  - A missing input (null, undefined, NaN, Infinity) gives null. Missing is never treated as zero.
 *  - A zero or negative denominator gives null.
 *  - A share whose part is negative or larger than its whole gives null, because the inputs are inconsistent.
 * The UI never calls these. The mock API calls them and the UI renders what the API returns.
 */

export type Num = number | null | undefined;

const ok = (n: Num): n is number => typeof n === "number" && Number.isFinite(n);

/** part / whole * 100, only when 0 <= part <= whole and whole > 0. */
export function pct(part: Num, whole: Num): number | null {
  if (!ok(part) || !ok(whole) || whole <= 0 || part < 0 || part > whole) return null;
  return (part / whole) * 100;
}

/** Percent change from previous to current. Null when previous is missing or not positive. */
export function changePct(current: Num, previous: Num): number | null {
  if (!ok(current) || !ok(previous) || previous <= 0) return null;
  return ((current - previous) / previous) * 100;
}

/** Percentage point difference, for values that are already percentages. */
export function changePoints(current: Num, previous: Num): number | null {
  if (!ok(current) || !ok(previous)) return null;
  return current - previous;
}

/** Sample statistics. The percentile uses linear interpolation between closest ranks (the R-7 method). Missing values are skipped. */
export function clean(values: readonly Num[]): number[] {
  return values.filter(ok);
}

export function percentile(values: readonly Num[], p: number): number | null {
  const v = clean(values).sort((a, b) => a - b);
  if (v.length === 0 || !ok(p) || p < 0 || p > 100) return null;
  const rank = (p / 100) * (v.length - 1);
  const lo = Math.floor(rank);
  const hi = Math.ceil(rank);
  return v[lo]! + (v[hi]! - v[lo]!) * (rank - lo);
}

export const median = (values: readonly Num[]) => percentile(values, 50);

/** Sample standard deviation (n minus 1). Needs at least two values. */
export function stdDev(values: readonly Num[]): number | null {
  const v = clean(values);
  if (v.length < 2) return null;
  const mean = v.reduce((a, b) => a + b, 0) / v.length;
  return Math.sqrt(v.reduce((a, b) => a + (b - mean) ** 2, 0) / (v.length - 1));
}

/** Simple trailing moving average. A window that holds any missing value gives null, so gaps stay gaps. */
export function movingAverage(values: readonly Num[], window: number): (number | null)[] {
  return values.map((_, i) => {
    if (i + 1 < window) return null;
    const slice = values.slice(i + 1 - window, i + 1);
    return slice.every(ok) ? slice.reduce((a, b) => a + (b as number), 0) / window : null;
  });
}

/** KPI 1. Throughput. */
export function throughputPerHour(items: Num, hours: Num): number | null {
  if (!ok(items) || !ok(hours) || hours <= 0 || items < 0) return null;
  return items / hours;
}
export function throughputPerMinute(items: Num, hours: Num): number | null {
  const perHour = throughputPerHour(items, hours);
  return perHour === null ? null : perHour / 60;
}
export function netCount(inCount: Num, outCount: Num): number | null {
  if (!ok(inCount) || !ok(outCount)) return null;
  return inCount - outCount;
}

/** KPI 2. Defect rate in percent, and the p-chart limits. p-bar is a proportion (0 to 1), n is the subgroup size. Limits are returned in percent. */
export const defectRate = pct;
export function pChartLimits(pBar: Num, n: Num): { centre: number; ucl: number; lcl: number } | null {
  if (!ok(pBar) || !ok(n) || n <= 0 || pBar < 0 || pBar > 1) return null;
  const spread = 3 * Math.sqrt((pBar * (1 - pBar)) / n);
  return { centre: pBar * 100, ucl: Math.min(1, pBar + spread) * 100, lcl: Math.max(0, pBar - spread) * 100 };
}

/** KPI 3. First pass yield, rolled throughput yield and agri uplift. Stage yields are percentages. */
export const firstPassYield = pct;
export function rolledYield(stageYieldsPct: readonly Num[]): number | null {
  if (stageYieldsPct.length === 0) return null;
  let product = 1;
  for (const y of stageYieldsPct) {
    if (!ok(y) || y < 0 || y > 100) return null;
    product *= y / 100;
  }
  return product * 100;
}
export function agriUplift(plotYield: Num, controlYield: Num): number | null {
  if (!ok(plotYield) || !ok(controlYield) || controlYield <= 0) return null;
  return ((plotYield - controlYield) / controlYield) * 100;
}

/** KPI 4. Segregation purity and contamination, in percent. */
export const purity = pct;
export function contamination(purityPct: Num): number | null {
  if (!ok(purityPct) || purityPct < 0 || purityPct > 100) return null;
  return 100 - purityPct;
}

/** KPI 5. Confirmed violations per 1,000 person-hours observed in monitored zones. */
export function violationRate(confirmedViolations: Num, personHours: Num): number | null {
  if (!ok(confirmedViolations) || !ok(personHours) || personHours <= 0 || confirmedViolations < 0) return null;
  return (confirmedViolations / personHours) * 1000;
}

/** KPI 6. Utilisation and idle. Time with no data is not part of the scheduled time passed in. */
export const utilisation = pct;
export const idleRate = pct;

/** KPI 7. Cycle and dwell time. Durations share one unit, and a cycle that ends before it starts is dropped. */
export function cycleTime(start: Num, end: Num): number | null {
  if (!ok(start) || !ok(end) || end < start) return null;
  return end - start;
}
export function cycleStats(durations: readonly Num[]): { median: number | null; p90: number | null; stdDev: number | null; count: number } {
  return { median: median(durations), p90: percentile(durations, 90), stdDev: stdDev(durations), count: clean(durations).length };
}
/** Cycles at or under takt divided by total cycles, in percent. Takt itself is included. */
export function taktAdherence(durations: readonly Num[], takt: Num): number | null {
  const v = clean(durations);
  if (!ok(takt) || takt <= 0 || v.length === 0) return null;
  return (v.filter((d) => d <= takt).length / v.length) * 100;
}

/** KPI 8. Count variance against record, and match rate. */
export function countVariance(verified: Num, expected: Num): number | null {
  if (!ok(verified) || !ok(expected) || expected <= 0 || verified < 0) return null;
  return ((verified - expected) / expected) * 100;
}
/** Sessions whose absolute variance is at or under the tolerance, divided by sessions that can be assessed. Sessions with no usable expected count are left out of both sides. */
export function matchRate(sessions: readonly { expected: Num; verified: Num }[], tolerancePct: Num): number | null {
  if (!ok(tolerancePct) || tolerancePct < 0) return null;
  const variances = sessions.map((s) => countVariance(s.verified, s.expected)).filter(ok);
  if (variances.length === 0) return null;
  return (variances.filter((v) => Math.abs(v) <= tolerancePct + 1e-9).length / variances.length) * 100;
}

/** KPI 9. Review and response. */
export function confirmRate(confirmed: Num, rejected: Num): number | null {
  if (!ok(confirmed) || !ok(rejected) || confirmed < 0 || rejected < 0) return null;
  return pct(confirmed, confirmed + rejected);
}
export function timeToReview(detectedAt: Num, decidedAt: Num): number | null {
  return cycleTime(detectedAt, decidedAt);
}
export const slaCompliance = pct;
export function countWithin(durations: readonly Num[], limit: Num): number | null {
  if (!ok(limit)) return null;
  return clean(durations).filter((d) => d <= limit).length;
}

/** KPI 10. Camera uptime and analytics coverage, in percent. */
export function cameraUptime(scheduledHours: Num, offlineHours: Num): number | null {
  if (!ok(scheduledHours) || !ok(offlineHours) || scheduledHours <= 0 || offlineHours < 0 || offlineHours > scheduledHours) return null;
  return ((scheduledHours - offlineHours) / scheduledHours) * 100;
}
export const analyticsCoverage = pct;

/** Chart helpers computed here so the UI only renders. */
export function pareto(items: readonly { name: string; count: number }[]): { name: string; count: number; cumulativePct: number | null }[] {
  const sorted = [...items].sort((a, b) => b.count - a.count);
  const total = sorted.reduce((a, b) => a + b.count, 0);
  let running = 0;
  return sorted.map((i) => {
    running += i.count;
    return { ...i, cumulativePct: total > 0 ? (running / total) * 100 : null };
  });
}

export function histogram(values: readonly Num[], binWidth: number, start: number, binCount: number): { from: number; to: number; count: number }[] {
  const bins = Array.from({ length: binCount }, (_, i) => ({ from: start + i * binWidth, to: start + (i + 1) * binWidth, count: 0 }));
  for (const v of clean(values)) {
    const idx = Math.min(binCount - 1, Math.max(0, Math.floor((v - start) / binWidth)));
    bins[idx]!.count += 1;
  }
  return bins;
}
