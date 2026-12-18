"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useMemo } from "react";
import { DEFAULT_ROLE, ROLES } from "@/lib/dashboard/config";
import { presetRange, type RangeId } from "@/lib/dashboard/dates";
import type { Basis, Filters, LensId, PackId, RoleId, Scenario, ShiftId } from "@/lib/dashboard/types";

export interface ViewState {
  site: string;
  range: RangeId;
  from: string;
  to: string;
  shift: ShiftId;
  pack: PackId | "all";
  compare: boolean;
  basis: Basis;
  lens: LensId | null;
  wall: boolean;
  role: RoleId;
  scenario: Scenario;
}

const pick = <T extends string>(v: string | null, allowed: readonly T[], fallback: T): T => (allowed.includes(v as T) ? (v as T) : fallback);
const ISO = /^\d{4}-\d{2}-\d{2}$/;

export function useViewState(): [ViewState, (patch: Partial<ViewState>) => void] {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const qs = params.toString();

  const state = useMemo<ViewState>(() => {
    const p = new URLSearchParams(qs);
    const range = pick<RangeId>(p.get("range"), ["today", "7d", "30d", "custom"], "7d");
    const preset = range === "custom" ? null : presetRange(range);
    const from = range === "custom" && ISO.test(p.get("from") ?? "") ? p.get("from")! : preset?.from ?? presetRange("7d").from;
    const to = range === "custom" && ISO.test(p.get("to") ?? "") ? p.get("to")! : preset?.to ?? presetRange("7d").to;
    return {
      site: p.get("site") ?? "site-01",
      range, from: from <= to ? from : to, to: from <= to ? to : from,
      shift: pick<ShiftId>(p.get("shift"), ["all", "A", "B", "C"], "all"),
      pack: (p.get("pack") ?? "all") as PackId | "all",
      compare: p.get("compare") === "1",
      basis: pick<Basis>(p.get("basis"), ["confirmed", "all"], "confirmed"),
      lens: pick<LensId | "">(p.get("lens"), ["overview", "output", "quality", "safety", "review", ""], "") || null,
      wall: p.get("wall") === "1",
      role: pick<RoleId>(p.get("role"), Object.keys(ROLES) as RoleId[], DEFAULT_ROLE),
      scenario: pick<Scenario>(p.get("scenario"), ["ok", "loading", "error", "flaky", "forbidden", "empty", "offline", "lowcoverage"], "ok"),
    };
  }, [qs]);

  const update = useCallback(
    (patch: Partial<ViewState>) => {
      const next = { ...state, ...patch };
      const p = new URLSearchParams();
      if (next.site !== "site-01") p.set("site", next.site);
      if (next.range !== "7d") p.set("range", next.range);
      if (next.range === "custom") { p.set("from", next.from); p.set("to", next.to); }
      if (next.shift !== "all") p.set("shift", next.shift);
      if (next.pack !== "all") p.set("pack", next.pack);
      if (next.compare) p.set("compare", "1");
      if (next.basis !== "confirmed") p.set("basis", next.basis);
      if (next.lens) p.set("lens", next.lens);
      if (next.wall) p.set("wall", "1");
      if (next.role !== DEFAULT_ROLE) p.set("role", next.role);
      if (next.scenario !== "ok") p.set("scenario", next.scenario);
      const s = p.toString();
      router.replace(s ? `${pathname}?${s}` : pathname, { scroll: false });
    },
    [state, router, pathname],
  );
  return [state, update];
}

export const toFilters = (v: ViewState): Filters => ({ site: v.site, from: v.from, to: v.to, shift: v.shift, pack: v.pack, compare: v.compare, basis: v.basis });
