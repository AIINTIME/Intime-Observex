import type { ChartPayload, SeriesChart, UnitCode } from "@/lib/dashboard/types";
import { nf, unitSuffix } from "./format";

/** Builds ECharts options from the payload. This file lays out marks. It does not compute KPIs. */

type Opt = Record<string, unknown>;
export interface BuildOptions { fs: number; animate: boolean }

const INK = "#12203A";
const MUTED = "#4A566B";
const GRID = "#D5E1EC";
const NAVY = "#0B2756";
const CYAN = "#1B7FB3";
const ORANGE = "#C2570C";
const GREY = "#6B7686";
const RED = "#B42318";
const PALETTE = [NAVY, "#25AAE2", ORANGE, GREY, "#7C5CBF"];
const FONT = "Inter, ui-sans-serif, system-ui, sans-serif";

/** A diagonal hatch fill for regions with no data. */
export function hatch(color = "#8A94A6"): { image: HTMLCanvasElement; repeat: string } | string {
  if (typeof document === "undefined") return "#E3E8EF";
  const c = document.createElement("canvas");
  c.width = 8;
  c.height = 8;
  const g = c.getContext("2d");
  if (!g) return "#E3E8EF";
  g.fillStyle = "#F4F6F9";
  g.fillRect(0, 0, 8, 8);
  g.strokeStyle = color;
  g.lineWidth = 1.2;
  g.beginPath();
  g.moveTo(-1, 9);
  g.lineTo(9, -1);
  g.moveTo(-1, 1);
  g.lineTo(1, -1);
  g.moveTo(7, 9);
  g.lineTo(9, 7);
  g.stroke();
  return { image: c, repeat: "repeat" };
}

const axisFmt = (unit: UnitCode | "count") => (v: number) => `${nf(v, 1)}${unit === "pct" ? "%" : unit === "seconds" ? " s" : unit === "minutes" ? " min" : ""}`;

function base(o: BuildOptions): Opt {
  return {
    animation: o.animate,
    textStyle: { fontFamily: FONT, color: INK, fontSize: o.fs },
    grid: { left: 8, right: 16, top: 36, bottom: 8, containLabel: true },
    tooltip: { confine: true, textStyle: { fontSize: o.fs, fontFamily: FONT } },
    legend: { top: 0, left: 0, itemWidth: 18, itemHeight: 10, textStyle: { color: INK, fontSize: o.fs } },
  };
}

function catAxis(data: string[], o: BuildOptions, extra: Opt = {}): Opt {
  return { type: "category", data, axisLabel: { color: MUTED, fontSize: o.fs, hideOverlap: true }, axisLine: { lineStyle: { color: GRID } }, axisTick: { show: false }, ...extra };
}
function valAxis(unit: UnitCode | "count", o: BuildOptions, extra: Opt = {}): Opt {
  return { type: "value", axisLabel: { color: MUTED, fontSize: o.fs, formatter: axisFmt(unit) }, splitLine: { lineStyle: { color: "#E6EDF4" } }, ...extra };
}

function gapAreas(c: SeriesChart) {
  return (c.gaps ?? []).map((g) => [
    { xAxis: c.categories[Math.max(0, g.from - 1)], itemStyle: { color: hatch() }, label: { show: true, formatter: "No data", color: MUTED, fontSize: 11 } },
    { xAxis: c.categories[Math.min(c.categories.length - 1, g.to + 1)] },
  ]);
}

const nullify = (v: (number | null)[]) => v.map((x) => (x === null ? "-" : x));

