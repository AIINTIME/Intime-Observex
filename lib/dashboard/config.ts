import type { ChartId, ChartType, KpiId, LensId, PackId, RoleId, UnitCode } from "./types";

/** Coverage below this share of scheduled hours raises the low-coverage warning. [TO CONFIRM] */
export const LOW_COVERAGE_THRESHOLD = 90;
/** Count variance within this many percent counts as a match. [TO CONFIRM] */
export const COUNT_TOLERANCE_PCT = 2;
/** Review SLA in minutes. [TO CONFIRM] */
export const REVIEW_SLA_MINUTES = 30;

export const PACKS: Record<PackId, { name: string }> = {
  manufacturing: { name: "Manufacturing" },
  "food-processing": { name: "Food processing" },
  "garbage-segregation": { name: "Garbage segregation" },
  sports: { name: "Sports" },
  electronics: { name: "Electronics" },
  construction: { name: "Construction" },
  inventory: { name: "Inventory" },
  agriculture: { name: "Agriculture" },
};

export const LENSES: { id: LensId; label: string; kpis: KpiId[] }[] = [
  { id: "overview", label: "Overview", kpis: [] },
  { id: "output", label: "Output and Efficiency", kpis: [1, 6, 7] },
  { id: "quality", label: "Quality and Yield", kpis: [2, 3, 4, 8] },
  { id: "safety", label: "Safety", kpis: [5] },
  { id: "review", label: "Review and Health", kpis: [9, 10] },
];

export interface KpiDef {
  id: KpiId;
  label: string;
  unit: UnitCode;
  /** Which direction is an improvement. */
  good: "up" | "down";
  chartTypes: ChartType[];
  charts: ChartId[];
  /** The chart shown on Overview. */
  primaryChart: ChartId;
  formula: string;
  denominator: string;
  /** Null means no target is set. Targets live on the site (see mock sites) and fill this at run time. */
  target: number | null;
  packs: PackId[];
  /** True when the value changes with the data basis switch. */
  eventBased: boolean;
}

const ALL: PackId[] = ["manufacturing", "food-processing", "garbage-segregation", "sports", "electronics", "construction", "inventory", "agriculture"];

export const KPI_CATALOGUE: Record<KpiId, KpiDef> = {
  1: {
    id: 1, label: "Throughput", unit: "per_hour", good: "up", chartTypes: ["line", "stacked-column"], charts: ["throughput-line", "throughput-stack"], primaryChart: "throughput-line",
    formula: "Items crossing the counting line in the interval divided by interval hours. Net count is in minus out.",
    denominator: "Hours with camera data in the interval.", target: null, packs: ALL, eventBased: false,
  },
  2: {
    id: 2, label: "Defect rate", unit: "pct", good: "down", chartTypes: ["p-chart", "pareto"], charts: ["defect-p", "defect-pareto"], primaryChart: "defect-p",
    formula: "Confirmed defective units divided by units inspected, times 100. P-chart limits are p-bar plus or minus 3 times the square root of p-bar times (1 minus p-bar) divided by n.",
    denominator: "Units inspected at the inspection point.", target: null, packs: ["manufacturing", "food-processing", "electronics"], eventBased: true,
  },
  3: {
    id: 3, label: "Yield and first-pass yield", unit: "pct", good: "up", chartTypes: ["line", "waterfall", "bar"], charts: ["yield-line", "yield-waterfall", "yield-plot"], primaryChart: "yield-line",
    formula: "Units passing all checks first time divided by units started, times 100. Rolled yield is the product of stage yields. Agri uplift is (shaded plot yield minus control plot yield) divided by control plot yield, times 100.",
    denominator: "Units started at the first stage.", target: null, packs: ["manufacturing", "food-processing", "electronics", "agriculture"], eventBased: false,
  },
  4: {
    id: 4, label: "Segregation purity", unit: "pct", good: "up", chartTypes: ["stacked-bar", "heatmap"], charts: ["purity-stack", "purity-heat"], primaryChart: "purity-stack",
    formula: "Correct-class items in a bin divided by total items in it, times 100. Contamination is 100 minus purity.",
    denominator: "All items counted into the bin.", target: null, packs: ["garbage-segregation"], eventBased: true,
  },
  5: {
    id: 5, label: "Safety violation rate", unit: "per_1000_ph", good: "down", chartTypes: ["heatmap", "line", "pareto"], charts: ["safety-heat", "safety-trend", "safety-pareto"], primaryChart: "safety-trend",
    formula: "Confirmed violations divided by person-hours observed in monitored zones, times 1,000.",
    denominator: "Person-hours observed in monitored zones.", target: null, packs: ["manufacturing", "food-processing", "garbage-segregation", "electronics", "construction", "inventory"], eventBased: true,
  },
  6: {
    id: 6, label: "Utilisation and idle", unit: "pct", good: "up", chartTypes: ["stacked-bar", "state-timeline"], charts: ["util-bar", "util-timeline"], primaryChart: "util-bar",
    formula: "Active time divided by scheduled time, times 100. Idle is idle time divided by scheduled time, times 100.",
    denominator: "Scheduled minutes that had data. Minutes with no data are shown apart and left out.", target: null, packs: ["manufacturing", "electronics", "construction", "inventory", "sports"], eventBased: false,
  },
  7: {
    id: 7, label: "Cycle and dwell time", unit: "seconds", good: "down", chartTypes: ["histogram", "box-plot"], charts: ["cycle-hist", "cycle-box"], primaryChart: "cycle-hist",
    formula: "End timestamp minus start timestamp, reported as median, P90 and sample standard deviation. Takt adherence is cycles at or under takt divided by total cycles, times 100.",
    denominator: "Completed cycles with both timestamps.", target: null, packs: ["manufacturing", "food-processing", "electronics", "inventory", "sports"], eventBased: false,
  },
  8: {
    id: 8, label: "Count variance against record", unit: "pct", good: "down", chartTypes: ["scatter", "column"], charts: ["count-scatter", "count-variance"], primaryChart: "count-scatter",
    formula: "(Verified count minus expected count) divided by expected count, times 100. Match rate is sessions within tolerance divided by sessions with a usable expected count, times 100.",
    denominator: "Expected count from the record.", target: null, packs: ["inventory", "agriculture", "food-processing"], eventBased: false,
  },
  9: {
    id: 9, label: "Review and response", unit: "pct", good: "up", chartTypes: ["funnel", "line"], charts: ["review-funnel", "review-line"], primaryChart: "review-funnel",
    formula: "Confirm rate is confirmed divided by confirmed plus rejected, times 100. Time to review is decision time minus detection time. SLA compliance is events reviewed within SLA divided by total events, times 100.",
    denominator: "Events decided by a reviewer.", target: null, packs: ALL, eventBased: false,
  },
  10: {
    id: 10, label: "Coverage and system health", unit: "pct", good: "up", chartTypes: ["calendar-heatmap", "line", "gauge"], charts: ["coverage-cal", "coverage-line", "coverage-gauge"], primaryChart: "coverage-line",
    formula: "Camera uptime is (scheduled camera-hours minus offline hours) divided by scheduled camera-hours, times 100. Analytics coverage is healthy active hours divided by scheduled hours, times 100.",
    denominator: "Scheduled camera-hours.", target: null, packs: ALL, eventBased: false,
  },
};

