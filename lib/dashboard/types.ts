export type KpiId = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;
export const KPI_IDS: KpiId[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

export type PackId = "manufacturing" | "food-processing" | "garbage-segregation" | "sports" | "electronics" | "construction" | "inventory" | "agriculture";
export type RoleId = "viewer" | "reviewer" | "site-manager" | "executive";
export type ShiftId = "all" | "A" | "B" | "C";
export type Basis = "confirmed" | "all";
export type LensId = "overview" | "output" | "quality" | "safety" | "review";
export type Scenario = "ok" | "loading" | "error" | "flaky" | "forbidden" | "empty" | "offline" | "lowcoverage";
export type UnitCode = "per_hour" | "per_minute" | "pct" | "per_1000_ph" | "seconds" | "minutes";

export type ChartId =
  | "throughput-line" | "throughput-stack" | "defect-p" | "defect-pareto" | "yield-line" | "yield-waterfall" | "yield-plot"
  | "purity-stack" | "purity-heat" | "safety-heat" | "safety-trend" | "safety-pareto" | "util-bar" | "util-timeline"
  | "cycle-hist" | "cycle-box" | "count-scatter" | "count-variance" | "review-funnel" | "review-line"
  | "coverage-cal" | "coverage-line" | "coverage-gauge";

export type ChartType = "line" | "stacked-column" | "p-chart" | "pareto" | "waterfall" | "bar" | "stacked-bar" | "heatmap" | "state-timeline" | "histogram" | "box-plot" | "scatter" | "column" | "funnel" | "calendar-heatmap" | "gauge";

export interface Filters {
  site: string;
  /** ISO dates, inclusive. */
  from: string;
  to: string;
  shift: ShiftId;
  pack: PackId | "all";
  compare: boolean;
  basis: Basis;
}

/** What the API returns for one KPI tile. The UI shows these numbers as they are. */
export interface TileData {
  kpi: KpiId;
  unit: UnitCode;
  value: number | null;
  previous: number | null;
  /** Change against the previous period. "pct" is percent change, "pp" is percentage points. Null when there is nothing to compare. */
  change: { kind: "pct" | "pp"; value: number } | null;
  spark: (number | null)[];
  target: number | null;
  /** Share of scheduled hours that had data, 0 to 100. */
  coverage: number | null;
  includesUnconfirmed: boolean;
  /** Extra lines such as net count, P90 or match rate. Values are preformatted by the API as numbers with a unit code. */
  secondary: { key: string; label: string; value: number | null; unit: UnitCode | "count" }[];
}

interface ChartBase {
  id: ChartId;
  kpi: KpiId;
  includesUnconfirmed: boolean;
  /** True when no data fell in the filters. */
  empty: boolean;
  /** Plain sentence for screen readers, written by the API from the aggregates. */
  summary: string;
}
export interface SeriesChart extends ChartBase {
  shape: "series";
  unit: UnitCode | "count";
  categories: string[];
  series: { name: string; values: (number | null)[]; role?: "main" | "previous" | "limit" | "cumulative" | "average" | "dashed"; stack?: string }[];
  /** Index ranges of categories to shade, such as shift bands. */
  bands?: { from: number; to: number; label: string }[];
  /** Index ranges of categories with no data. */
  gaps?: { from: number; to: number }[];
  target?: number | null;
  threshold?: { label: string; value: number } | null;
  axisMax?: number;
}
export interface MatrixChart extends ChartBase {
  shape: "matrix";
  unit: UnitCode | "count";
  xLabels: string[];
  yLabels: string[];
  /** cells[y][x]. Null means no data. */
  cells: (number | null)[][];
  max: number;
}
export interface StatesChart extends ChartBase {
  shape: "states";
  rows: string[];
  slots: string[];
  /** states[row][slot]. 0 active, 1 idle, 2 stopped, 3 no data, null not scheduled. */
  states: (number | null)[][];
}
export interface HistogramChart extends ChartBase {
  shape: "histogram";
  unit: UnitCode;
  bins: { label: string; from: number; to: number; count: number }[];
  p50: number | null;
  p90: number | null;
  takt: number | null;
}
export interface BoxChart extends ChartBase {
  shape: "box";
  unit: UnitCode;
  categories: string[];
  /** [min, q1, median, q3, max] or null. */
  boxes: ([number, number, number, number, number] | null)[];
  overallMedian: number | null;
}
export interface ScatterChart extends ChartBase {
  shape: "scatter";
  points: { label: string; expected: number; observed: number }[];
  max: number;
}
export interface FunnelChart extends ChartBase {
  shape: "funnel";
  steps: { name: string; value: number }[];
}
export interface WaterfallChart extends ChartBase {
  shape: "waterfall";
  unit: UnitCode;
  steps: { name: string; value: number | null; kind: "total" | "loss" }[];
}
export interface GaugeChart extends ChartBase {
  shape: "gauge";
  unit: UnitCode;
  value: number | null;
  label: string;
}
export type ChartPayload = SeriesChart | MatrixChart | StatesChart | HistogramChart | BoxChart | ScatterChart | FunnelChart | WaterfallChart | GaugeChart;

export type Severity = "critical" | "high" | "medium" | "low";
export interface Attention {
  openBySeverity: Record<Severity, number>;
  openTotal: number;
  reviewQueue: { count: number; oldestMinutes: number | null };
  alerts: { confirmed: number; unconfirmed: number; total: number };
  cameras: { online: number; total: number };
  edgeBoxes: { healthy: number; total: number };
}
export interface EventItem {
  id: string;
  title: string;
  zone: string;
  camera: string;
  severity: Severity;
  at: string;
  status: "confirmed" | "unconfirmed";
  image: string | null;
}
export interface MapPin {
  id: string;
  label: string;
  zone: string;
  x: number;
  y: number;
  status: "ok" | "alert" | "critical" | "offline";
}
export interface AiSummary {
  text: string;
  generatedAt: string;
  approval: "approved" | "pending";
  approvedBy: string | null;
  eventIds: string[];
}

export interface DashboardPayload {
  sample: boolean;
  meta: {
    siteId: string;
    siteName: string;
    /** Packs enabled on the site. */
    enabledPacks: PackId[];
    /** The pack whose vocabulary applies, or null when several packs are in view. */
    vocabPack: PackId | null;
    asOf: string;
    coverage: number | null;
    lowCoverageThreshold: number;
    basis: Basis;
    kpis: KpiId[];
    edgeOffline: { boxId: string; lastSync: string }[];
    hasData: boolean;
    /** True for a site that has no edge box data yet. */
    newSite: boolean;
  };
  attention: Attention;
  tiles: TileData[];
  charts: ChartPayload[];
  siteMap: { zones: { id: string; label: string; x: number; y: number; w: number; h: number }[]; pins: MapPin[] };
  latestEvents: EventItem[];
  aiSummary: AiSummary | null;
}

export interface SiteOption { id: string; name: string; packs: PackId[] }