function seriesOption(c: SeriesChart, o: BuildOptions): Opt {
  const b = base(o);
  const horizontal = c.id === "util-bar";
  const isBar = ["throughput-stack", "purity-stack", "util-bar", "count-variance", "defect-pareto", "safety-pareto", "yield-plot"].includes(c.id);
  const pareto = c.id === "defect-pareto" || c.id === "safety-pareto";
  const needsSecond = pareto || c.id === "yield-plot";

  const series = c.series.map((s, i) => {
    const second = needsSecond && (s.role === "cumulative" || s.role === "dashed");
    const common: Opt = { name: s.name, data: nullify(s.values), connectNulls: false, yAxisIndex: second ? 1 : 0 };
    if (isBar && !second) {
      const noData = s.name === "No data";
      return {
        ...common, type: "bar", stack: s.stack, barMaxWidth: horizontal ? 22 : 36,
        itemStyle: { color: noData ? hatch() : PALETTE[c.id === "purity-stack" ? [0, 2][i] ?? i : i % PALETTE.length], borderColor: noData ? "#8A94A6" : undefined, borderWidth: noData ? 1 : 0 },
        emphasis: { focus: "series" },
        ...(c.id === "util-bar" ? { itemStyle: { color: noData ? hatch() : [NAVY, "#E0A100", RED][i], borderColor: noData ? "#8A94A6" : "#fff", borderWidth: noData ? 1 : 1 } } : {}),
      };
    }
    const style: Record<string, Opt> = {
      main: { color: NAVY, lineStyle: { color: NAVY, width: 3 }, symbol: "circle", symbolSize: 7 },
      previous: { color: GREY, lineStyle: { color: GREY, width: 2, type: [6, 4] }, symbol: "emptyCircle", symbolSize: 5 },
      dashed: { color: CYAN, lineStyle: { color: CYAN, width: 2, type: [3, 3] }, symbol: "triangle", symbolSize: 6 },
      average: { color: CYAN, lineStyle: { color: CYAN, width: 2, type: [3, 3] }, symbol: "none" },
      cumulative: { color: ORANGE, lineStyle: { color: ORANGE, width: 2 }, symbol: "diamond", symbolSize: 7 },
      limit: s.name === "Centre line" ? { color: GREY, lineStyle: { color: GREY, width: 1.5, type: [6, 4] }, symbol: "none" } : { color: RED, lineStyle: { color: RED, width: 1.5, type: [2, 3] }, symbol: "none" },
    };
    const st = style[s.role ?? "main"] ?? style.main!;
    return { ...common, type: "line", ...st, itemStyle: { color: (st as { color: string }).color }, emphasis: { focus: "series" } };
  });

  const first = series[0] as Opt;
  const marks: Opt = {};
  const areas: unknown[] = [];
  if (c.bands?.length) {
    c.bands.forEach((band, i) => areas.push([
      { xAxis: c.categories[band.from], name: band.label, itemStyle: { color: i % 2 ? "#EAF2F9" : "#F5F9FC" }, label: { show: true, position: "insideTop", color: MUTED, fontSize: 11 } },
      { xAxis: c.categories[band.to] },
    ]));
  }
  areas.push(...gapAreas(c));
  if (c.target !== null && c.target !== undefined && c.id === "yield-line") {
    areas.push([{ yAxis: c.target, name: "Target band", itemStyle: { color: "rgba(15,122,62,0.10)" }, label: { show: true, position: "insideTopRight", color: "#0B5E2F", fontSize: 11 } }, { yAxis: 100 }]);
  }
  if (areas.length) marks.markArea = { silent: true, data: areas };
  const lines: unknown[] = [];
  if (c.target !== null && c.target !== undefined && c.id !== "yield-line") lines.push({ yAxis: c.target, name: "Target", lineStyle: { color: "#0F7A3E", type: "dashed", width: 2 }, label: { formatter: "Target {c}", color: "#0B5E2F", fontSize: o.fs, position: "insideEndTop" } });
  if (c.threshold) lines.push({ yAxis: c.threshold.value, name: c.threshold.label, lineStyle: { color: RED, type: "dashed", width: 2 }, label: { formatter: c.threshold.label, color: RED, fontSize: o.fs, position: "insideEndTop" } });
  if (c.id === "count-variance") lines.push({ yAxis: 0, lineStyle: { color: GREY, type: "solid", width: 1 }, label: { show: false } });
  if (lines.length) marks.markLine = { silent: true, symbol: "none", data: lines };
  Object.assign(first, marks);

  const catData = c.categories;
  const pctStack = c.id === "purity-stack" || c.id === "util-bar";
  return {
    ...b,
    legend: { ...(b.legend as Opt), show: c.series.length > 1 },
    grid: { ...(b.grid as Opt), top: c.series.length > 1 ? 40 : 24, right: needsSecond ? 40 : 16 },
    tooltip: { ...(b.tooltip as Opt), trigger: "axis", valueFormatter: (v: unknown) => (typeof v === "number" ? `${nf(v, 1)}${unitSuffix(c.unit)}`.replace(" per hour", "").replace(" per minute", "").replace(" per 1,000 person-hours", "") : "No data") },
    xAxis: horizontal ? valAxis("pct", o, { min: 0, max: 100 }) : catAxis(catData, o, { boundaryGap: isBar }),
    yAxis: horizontal
      ? catAxis(catData, o, { inverse: true })
      : needsSecond
        ? [valAxis(c.unit, o), valAxis("pct", o, { min: 0, ...(pareto ? { max: 100 } : {}), splitLine: { show: false } })]
        : valAxis(pctStack ? "pct" : c.unit, o, { ...(pctStack ? { min: 0, max: 100 } : {}), ...(c.id === "coverage-line" || c.id === "yield-line" ? { min: (v: { min: number }) => Math.max(0, Math.floor(v.min - 5)), max: 100 } : {}), ...(c.id === "defect-p" || c.id === "safety-trend" ? { min: 0 } : {}) }),
    series,
  };
}

