import { describe, expect, it } from "vitest";
import * as f from "@/lib/dashboard/formulas";

// Every expected value below was worked out by hand and is written next to the case.

describe("shared helpers", () => {
  it("pct needs 0 <= part <= whole and whole > 0", () => {
    expect(f.pct(1, 4)).toBe(25);
    expect(f.pct(0, 4)).toBe(0);
    expect(f.pct(4, 4)).toBe(100);
    expect(f.pct(5, 4)).toBeNull();
    expect(f.pct(-1, 4)).toBeNull();
    expect(f.pct(1, 0)).toBeNull();
    expect(f.pct(null, 4)).toBeNull();
    expect(f.pct(1, undefined)).toBeNull();
    expect(f.pct(Number.NaN, 4)).toBeNull();
  });
  it("changePct and changePoints", () => {
    expect(f.changePct(110, 100)).toBeCloseTo(10, 10); // (110-100)/100
    expect(f.changePct(90, 100)).toBeCloseTo(-10, 10);
    expect(f.changePct(90, 0)).toBeNull();
    expect(f.changePct(null, 100)).toBeNull();
    expect(f.changePoints(95, 92)).toBe(3);
    expect(f.changePoints(95, null)).toBeNull();
  });
  it("percentile uses linear interpolation and skips missing values", () => {
    expect(f.percentile([10, 20, 30, 40, 50], 50)).toBe(30);
    expect(f.percentile([10, 20, 30, 40, 50], 90)).toBeCloseTo(46, 10); // rank 3.6 -> 40 + 0.6 * 10
    expect(f.percentile([5], 90)).toBe(5);
    expect(f.percentile([10, null, 20], 50)).toBe(15);
    expect(f.percentile([], 50)).toBeNull();
    expect(f.percentile([null, undefined], 50)).toBeNull();
    expect(f.percentile([1, 2], 101)).toBeNull();
  });
  it("stdDev is the sample deviation and needs two values", () => {
    expect(f.stdDev([10, 20, 30, 40, 50])).toBeCloseTo(15.8113883, 6); // sqrt(1000 / 4)
    expect(f.stdDev([7])).toBeNull();
    expect(f.stdDev([7, null])).toBeNull();
    expect(f.stdDev([4, 4, 4])).toBe(0);
  });
  it("movingAverage keeps gaps as gaps", () => {
    expect(f.movingAverage([1, 2, 3, null, 5, 6, 7], 3)).toEqual([null, null, 2, null, null, null, 6]);
  });
  it("pareto sorts and accumulates", () => {
    const p = f.pareto([{ name: "a", count: 5 }, { name: "b", count: 20 }, { name: "c", count: 25 }]);
    expect(p.map((x) => x.name)).toEqual(["c", "b", "a"]);
    expect(p.map((x) => x.cumulativePct)).toEqual([50, 90, 100]);
    expect(f.pareto([{ name: "z", count: 0 }])[0]?.cumulativePct).toBeNull();
  });
  it("histogram clamps outliers into the end bins", () => {
    const h = f.histogram([1, 5, 9, 10, 25, 35, -4, null], 10, 0, 3);
    expect(h.map((b) => b.count)).toEqual([4, 1, 2]); // 1,5,9,-4 | 10 | 25,35
  });
});

describe("KPI 1 throughput", () => {
  it("items per hour and per minute", () => {
    expect(f.throughputPerHour(1200, 8)).toBe(150);
    expect(f.throughputPerMinute(1200, 8)).toBe(2.5); // 150 / 60
    expect(f.throughputPerHour(0, 8)).toBe(0);
  });
  it("zero hours and missing data give null", () => {
    expect(f.throughputPerHour(1200, 0)).toBeNull();
    expect(f.throughputPerHour(null, 8)).toBeNull();
    expect(f.throughputPerHour(1200, undefined)).toBeNull();
    expect(f.throughputPerHour(-5, 8)).toBeNull();
  });
  it("net count is in minus out", () => {
    expect(f.netCount(120, 45)).toBe(75);
    expect(f.netCount(40, 55)).toBe(-15);
    expect(f.netCount(null, 3)).toBeNull();
  });
});

