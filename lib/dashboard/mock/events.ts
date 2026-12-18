import type { EventItem, PackId, Severity } from "../types";
import { siteById } from "./sites";

/** Fixture events. A real back end would return these from the event store. */
interface Template { title: string; image: string | null }
const BY_PACK: Record<PackId, Template[]> = {
  construction: [{ title: "PPE violation", image: "/dashboard-img/event-ppe.webp" }, { title: "Restricted zone entry", image: "/dashboard-img/event-zone.webp" }],
  inventory: [{ title: "Inventory mismatch", image: "/dashboard-img/event-inventory.webp" }],
  manufacturing: [{ title: "Defect detected", image: null }],
  "food-processing": [{ title: "Rejected pack", image: null }],
  electronics: [{ title: "Board defect", image: null }],
  "garbage-segregation": [{ title: "Contamination in bin", image: null }],
  sports: [{ title: "Play count gap", image: null }],
  agriculture: [{ title: "Plot count mismatch", image: null }],
};

export interface FixtureEvent extends EventItem { resolved: boolean; minutesAgo: number }

export function eventsFor(siteId: string, asOf: Date): FixtureEvent[] {
  const site = siteById(siteId);
  if (!site.hasData) return [];
  const templates = site.packs.flatMap((p) => BY_PACK[p]);
  const sev: Severity[] = ["critical", "high", "high", "medium", "medium", "medium", "low", "low"];
  const out: FixtureEvent[] = [];
  for (let i = 0; i < 36; i++) {
    const t = templates[i % templates.length]!;
    const minutesAgo = 14 + i * 53 + ((i * 17) % 40);
    out.push({
      id: `EV-${1200 - i}`,
      title: t.title,
      zone: site.zones[i % site.zones.length]!,
      camera: `Cam-${String(1 + ((i * 5) % site.cameras)).padStart(2, "0")}`,
      severity: sev[(i * 3) % sev.length]!,
      at: new Date(asOf.getTime() - minutesAgo * 60_000).toISOString(),
      status: i % 3 === 1 ? "unconfirmed" : "confirmed",
      image: t.image,
      resolved: i % 4 === 3,
      minutesAgo,
    });
  }
  return out;
}
