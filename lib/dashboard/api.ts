import type { DashboardPayload, SiteOption } from "./types";
import type { ViewState } from "@/components/dashboard/useViewState";

export const API_BASE = "/mock-api/v1";

export class ApiError extends Error {
  constructor(public kind: "forbidden" | "error") {
    super(kind);
  }
}

export async function fetchDashboard(v: ViewState, nonce: string): Promise<DashboardPayload> {
  const q = new URLSearchParams({ site: v.site, from: v.from, to: v.to, shift: v.shift, pack: v.pack, compare: v.compare ? "1" : "0", basis: v.basis, scenario: v.scenario });
  if (v.scenario === "flaky") q.set("nonce", nonce);
  let res: Response;
  try {
    res = await fetch(`${API_BASE}/dashboard?${q}`);
  } catch {
    throw new ApiError("error");
  }
  if (res.status === 403) throw new ApiError("forbidden");
  if (!res.ok) throw new ApiError("error");
  return (await res.json()) as DashboardPayload;
}

export async function fetchSites(): Promise<SiteOption[]> {
  const res = await fetch(`${API_BASE}/sites`);
  if (!res.ok) throw new ApiError("error");
  return ((await res.json()) as { sites: SiteOption[] }).sites;
}
