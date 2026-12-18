import { describe, expect, it } from "vitest";
import { buildDashboard } from "@/lib/dashboard/mock/aggregate";
import { KPI_CATALOGUE } from "@/lib/dashboard/config";
import { dayIso } from "@/lib/dashboard/mock/facts";
import type { Filters, SeriesChart } from "@/lib/dashboard/types";

const base: Filters = { site: "site-01", from: "2026-12-11", to: "2026-12-17", shift: "all", pack: "all", compare: true, basis: "confirmed" };

describe("mock dashboard API", () => {
  it("returns one tile per KPI the site packs support, with its charts", () => {
    const p = buildDashboard(base, "ok");
    expect(p.tiles.map((t) => t.kpi)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    for (const t of p.tiles) for (const id of KPI_CATALOGUE[t.kpi].charts) {
      if (id === "yield-plot") continue;
      expect(p.charts.some((c) => c.id === id)).toBe(true);
    }
  });
  it("shows only the KPIs a single-pack filter supports", () => {
    const p = buildDashboard({ ...base, pack: "garbage-segregation" }, "ok");
    expect(p.tiles.map((t) => t.kpi)).toEqual([1, 4, 5, 9, 10]);
  });
  it("uses the pack vocabulary for the throughput unit", () => {
    expect(buildDashboard({ ...base, pack: "food-processing" }, "ok").tiles[0]?.unit).toBe("per_minute");
    expect(buildDashboard({ ...base, pack: "inventory" }, "ok").tiles[0]?.unit).toBe("per_hour");
    expect(buildDashboard({ ...base, site: "site-02", pack: "sports" }, "ok").tiles[0]?.unit).toBe("per_minute");
  });
  it("includes unconfirmed events only when asked, and marks the tiles that use them", () => {
    const c = buildDashboard(base, "ok");
    const u = buildDashboard({ ...base, basis: "all" }, "ok");
    const rate = (p: typeof c, k: number) => p.tiles.find((t) => t.kpi === k)!;
    expect(rate(u, 2).value!).toBeGreaterThan(rate(c, 2).value!);
    expect(rate(u, 5).value!).toBeGreaterThan(rate(c, 5).value!);
    expect(rate(u, 1).value).toBe(rate(c, 1).value);
    expect(u.tiles.filter((t) => t.includesUnconfirmed).map((t) => t.kpi)).toEqual([2, 4, 5]);
    expect(c.tiles.some((t) => t.includesUnconfirmed)).toBe(false);
  });
  it("leaves data gaps as null, never zero", () => {
    const p = buildDashboard({ ...base, from: dayIso(5), to: dayIso(11) }, "ok"); // day 8 has an outage 02:00 to 04:59
    const line = p.charts.find((c) => c.id === "throughput-line") as SeriesChart;
    expect(line.series[0]!.values.slice(2, 5).every((v) => v !== null)).toBe(true); // other days still cover those hours
    const one = buildDashboard({ ...base, from: dayIso(8), to: dayIso(8), compare: false }, "ok");
    const day = one.charts.find((c) => c.id === "throughput-line") as SeriesChart;
    expect(day.series[0]!.values.slice(2, 5)).toEqual([null, null, null]);
    expect(day.gaps).toEqual([{ from: 2, to: 4 }]);
  });
  it("reports low coverage and offline edge boxes in their scenarios", () => {
    expect(buildDashboard(base, "ok").meta.coverage!).toBeGreaterThan(95);
    expect(buildDashboard(base, "lowcoverage").meta.coverage!).toBeLessThan(90);
    expect(buildDashboard(base, "offline").meta.edgeOffline).toHaveLength(1);
    expect(buildDashboard(base, "ok").meta.edgeOffline).toHaveLength(0);
  });
  it("returns an empty payload for a new site and for the empty scenario", () => {
    expect(buildDashboard({ ...base, site: "site-03" }, "ok").meta.hasData).toBe(false);
    expect(buildDashboard(base, "empty").meta.hasData).toBe(false);
    expect(buildDashboard({ ...base, from: "2026-01-01", to: "2026-01-07" }, "ok").meta.hasData).toBe(false);
  });
  it("only lists confirmed events as latest confirmed events", () => {
    expect(buildDashboard(base, "ok").latestEvents.every((e) => e.status === "confirmed")).toBe(true);
  });
  it("sets a target only where the site has one", () => {
    const p = buildDashboard(base, "ok");
    expect(p.tiles.filter((t) => t.target !== null).map((t) => t.kpi)).toEqual([3, 10]);
    expect(buildDashboard({ ...base, site: "site-02" }, "ok").tiles.every((t) => t.target === null)).toBe(true);
  });
  it("holds no individual-level grouping", () => {
    const text = JSON.stringify(buildDashboard(base, "ok"));
    expect(text).not.toMatch(/"(worker|operator|employee|person|individual)/i);
  });
});