export function buildOption(c: ChartPayload, o: BuildOptions): Opt {
  const b = base(o);
  switch (c.shape) {
    case "series":
      return seriesOption(c, o);
    case "matrix": {
      const noData: number[][] = [];
      const data: number[][] = [];
      c.cells.forEach((row, y) => row.forEach((v, x) => (v === null ? noData.push([x, y, 0]) : data.push([x, y, v]))));
      const labels = c.xLabels.length <= 6;
      return {
        ...b,
        legend: { show: false },
        grid: { left: 8, right: 16, top: 8, bottom: 52, containLabel: true },
        tooltip: { ...(b.tooltip as Opt), trigger: "item", formatter: (p: { data: number[]; seriesName: string }) => `${c.yLabels[p.data[1] ?? 0]}, ${c.xLabels[p.data[0] ?? 0]}: ${p.seriesName === "No data" ? "No data" : `${nf(p.data[2] ?? 0, 1)}${unitSuffix(c.unit)}`.replace(" per 1,000 person-hours", " per 1,000 person-hours")}` },
        xAxis: { type: "category", data: c.xLabels, splitArea: { show: false }, axisLabel: { color: MUTED, fontSize: o.fs, hideOverlap: true }, axisTick: { show: false } },
        yAxis: { type: "category", data: c.yLabels, inverse: true, axisLabel: { color: MUTED, fontSize: o.fs }, axisTick: { show: false } },
        visualMap: { seriesIndex: 0, min: c.id === "coverage-cal" ? 60 : 0, max: c.max, calculable: false, orient: "horizontal", left: "center", bottom: 0, itemWidth: 14, itemHeight: 120, textStyle: { color: INK, fontSize: o.fs }, inRange: { color: c.id === "coverage-cal" ? ["#F6C9A8", "#F4EFD9", "#0B2756"] : ["#F2F7FB", "#7FB5DC", "#0B2756"] }, formatter: (v: number) => `${nf(v, 1)}${c.unit === "pct" ? "%" : ""}` },
        series: [
          { name: c.unit === "pct" ? "Value" : "Rate", type: "heatmap", data, label: { show: labels, color: INK, fontSize: o.fs, formatter: (p: { data: number[] }) => nf(p.data[2] ?? 0, 1) }, itemStyle: { borderColor: "#fff", borderWidth: 1 } },
          { name: "No data", type: "heatmap", data: noData, itemStyle: { color: hatch(), borderColor: "#fff", borderWidth: 1 }, silent: false },
        ],
      };
    }
    case "states": {
      const names = ["Active", "Idle", "Stopped", "No data"];
      const colors = [NAVY, "#E0A100", RED, "#F4F6F9"];
      const series = names.map((name, s) => ({
        name, type: "custom", silent: false,
        data: c.states.flatMap((row, ri) => row.flatMap((st, si) => (st === s ? [[si, ri, s]] : []))),
        renderItem: (_p: unknown, api: { coord: (v: number[]) => number[]; size: (v: number[]) => number[]; value: (i: number) => number }) => {
          const [x, y] = api.coord([api.value(0), api.value(1)]) as [number, number];
          const [w, h] = api.size([1, 1]) as [number, number];
          return { type: "rect", shape: { x: x - w / 2 + 1, y: y - h / 2 + 2, width: w - 2, height: h - 4 }, style: s === 3 ? { fill: hatch(), stroke: "#8A94A6", lineWidth: 1 } : { fill: colors[s] } };
        },
      }));
      return {
        ...b,
        grid: { left: 8, right: 16, top: 40, bottom: 8, containLabel: true },
        tooltip: { ...(b.tooltip as Opt), trigger: "item", formatter: (p: { data: number[]; seriesName: string }) => `${c.rows[p.data[1] ?? 0]} at ${c.slots[p.data[0] ?? 0]}: ${p.seriesName}` },
        xAxis: { type: "category", data: c.slots, axisLabel: { color: MUTED, fontSize: o.fs, hideOverlap: true }, axisTick: { show: false } },
        yAxis: { type: "category", data: c.rows, inverse: true, axisLabel: { color: MUTED, fontSize: o.fs }, axisTick: { show: false } },
        series,
      };
    }
    case "histogram": {
      const at = (v: number | null) => (v === null ? undefined : c.bins.find((x) => v >= x.from && v < x.to)?.label ?? c.bins[c.bins.length - 1]?.label);
      const lines = [
        c.p50 !== null ? { xAxis: at(c.p50), name: "Median", label: { formatter: `Median ${nf(c.p50, 1)} s`, color: NAVY, fontSize: o.fs, position: "end" }, lineStyle: { color: NAVY, width: 2, type: "solid" } } : null,
        c.p90 !== null ? { xAxis: at(c.p90), name: "P90", label: { formatter: `P90 ${nf(c.p90, 1)} s`, color: ORANGE, fontSize: o.fs, position: "end" }, lineStyle: { color: ORANGE, width: 2, type: "dashed" } } : null,
        c.takt !== null ? { xAxis: at(c.takt), name: "Takt", label: { formatter: `Takt ${c.takt} s`, color: "#0B5E2F", fontSize: o.fs, position: "insideEndTop" }, lineStyle: { color: "#0F7A3E", width: 2, type: "dotted" } } : null,
      ].filter(Boolean);
      return {
        ...b, legend: { show: false }, grid: { left: 8, right: 24, top: 40, bottom: 8, containLabel: true },
        tooltip: { ...(b.tooltip as Opt), trigger: "axis" },
        xAxis: catAxis(c.bins.map((x) => x.label), o, { name: "Seconds", nameLocation: "middle", nameGap: 28, nameTextStyle: { color: MUTED, fontSize: o.fs }, boundaryGap: true }),
        yAxis: valAxis("count", o),
        series: [{ name: "Cycles", type: "bar", data: c.bins.map((x) => x.count), barCategoryGap: "8%", itemStyle: { color: "#25AAE2" }, markLine: { silent: true, symbol: "none", data: lines } }],
      };
    }
    case "box":
      return {
        ...b, legend: { show: false },
        tooltip: { ...(b.tooltip as Opt), trigger: "item" },
        xAxis: catAxis(c.categories, o),
        yAxis: valAxis("seconds", o, { scale: true }),
        series: [{
          name: "Cycle time", type: "boxplot", data: c.boxes.map((x) => x ?? [NaN, NaN, NaN, NaN, NaN]),
          itemStyle: { color: "#DCEBF6", borderColor: NAVY, borderWidth: 2 },
          markLine: c.overallMedian === null ? undefined : { silent: true, symbol: "none", data: [{ yAxis: c.overallMedian, lineStyle: { color: ORANGE, type: "dashed", width: 2 }, label: { formatter: `Median ${nf(c.overallMedian, 1)} s`, color: ORANGE, fontSize: o.fs } }] },
        }],
      };
    case "scatter": {
      const min = Math.max(0, Math.floor(Math.min(...c.points.flatMap((p) => [p.expected, p.observed]), c.max) / 50) * 50 - 50);
      return {
        ...b, legend: { show: true, top: 0, left: 0, textStyle: { color: INK, fontSize: o.fs } },
        tooltip: { ...(b.tooltip as Opt), trigger: "item", formatter: (p: { data: { label?: string; value?: number[] } }) => `${p.data.label ?? "Match line"}${p.data.value ? `<br/>Expected ${nf(p.data.value[0] ?? 0, 0)}, observed ${nf(p.data.value[1] ?? 0, 0)}` : ""}` },
        xAxis: valAxis("count", o, { min, max: c.max, name: "Expected", nameLocation: "middle", nameGap: 28, nameTextStyle: { color: MUTED, fontSize: o.fs } }),
        yAxis: valAxis("count", o, { min, max: c.max, name: "Observed", nameTextStyle: { color: MUTED, fontSize: o.fs } }),
        series: [
          { name: "Sessions", type: "scatter", symbolSize: 9, itemStyle: { color: NAVY }, data: c.points.map((p) => ({ value: [p.expected, p.observed], label: p.label })) },
          { name: "Observed equals expected", type: "line", symbol: "none", lineStyle: { color: GREY, type: "dashed", width: 2 }, data: [{ value: [min, min] }, { value: [c.max, c.max] }], silent: true },
        ],
      };
    }
    case "funnel":
      return {
        ...b, legend: { show: false }, tooltip: { ...(b.tooltip as Opt), trigger: "item" },
        series: [{ name: "Events", type: "funnel", sort: "none", left: "8%", width: "84%", top: 8, bottom: 8, gap: 3, minSize: "30%", label: { show: true, position: "inside", color: "#fff", fontSize: o.fs + 1, fontWeight: 600, formatter: "{b}: {c}" }, itemStyle: { borderColor: "#fff", borderWidth: 1 }, data: c.steps.map((s, i) => ({ name: s.name, value: s.value, itemStyle: { color: [NAVY, "#1B5E96", "#0B6E8A", "#0E6B4F"][i] } })) }],
      };
    case "waterfall": {
      let level = c.steps[0]?.value ?? 0;
      const baseVals: (number | string)[] = [];
      const vals: (number | string)[] = [];
      c.steps.forEach((s, i) => {
        if (s.value === null) { baseVals.push("-"); vals.push("-"); return; }
        if (s.kind === "total") { baseVals.push(0); vals.push(s.value); if (i === 0) level = s.value; return; }
        level -= s.value;
        baseVals.push(level);
        vals.push(s.value);
      });
      return {
        ...b, legend: { show: false },
        tooltip: { ...(b.tooltip as Opt), trigger: "axis", formatter: (ps: { name: string; seriesName: string; value: number | string }[]) => { const p = ps.find((x) => x.seriesName === "Value"); return `${p?.name ?? ""}: ${typeof p?.value === "number" ? nf(p.value, 2) : "No data"} percentage points`; } },
        xAxis: catAxis(c.steps.map((s) => s.name), o),
        yAxis: valAxis("pct", o, { min: (v: { min: number }) => Math.max(0, Math.floor(v.min - 2)), max: 100 }),
        series: [
          { name: "Base", type: "bar", stack: "w", silent: true, itemStyle: { color: "transparent" }, data: baseVals },
          { name: "Value", type: "bar", stack: "w", barMaxWidth: 48, data: vals.map((v, i) => ({ value: v, itemStyle: { color: c.steps[i]?.kind === "total" ? NAVY : ORANGE } })), label: { show: true, position: "top", color: INK, fontSize: o.fs, formatter: (p: { value: number | string; dataIndex: number }) => (typeof p.value === "number" ? `${c.steps[p.dataIndex]?.kind === "loss" ? "-" : ""}${nf(p.value, 1)}` : "") } },
        ],
      };
    }
    case "gauge":
      return {
        ...b, legend: { show: false }, tooltip: { show: false }, grid: undefined,
        series: [{
          type: "gauge", min: 0, max: 100, radius: "92%", startAngle: 200, endAngle: -20,
          progress: { show: true, width: 14, itemStyle: { color: NAVY } }, axisLine: { lineStyle: { width: 14, color: [[1, "#E3EAF2"]] } },
          pointer: { show: false }, axisTick: { show: false }, splitLine: { show: false },
          axisLabel: { color: MUTED, fontSize: o.fs, distance: 16, formatter: (v: number) => (v % 50 === 0 ? `${v}` : "") },
          detail: { valueAnimation: o.animate, fontSize: o.fs + 12, fontWeight: 600, color: INK, offsetCenter: [0, "10%"], formatter: (v: number) => (c.value === null ? "No data" : `${nf(v, 1)}%`) },
          title: { fontSize: o.fs, color: MUTED, offsetCenter: [0, "42%"] },
          data: [{ value: c.value ?? 0, name: c.label }],
        }],
      };
  }
}
