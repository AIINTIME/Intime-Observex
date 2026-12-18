import { delay, http, HttpResponse } from "msw";
import type { Basis, Filters, PackId, Scenario, ShiftId } from "../types";
import { buildDashboard } from "./aggregate";
import { siteOptions } from "./sites";

import { API_BASE } from "../api";
export { API_BASE };

const SCENARIOS: Scenario[] = ["ok", "loading", "error", "flaky", "forbidden", "empty", "offline", "lowcoverage"];
const flakySeen = new Set<string>();

export function parseFilters(params: URLSearchParams): Filters {
  const shift = params.get("shift");
  const basis = params.get("basis");
  return {
    site: params.get("site") ?? "site-01",
    from: params.get("from") ?? "2026-12-11",
    to: params.get("to") ?? "2026-12-17",
    shift: (["all", "A", "B", "C"].includes(shift ?? "") ? shift : "all") as ShiftId,
    pack: (params.get("pack") ?? "all") as PackId | "all",
    compare: params.get("compare") === "1",
    basis: (basis === "all" ? "all" : "confirmed") as Basis,
  };
}

export const handlers = [
  http.get(`${API_BASE}/sites`, () => HttpResponse.json({ sites: siteOptions() })),
  http.get(`${API_BASE}/dashboard`, async ({ request }) => {
    const url = new URL(request.url);
    const raw = url.searchParams.get("scenario") ?? "ok";
    const scenario = (SCENARIOS as string[]).includes(raw) ? (raw as Scenario) : "ok";
    if (scenario === "loading") await delay("infinite");
    await delay(60);
    if (scenario === "error") return HttpResponse.json({ error: "Sample server error" }, { status: 500 });
    if (scenario === "forbidden") return HttpResponse.json({ error: "No permission" }, { status: 403 });
    if (scenario === "flaky") {
      const key = url.searchParams.get("nonce") ?? "default";
      if (!flakySeen.has(key)) {
        flakySeen.add(key);
        return HttpResponse.json({ error: "Sample server error" }, { status: 500 });
      }
    }
    return HttpResponse.json(buildDashboard(parseFilters(url.searchParams), scenario));
  }),
];
