import type { KpiId, PackId, SiteOption } from "../types";

export interface MockSite {
  id: string;
  name: string;
  packs: PackId[];
  seed: number;
  hasData: boolean;
  cameras: number;
  edgeBoxes: number;
  zones: string[];
  assets: string[];
  lines: string[];
  /** Takt in seconds. Null when the site has none set. */
  takt: number | null;
  cycleBase: number[];
  /** Targets are set per site. Missing means "Target not set, pilot pending". */
  targets: Partial<Record<KpiId, number>>;
  plots: string[];
}

export const MOCK_SITES: MockSite[] = [
  {
    id: "site-01", name: "Kolkata Site – 01", seed: 11, hasData: true, cameras: 12, edgeBoxes: 4,
    packs: ["manufacturing", "food-processing", "garbage-segregation", "construction", "inventory", "agriculture"],
    zones: ["Zone A", "Zone B", "Zone C", "Zone D", "Zone E"],
    assets: ["Asset 01", "Asset 02", "Asset 03", "Asset 04", "Asset 05", "Asset 06"],
    lines: ["Line 1", "Line 2", "Line 3"],
    takt: 50, cycleBase: [46, 52, 40], targets: { 3: 92, 10: 95 },
    plots: ["Plot 1", "Plot 2", "Plot 3", "Plot 4"],
  },
  {
    id: "site-02", name: "Site 02", seed: 29, hasData: true, cameras: 8, edgeBoxes: 2,
    packs: ["sports", "electronics"],
    zones: ["Zone A", "Zone B", "Zone C", "Zone D", "Zone E"],
    assets: ["Court 1", "Court 2", "Station 1", "Station 2", "Station 3", "Station 4"],
    lines: ["Line 1", "Line 2", "Line 3"],
    takt: null, cycleBase: [28, 34, 31], targets: {},
    plots: [],
  },
  {
    id: "site-03", name: "Site 03 (new)", seed: 3, hasData: false, cameras: 0, edgeBoxes: 0,
    packs: ["manufacturing"],
    zones: [], assets: [], lines: [], takt: null, cycleBase: [], targets: {}, plots: [],
  },
];

export const siteById = (id: string): MockSite => MOCK_SITES.find((s) => s.id === id) ?? MOCK_SITES[0]!;
export const siteOptions = (): SiteOption[] => MOCK_SITES.map((s) => ({ id: s.id, name: s.name, packs: s.packs }));

export const CLASSES = ["Paper", "Plastic", "Metal", "Glass"];
export const BINS = ["Bin 1", "Bin 2", "Bin 3", "Bin 4"];
export const ITEM_TYPES = ["Type A", "Type B", "Type C"];
export const DEFECT_TYPES = ["Surface mark", "Short fill", "Seal fault", "Misalignment", "Foreign matter"];
export const VIOLATION_TYPES = ["No helmet", "No vest", "Restricted zone entry", "Near vehicle path"];
export const STAGES = ["Stage 1", "Stage 2", "Stage 3", "Stage 4"];