describe("KPI 2 defect rate and p-chart", () => {
  it("defect rate", () => {
    expect(f.defectRate(3, 120)).toBe(2.5);
    expect(f.defectRate(0, 120)).toBe(0);
    expect(f.defectRate(3, 0)).toBeNull();
    expect(f.defectRate(5, 4)).toBeNull();
    expect(f.defectRate(null, 120)).toBeNull();
  });
  it("p-chart limits", () => {
    const l = f.pChartLimits(0.1, 900)!; // spread = 3 * sqrt(0.1 * 0.9 / 900) = 3 * 0.01 = 0.03
    expect(l.centre).toBeCloseTo(10, 10);
    expect(l.ucl).toBeCloseTo(13, 10);
    expect(l.lcl).toBeCloseTo(7, 10);
  });
  it("lower limit never goes below zero and upper never above 100", () => {
    const small = f.pChartLimits(0.04, 100)!; // spread = 3 * sqrt(0.0384 / 100) = 0.0587878
    expect(small.lcl).toBe(0);
    expect(small.ucl).toBeCloseTo(9.87878, 4);
    expect(f.pChartLimits(0.99, 5)!.ucl).toBe(100);
  });
  it("invalid p-bar or n give null", () => {
    expect(f.pChartLimits(0.1, 0)).toBeNull();
    expect(f.pChartLimits(1.2, 100)).toBeNull();
    expect(f.pChartLimits(null, 100)).toBeNull();
    expect(f.pChartLimits(0, 100)).toEqual({ centre: 0, ucl: 0, lcl: 0 });
  });
});

describe("KPI 3 yield", () => {
  it("first pass yield", () => {
    expect(f.firstPassYield(95, 100)).toBe(95);
    expect(f.firstPassYield(0, 0)).toBeNull();
  });
  it("rolled yield is the product of stage yields", () => {
    expect(f.rolledYield([99, 98, 97])).toBeCloseTo(94.1094, 10); // 0.99 * 0.98 * 0.97 = 0.941094
    expect(f.rolledYield([100, 100])).toBe(100);
    expect(f.rolledYield([100, 0])).toBe(0);
    expect(f.rolledYield([99, null])).toBeNull();
    expect(f.rolledYield([])).toBeNull();
    expect(f.rolledYield([101])).toBeNull();
  });
  it("agri uplift", () => {
    expect(f.agriUplift(55, 50)).toBeCloseTo(10, 10);
    expect(f.agriUplift(45, 50)).toBeCloseTo(-10, 10);
    expect(f.agriUplift(50, 50)).toBe(0);
    expect(f.agriUplift(55, 0)).toBeNull();
    expect(f.agriUplift(null, 50)).toBeNull();
  });
});

describe("KPI 4 segregation purity", () => {
  it("purity and contamination add up to 100", () => {
    expect(f.purity(90, 100)).toBe(90);
    expect(f.contamination(90)).toBe(10);
    expect(f.contamination(f.purity(1, 3))).toBeCloseTo(100 - 100 / 3, 10);
  });
  it("empty bin and missing data give null", () => {
    expect(f.purity(0, 0)).toBeNull();
    expect(f.contamination(null)).toBeNull();
    expect(f.contamination(120)).toBeNull();
  });
});

describe("KPI 5 safety violation rate", () => {
  it("per 1,000 person-hours", () => {
    expect(f.violationRate(3, 1500)).toBe(2); // 3 / 1500 * 1000
    expect(f.violationRate(0, 500)).toBe(0);
    expect(f.violationRate(1, 8)).toBe(125);
  });
  it("no person-hours or missing data give null", () => {
    expect(f.violationRate(1, 0)).toBeNull();
    expect(f.violationRate(null, 100)).toBeNull();
    expect(f.violationRate(2, null)).toBeNull();
    expect(f.violationRate(-1, 100)).toBeNull();
  });
});

describe("KPI 6 utilisation and idle", () => {
  it("active and idle share of scheduled time", () => {
    expect(f.utilisation(420, 600)).toBe(70);
    expect(f.idleRate(120, 600)).toBe(20);
    expect(f.utilisation(600, 600)).toBe(100);
  });
  it("zero scheduled time and over-scheduled values give null", () => {
    expect(f.utilisation(10, 0)).toBeNull();
    expect(f.utilisation(700, 600)).toBeNull();
    expect(f.idleRate(null, 600)).toBeNull();
  });
});