/** Titles are templates. {item}, {items}, {asset}, {zone}, {cycle} and {unit} come from the pack vocabulary. */
export const CHART_TITLES: Record<ChartId, string> = {
  "throughput-line": "{items} per {basis} by hour of day",
  "throughput-stack": "{items} by type and day",
  "defect-p": "Defect rate p-chart",
  "defect-pareto": "Defect types, Pareto",
  "yield-line": "First-pass yield and rolled yield",
  "yield-waterfall": "Yield loss by stage",
  "yield-plot": "Plot yield against control",
  "purity-stack": "Purity by bin and shift",
  "purity-heat": "Contamination by class",
  "safety-heat": "Violation rate by zone and hour",
  "safety-trend": "Violation rate trend",
  "safety-pareto": "Violation types, Pareto",
  "util-bar": "Utilisation by {asset}",
  "util-timeline": "{asset} state timeline",
  "cycle-hist": "{cycle} time distribution",
  "cycle-box": "{cycle} time by line",
  "count-scatter": "Expected against observed count",
  "count-variance": "Count variance by shift",
  "review-funnel": "Event funnel",
  "review-line": "Time to review",
  "coverage-cal": "Camera uptime by day",
  "coverage-line": "Uptime and analytics coverage",
  "coverage-gauge": "Camera uptime",
};

export interface Vocab {
  /** Name shown in the pack filter and tooltips. */
  name: string;
  item: string;
  items: string;
  asset: string;
  cycle: string;
  /** Whether the throughput rate is shown per hour or per minute. */
  rate: "hour" | "minute";
  throughputLabel: string;
  kpiLabels: Partial<Record<KpiId, string>>;
}

export const GENERIC_VOCAB: Vocab = {
  name: "All packs", item: "item", items: "Items", asset: "asset", cycle: "Cycle", rate: "hour", throughputLabel: "Throughput", kpiLabels: {},
};

