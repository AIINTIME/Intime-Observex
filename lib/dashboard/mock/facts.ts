import { siteById, type MockSite } from "./sites";

/** Raw fixture facts. These stand in for what edge boxes and the cloud would store. All numbers are generated, none are real. */

import { SAMPLE_TODAY } from "../dates";
export const ANCHOR_DATE = SAMPLE_TODAY;
export const DAYS = 30;
/** Hours 0 to 13 exist on the last day, because the data is as of 14:01. */
export const LAST_DAY_HOURS = 14;
export type ShiftKey = "A" | "B" | "C";

export const shiftOfHour = (h: number): ShiftKey => (h >= 6 && h < 14 ? "A" : h >= 14 && h < 22 ? "B" : "C");

export interface HourFact {
  day: number;
  hour: number;
  shift: ShiftKey;
  /** False when the cameras sent nothing. Such hours are left out of every calculation. */
  covered: boolean;
  inBy: number[];
  outBy: number[];
  inspected: number;
  defC: number;
  defU: number;
  defTypeC: number[];
  defTypeU: number[];
  started: number;
  stageIn: number[];
  stagePass: number[];
  passedFirst: number;
  binClassC: number[][];
  binClassU: number[][];
  personHours: number[];
  violC: number[];
  violU: number[];
  violTypeC: number[];
  violTypeU: number[];
  scheduled: boolean;
  /** Minutes per asset: active, idle, stopped, no data. */
  assetMin: [number, number, number, number][];
  cycles: number[][];
}
export interface ShiftFact {
  day: number;
  shift: ShiftKey;
  session: { expected: number; verified: number };
  review: { detected: number; reviewed: number; confirmed: number; rejected: number; resolved: number; decisionMinutes: number[] };
  cameras: { scheduledHours: number; offlineHours: number; healthyHours: number }[];
}
export interface SiteFacts {
  hours: HourFact[];
  shifts: ShiftFact[];
  plots: { plot: string; plotYield: number; controlYield: number }[];
}