describe("KPI 7 cycle and dwell", () => {
  it("cycle time is end minus start", () => {
    expect(f.cycleTime(100, 160)).toBe(60);
    expect(f.cycleTime(100, 100)).toBe(0);
    expect(f.cycleTime(160, 100)).toBeNull();
    expect(f.cycleTime(null, 100)).toBeNull();
  });
  it("median, P90 and standard deviation", () => {
    const s = f.cycleStats([10, 20, 30, 40, 50]);
    expect(s.median).toBe(30);
    expect(s.p90).toBeCloseTo(46, 10);
    expect(s.stdDev).toBeCloseTo(15.8113883, 6);
    expect(s.count).toBe(5);
    expect(f.cycleStats([])).toEqual({ median: null, p90: null, stdDev: null, count: 0 });
    expect(f.cycleStats([null, 12]).count).toBe(1);
  });
  it("takt adherence counts cycles at takt as on time", () => {
    expect(f.taktAdherence([40, 50, 50.1, 60], 50)).toBe(50); // 40 and 50 are on time, 2 of 4
    expect(f.taktAdherence([40, null, 60], 50)).toBe(50); // 1 of 2 valid cycles
    expect(f.taktAdherence([], 50)).toBeNull();
    expect(f.taktAdherence([40], null)).toBeNull();
    expect(f.taktAdherence([40], 0)).toBeNull();
  });
});

describe("KPI 8 count variance and match rate", () => {
  it("variance against record", () => {
    expect(f.countVariance(105, 100)).toBe(5);
    expect(f.countVariance(95, 100)).toBe(-5);
    expect(f.countVariance(100, 100)).toBe(0);
    expect(f.countVariance(10, 0)).toBeNull();
    expect(f.countVariance(null, 100)).toBeNull();
  });
  it("match rate treats a variance equal to the tolerance as a match", () => {
    const sessions = [
      { expected: 100, verified: 102 }, // +2 percent, on the edge
      { expected: 100, verified: 98 }, // -2 percent, on the edge
      { expected: 100, verified: 103 }, // +3 percent, outside
      { expected: 0, verified: 5 }, // no usable expected count, left out
      { expected: null, verified: 7 }, // left out
    ];
    expect(f.matchRate(sessions, 2)).toBeCloseTo(200 / 3, 10); // 2 of 3
    expect(f.matchRate(sessions, 3)).toBe(100);
    expect(f.matchRate(sessions, 1.99)).toBe(0);
    expect(f.matchRate([], 2)).toBeNull();
    expect(f.matchRate([{ expected: 0, verified: 1 }], 2)).toBeNull();
    expect(f.matchRate(sessions, null)).toBeNull();
    expect(f.matchRate(sessions, -1)).toBeNull();
  });
});

describe("KPI 9 review and response", () => {
  it("confirm rate is confirmed over confirmed plus rejected", () => {
    expect(f.confirmRate(8, 2)).toBe(80);
    expect(f.confirmRate(5, 0)).toBe(100);
    expect(f.confirmRate(0, 4)).toBe(0);
    expect(f.confirmRate(0, 0)).toBeNull();
    expect(f.confirmRate(null, 2)).toBeNull();
  });
  it("time to review is decision minus detection", () => {
    expect(f.timeToReview(10, 25)).toBe(15);
    expect(f.timeToReview(25, 10)).toBeNull();
  });
  it("SLA compliance and the within-SLA count", () => {
    expect(f.slaCompliance(18, 20)).toBe(90);
    expect(f.slaCompliance(0, 0)).toBeNull();
    expect(f.countWithin([10, 30, 30.5, 45], 30)).toBe(2); // 10 and 30
    expect(f.countWithin([10, null], 30)).toBe(1);
    expect(f.countWithin([10], null)).toBeNull();
  });
});

describe("KPI 10 coverage and system health", () => {
  it("camera uptime", () => {
    expect(f.cameraUptime(24, 3)).toBe(87.5); // 21 / 24
    expect(f.cameraUptime(24, 0)).toBe(100);
    expect(f.cameraUptime(24, 24)).toBe(0);
  });
  it("zero scheduled hours, impossible offline hours and missing data give null", () => {
    expect(f.cameraUptime(0, 0)).toBeNull();
    expect(f.cameraUptime(24, 25)).toBeNull();
    expect(f.cameraUptime(24, -1)).toBeNull();
    expect(f.cameraUptime(null, 1)).toBeNull();
  });
  it("analytics coverage", () => {
    expect(f.analyticsCoverage(20, 24)).toBeCloseTo(83.3333333, 6);
    expect(f.analyticsCoverage(5, 0)).toBeNull();
  });
});