export const PACK_VOCAB: Record<PackId, Vocab> = {
  manufacturing: { name: "Manufacturing", item: "part", items: "Parts", asset: "machine", cycle: "Cycle", rate: "hour", throughputLabel: "Parts per hour", kpiLabels: { 2: "Reject rate", 6: "Machine utilisation" } },
  "food-processing": { name: "Food processing", item: "pack", items: "Packs", asset: "line", cycle: "Pack cycle", rate: "minute", throughputLabel: "Packs per minute", kpiLabels: { 2: "Rejected pack rate", 3: "Pack yield", 8: "Pack count variance" } },
  "garbage-segregation": { name: "Garbage segregation", item: "item", items: "Items", asset: "sorting line", cycle: "Pick cycle", rate: "hour", throughputLabel: "Items per hour", kpiLabels: { 4: "Bin purity" } },
  sports: { name: "Sports", item: "play", items: "Plays", asset: "court", cycle: "Play", rate: "minute", throughputLabel: "Plays per minute", kpiLabels: { 6: "Court utilisation", 7: "Play duration" } },
  electronics: { name: "Electronics", item: "board", items: "Boards", asset: "station", cycle: "Board cycle", rate: "hour", throughputLabel: "Boards per hour", kpiLabels: { 2: "Board defect rate", 6: "Station utilisation" } },
  construction: { name: "Construction", item: "movement", items: "Movements", asset: "equipment", cycle: "Task", rate: "hour", throughputLabel: "Movements per hour", kpiLabels: { 6: "Equipment utilisation", 5: "Safety violation rate" } },
  inventory: { name: "Inventory", item: "carton", items: "Cartons", asset: "dock", cycle: "Dwell", rate: "hour", throughputLabel: "Cartons per hour", kpiLabels: { 6: "Dock utilisation", 7: "Dock dwell time", 8: "Stock count variance" } },
  agriculture: { name: "Agriculture", item: "plant", items: "Plants", asset: "plot", cycle: "Task", rate: "hour", throughputLabel: "Plants counted per hour", kpiLabels: { 3: "Plot yield", 8: "Plant count variance" } },
};

export function vocabFor(pack: PackId | null): Vocab {
  return pack ? PACK_VOCAB[pack] : GENERIC_VOCAB;
}
export function kpiLabel(kpi: KpiId, pack: PackId | null): string {
  const v = vocabFor(pack);
  return kpi === 1 ? v.throughputLabel : (v.kpiLabels[kpi] ?? KPI_CATALOGUE[kpi].label);
}
export function chartTitle(id: ChartId, pack: PackId | null): string {
  const v = vocabFor(pack);
  return CHART_TITLES[id]
    .replace("{items}", v.items).replace("{item}", v.item).replace("{asset}", v.asset).replace("{cycle}", v.cycle)
    .replace("{basis}", v.rate)
    .replace(/^./, (c) => c.toUpperCase());
}

/** Higher in the list means more relevant for the pack. Overview takes the six best-ranked KPIs across the packs in view. */
export const PACK_PRIORITY: Record<PackId, KpiId[]> = {
  manufacturing: [1, 2, 6, 7, 3, 5, 9, 10],
  "food-processing": [1, 2, 3, 7, 8, 5, 9, 10],
  "garbage-segregation": [1, 4, 5, 9, 10],
  sports: [1, 6, 7, 9, 10],
  electronics: [1, 2, 3, 6, 7, 9, 10],
  construction: [5, 6, 1, 9, 10],
  inventory: [1, 8, 6, 7, 5, 9, 10],
  agriculture: [3, 8, 1, 9, 10],
};

export function overviewKpis(kpis: KpiId[], packs: PackId[]): KpiId[] {
  const score = (k: KpiId) => packs.reduce((acc, p) => { const i = PACK_PRIORITY[p].indexOf(k); return acc + (i < 0 ? 0 : 10 - i); }, 0);
  return [...kpis].sort((a, b) => score(b) - score(a) || a - b).slice(0, 6);
}

export interface RoleConfig {
  label: string;
  lenses: LensId[];
  defaultLens: LensId;
  showAttention: boolean;
  /** KPI ids moved to the front of the tile row. */
  kpiFirst: KpiId[];
  showLenses: boolean;
  /** Executives see tiles and trend charts only. */
  trendsOnly: boolean;
  showBottomRow: boolean;
}

const ALL_LENSES: LensId[] = ["overview", "output", "quality", "safety", "review"];
export const ROLES: Record<RoleId, RoleConfig> = {
  viewer: { label: "Viewer", lenses: ["overview"], defaultLens: "overview", showAttention: false, kpiFirst: [], showLenses: false, trendsOnly: false, showBottomRow: false },
  reviewer: { label: "Reviewer", lenses: ALL_LENSES, defaultLens: "review", showAttention: true, kpiFirst: [9], showLenses: true, trendsOnly: false, showBottomRow: true },
  "site-manager": { label: "Site Manager", lenses: ALL_LENSES, defaultLens: "overview", showAttention: true, kpiFirst: [], showLenses: true, trendsOnly: false, showBottomRow: true },
  executive: { label: "Executive", lenses: ["overview"], defaultLens: "overview", showAttention: false, kpiFirst: [], showLenses: false, trendsOnly: true, showBottomRow: false },
};
export const DEFAULT_ROLE: RoleId = "site-manager";
/** Charts an Executive sees as trends. */
export const TREND_CHARTS: ChartId[] = ["throughput-line", "defect-p", "yield-line", "safety-trend", "review-line", "coverage-line"];