export function dayIso(day: number): string {
  const d = new Date(`${ANCHOR_DATE}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() - (DAYS - 1 - day));
  return d.toISOString().slice(0, 10);
}
export function dayIndex(iso: string): number {
  const anchor = Date.parse(`${ANCHOR_DATE}T00:00:00Z`);
  return DAYS - 1 - Math.round((anchor - Date.parse(`${iso}T00:00:00Z`)) / 86_400_000);
}

function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const pickWeighted = (r: () => number, w: number[]) => {
  const x = r();
  let acc = 0;
  for (let i = 0; i < w.length; i++) {
    acc += w[i]!;
    if (x < acc) return i;
  }
  return w.length - 1;
};

const cache = new Map<string, SiteFacts>();

export function factsFor(siteId: string, lowCoverage: boolean): SiteFacts {
  const key = `${siteId}:${lowCoverage}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const built = build(siteById(siteId), lowCoverage);
  cache.set(key, built);
  return built;
}

function build(site: MockSite, lowCoverage: boolean): SiteFacts {
  if (!site.hasData) return { hours: [], shifts: [], plots: [] };
  const r = rng(site.seed);
  const hours: HourFact[] = [];
  const shifts: ShiftFact[] = [];
  const nz = site.zones.length;
  const na = site.assets.length;
  const nl = site.lines.length;

  for (let day = 0; day < DAYS; day++) {
    const dayFactor = 0.92 + r() * 0.16;
    const drift = 1 + (day - 15) * 0.004;
    for (let hour = 0; hour < 24; hour++) {
      if (day === DAYS - 1 && hour >= LAST_DAY_HOURS) break;
      const shift = shiftOfHour(hour);
      const prof = shift === "A" ? 1 : shift === "B" ? 0.85 : 0.35;
      const outage = ((day === 8 || day === 19) && hour >= 2 && hour <= 4) || (day === 25 && hour >= 9 && hour <= 10);
      const lowOutage = lowCoverage && day >= DAYS - 8 && hour >= 10 && hour <= 13;
      const covered = !(outage || lowOutage);

      const inTotal = Math.round(420 * prof * dayFactor * drift * (0.95 + r() * 0.1));
      const inBy = [0.5, 0.3, 0.2].map((w) => Math.round(inTotal * w));
      const outBy = inBy.map((n) => Math.round(n * (0.02 + r() * 0.03)));

      const inspected = Math.round(inTotal * 0.4);
      const defRate = 0.032 * (1.1 - (day / DAYS) * 0.2) * (0.7 + r() * 0.6);
      const def = Math.round(inspected * defRate);
      const defU = Math.round(def * 0.2 * r());
      const defC = def;
      const defTypeC = [0, 0, 0, 0, 0];
      const defTypeU = [0, 0, 0, 0, 0];
      for (let i = 0; i < defC; i++) defTypeC[pickWeighted(r, [0.34, 0.26, 0.18, 0.14, 0.08])]! += 1;
      for (let i = 0; i < defU; i++) defTypeU[pickWeighted(r, [0.34, 0.26, 0.18, 0.14, 0.08])]! += 1;

      const started = Math.round(inTotal * 0.3);
      const stageIn: number[] = [started];
      const stagePass: number[] = [];
      [0.992, 0.985, 0.99, 0.996].forEach((y, k) => {
        const pass = Math.round(stageIn[k]! * Math.min(1, y * (0.995 + r() * 0.01)));
        stagePass.push(pass);
        stageIn.push(pass);
      });
      const passedFirst = Math.round(stagePass[3]! * 0.985);

      const binClassC: number[][] = [];
      const binClassU: number[][] = [];
      for (let b = 0; b < 4; b++) {
        const total = Math.round((inTotal / 4) * (0.6 + r() * 0.2));
        const row = [0, 0, 0, 0];
        const rowU = [0, 0, 0, 0];
        const contam = 0.05 + r() * 0.05 + (b === 2 ? 0.03 : 0);
        for (let c = 0; c < 4; c++) {
          row[c] = c === b ? Math.round(total * (1 - contam)) : Math.round((total * contam) / 3);
          if (c !== b) rowU[c] = Math.round(row[c]! * 0.15 * r());
        }
        binClassC.push(row);
        binClassU.push(rowU);
      }

      const personHours: number[] = [];
      const violC: number[] = [];
      const violU: number[] = [];
      const violTypeC = [0, 0, 0, 0];
      const violTypeU = [0, 0, 0, 0];
      for (let z = 0; z < nz; z++) {
        const ph = Math.round((4 + r() * 10) * prof * 10) / 10;
        personHours.push(ph);
        const p = ph * 0.004 * (z === 2 ? 2 : 1);
        const c = r() < p ? (r() < 0.2 ? 2 : 1) : 0;
        const u = r() < p * 0.5 ? 1 : 0;
        violC.push(c);
        violU.push(u);
        for (let i = 0; i < c; i++) violTypeC[pickWeighted(r, [0.4, 0.3, 0.2, 0.1])]! += 1;
        for (let i = 0; i < u; i++) violTypeU[pickWeighted(r, [0.4, 0.3, 0.2, 0.1])]! += 1;
      }

      const scheduled = hour >= 6 && hour < 22;
      const assetMin: [number, number, number, number][] = [];
      for (let a = 0; a < na; a++) {
        const nodata = covered && r() < 0.03 ? Math.round(10 + r() * 50) : 0;
        const rem = 60 - nodata;
        const active = Math.round(rem * (0.5 + (a % 3) * 0.08 + r() * 0.25));
        const idle = Math.min(rem - active, Math.round(rem * r() * 0.25));
        assetMin.push([active, idle, rem - active - idle, nodata]);
      }

      const cycles: number[][] = [];
      for (let l = 0; l < nl; l++) {
        const n = 6 + Math.floor(r() * 4);
        const base = site.cycleBase[l] ?? 45;
        cycles.push(Array.from({ length: n }, () => Math.round(base * (0.85 + r() * 0.35) * (r() < 0.06 ? 1.5 : 1) * 10) / 10));
      }

      hours.push({ day, hour, shift, covered, inBy, outBy, inspected, defC, defU, defTypeC, defTypeU, started, stageIn, stagePass, passedFirst, binClassC, binClassU, personHours, violC, violU, violTypeC, violTypeU, scheduled, assetMin, cycles });
    }

    for (const shift of ["A", "B", "C"] as ShiftKey[]) {
      if (day === DAYS - 1 && shift !== "A") continue; // later shifts have not happened yet
      const expected = Math.round(260 + r() * 120);
      const bias = shift === "C" ? 0.012 : 0;
      const verified = Math.round(expected * (1 + bias + (r() - 0.5) * 0.08));
      const detected = Math.round(12 + r() * 10);
      const reviewed = Math.round(detected * (0.85 + r() * 0.1));
      const confirmed = Math.round(reviewed * (0.68 + r() * 0.12));
      const decisionMinutes = Array.from({ length: reviewed }, () => Math.round((6 + r() * 26) * (r() < 0.1 ? 2.2 : 1) * 10) / 10);
      const cameras = Array.from({ length: site.cameras }, () => {
        const off = r() < (lowCoverage ? 0.12 : 0.04) ? Math.ceil(r() * 3) : 0;
        const healthy = Math.max(0, 8 - off - (r() < 0.05 ? 1 : 0));
        return { scheduledHours: 8, offlineHours: off, healthyHours: healthy };
      });
      shifts.push({
        day, shift, session: { expected, verified },
        review: { detected, reviewed, confirmed, rejected: reviewed - confirmed, resolved: Math.round(confirmed * (0.8 + r() * 0.15)), decisionMinutes },
        cameras,
      });
    }
  }

  const plots = site.plots.map((plot, i) => {
    const control = 48 + r() * 4;
    return { plot, controlYield: Math.round(control * 10) / 10, plotYield: Math.round((control * (1.04 + i * 0.025 + r() * 0.03)) * 10) / 10 };
  });
  return { hours, shifts, plots };
}
