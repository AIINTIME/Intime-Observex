"use client";

import { keepPreviousData, QueryClient, QueryClientProvider, useQuery } from "@tanstack/react-query";
import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { SessionGuard } from "@/components/auth/SessionGuard";
import { ApiError, fetchDashboard, fetchSites } from "@/lib/dashboard/api";
import { KPI_CATALOGUE, LENSES, overviewKpis, ROLES, TREND_CHARTS, vocabFor } from "@/lib/dashboard/config";
import { presetRange } from "@/lib/dashboard/dates";
import type { ChartPayload, DashboardPayload, KpiId, LensId, RoleId } from "@/lib/dashboard/types";
import { playfair } from "./fonts";
import { AttentionStrip } from "./AttentionStrip";
import { AiSummaryCard, LatestEvents, LowCoverageBanner, MiniMap, OfflineBanner, SampleBanner } from "./BottomRow";
import { ChartCard } from "./ChartCard";
import { FilterBar } from "./FilterBar";
import { KpiTile } from "./KpiTile";
import { PageHeader } from "./PageHeader";
import { Sidebar } from "./Sidebar";
import { EmptyRange, ErrorState, NewSiteEmpty, NoPermission, Skeleton } from "./States";
import { toFilters, useViewState, type ViewState } from "./useViewState";
import { WallView } from "./WallView";

export interface DashboardUser { name: string; email: string }

/** Starts the Mock Service Worker, then lets the page ask for data. Replace this with the real API client later. */
function useMocks(): boolean {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let live = true;
    void import("@/lib/dashboard/mock/browser").then((m) => m.startMocks()).then(() => live && setReady(true));
    return () => { live = false; };
  }, []);
  return ready;
}

function chartsForLens(data: DashboardPayload, lens: LensId, packs: string[]): ChartPayload[] {
  const byId = new Map(data.charts.map((c) => [c.id, c]));
  const kpis = data.meta.kpis;
  if (lens === "overview") {
    return overviewKpis(kpis, packs as never).flatMap((k) => { const c = byId.get(KPI_CATALOGUE[k].primaryChart); return c ? [c] : []; });
  }
  const lensKpis = LENSES.find((l) => l.id === lens)?.kpis ?? [];
  return lensKpis.filter((k) => kpis.includes(k)).flatMap((k) => KPI_CATALOGUE[k].charts.flatMap((id) => { const c = byId.get(id); return c ? [c] : []; }));
}

function Inner({ user, guard }: { user: DashboardUser; guard: boolean }) {
  const [view, update] = useViewState();
  const ready = useMocks();
  const [nonce] = useState(() => Math.random().toString(36).slice(2));
  const role = ROLES[view.role];

  const sites = useQuery({ queryKey: ["sites"], queryFn: fetchSites, enabled: ready, staleTime: Infinity });
  const q = useQuery({
    queryKey: ["dashboard", view.site, view.from, view.to, view.shift, view.pack, view.compare, view.basis, view.scenario],
    queryFn: () => fetchDashboard(view, nonce),
    enabled: ready,
    retry: false,
    placeholderData: keepPreviousData,
    refetchInterval: view.wall ? 30_000 : false,
  });
  const data = q.data;
  const filters = toFilters(view);

  const activePacks = useMemo(() => (data ? (view.pack === "all" ? data.meta.enabledPacks : [view.pack]) : []), [data, view.pack]);
  const pack = data?.meta.vocabPack ?? null;

  const tiles = useMemo(() => {
    if (!data) return [];
    const first = role.kpiFirst;
    return [...data.tiles].sort((a, b) => (first.includes(b.kpi) ? 1 : 0) - (first.includes(a.kpi) ? 1 : 0) || a.kpi - b.kpi);
  }, [data, role]);

  const lensList = useMemo(
    () => LENSES.filter((l) => role.lenses.includes(l.id) && (l.id === "overview" || l.kpis.some((k) => data?.meta.kpis.includes(k)))),
    [role, data],
  );
  const lens: LensId = view.lens && lensList.some((l) => l.id === view.lens) ? view.lens : role.defaultLens;
  const lensCharts = useMemo(() => (data ? chartsForLens(data, lens, activePacks) : []), [data, lens, activePacks]);
  const trendCharts = useMemo(() => (data ? data.charts.filter((c) => TREND_CHARTS.includes(c.id)) : []), [data]);

  // Tile drill-down: open the lens that holds the KPI, then bring its main chart into view.
  const [pending, setPending] = useState<KpiId | null>(null);
  const [tick, setTick] = useState(0);
  const onDrill = useCallback((kpi: KpiId) => {
    const target = LENSES.find((l) => l.id !== "overview" && l.kpis.includes(kpi));
    if (role.showLenses && target) update({ lens: target.id });
    setTick(0);
    setPending(kpi);
  }, [role.showLenses, update]);
  useEffect(() => {
    if (pending === null) return;
    const id = window.setTimeout(() => {
      const el = document.getElementById(`chart-${KPI_CATALOGUE[pending].primaryChart}`) ?? document.getElementById(`chart-${KPI_CATALOGUE[pending].charts[0]}`);
      if (el) {
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
        el.querySelector<HTMLElement>("h3")?.focus({ preventScroll: true });
        setPending(null);
      } else if (tick > 20) setPending(null);
      else setTick((t) => t + 1);
    }, 60);
    return () => window.clearTimeout(id);
  }, [pending, lens, data, tick]);

  const exitWall = useCallback(() => update({ wall: false }), [update]);

  if (view.wall && data?.meta.hasData) {
    return <div className={playfair.variable}>{guard ? <SessionGuard /> : null}<WallView data={data} tiles={tiles} charts={role.trendsOnly ? trendCharts : chartsForLens(data, "overview", activePacks)} filters={filters} pack={pack} onExit={exitWall} /></div>;
  }

  const vocab = vocabFor(pack);
  const body = (() => {
    if (!ready || (q.isPending && !data)) return <Skeleton />;
    if (q.error instanceof ApiError && q.error.kind === "forbidden") return <NoPermission />;
    if (q.isError && !data) return <ErrorState onRetry={() => void q.refetch()} />;
    if (!data) return <Skeleton />;
    if (!data.meta.hasData) {
      return data.meta.newSite ? <NewSiteEmpty siteName={data.meta.siteName} /> : <EmptyRange onReset={() => update({ range: "7d", ...presetRange("7d") })} />;
    }
    const attention = role.showAttention ? <AttentionStrip a={data.attention} /> : null;
    return (
      <>
        {data.meta.edgeOffline.length > 0 ? <OfflineBanner items={data.meta.edgeOffline} asOf={data.meta.asOf} /> : null}
        {data.meta.coverage !== null && data.meta.coverage < data.meta.lowCoverageThreshold ? <LowCoverageBanner coverage={data.meta.coverage} threshold={data.meta.lowCoverageThreshold} /> : null}
        {attention}
        <section aria-label="Key performance indicators" data-testid="tiles" className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
          {tiles.map((t, i) => (
            <KpiTile key={t.kpi} tile={t} pack={pack} basis={view.basis} threshold={data.meta.lowCoverageThreshold} onDrill={onDrill} align={i % 5 >= 3 ? "right" : "left"} />
          ))}
        </section>

        {role.trendsOnly ? (
          <section aria-labelledby="trends-t" className="flex flex-col gap-3">
            <h2 id="trends-t" className="font-sans text-lg font-semibold text-[#0B2756]">Trends</h2>
            <div className="grid grid-cols-1 gap-3 xl:grid-cols-2">
              {trendCharts.map((c) => <ChartCard key={c.id} chart={c} pack={pack} filters={filters} interactive={false} />)}
            </div>
          </section>
        ) : (
          <section aria-label="Charts" className="flex flex-col gap-3">
            {role.showLenses ? (
              <div role="tablist" aria-label="Lenses" className="flex gap-1 overflow-x-auto border-b border-[#D5E1EC]">
                {lensList.map((l) => (
                  <button
                    key={l.id} id={`tab-${l.id}`} role="tab" type="button" aria-selected={lens === l.id} aria-controls="lens-panel" tabIndex={lens === l.id ? 0 : -1}
                    onClick={() => update({ lens: l.id })}
                    onKeyDown={(e) => {
                      const i = lensList.findIndex((x) => x.id === lens);
                      const next = e.key === "ArrowRight" ? lensList[(i + 1) % lensList.length] : e.key === "ArrowLeft" ? lensList[(i - 1 + lensList.length) % lensList.length] : e.key === "Home" ? lensList[0] : e.key === "End" ? lensList[lensList.length - 1] : null;
                      if (next) { e.preventDefault(); update({ lens: next.id }); requestAnimationFrame(() => document.getElementById(`tab-${next.id}`)?.focus()); }
                    }}
                    className={`-mb-px shrink-0 border-b-2 px-4 py-2.5 text-sm font-semibold whitespace-nowrap ${lens === l.id ? "border-[#0B2756] text-[#0B2756]" : "border-transparent text-[#2B3A55] hover:text-[#0B2756]"}`}
                  >
                    {l.label}
                  </button>
                ))}
              </div>
            ) : (
              <h2 className="font-sans text-lg font-semibold text-[#0B2756]">Overview</h2>
            )}
            <div id="lens-panel" role={role.showLenses ? "tabpanel" : "region"} aria-labelledby={role.showLenses ? `tab-${lens}` : undefined} aria-label={role.showLenses ? undefined : "Overview charts"} data-testid="lens-panel" className="grid grid-cols-1 gap-3 xl:grid-cols-2">
              {lensCharts.map((c) => <ChartCard key={c.id} chart={c} pack={pack} filters={filters} />)}
            </div>
          </section>
        )}

        {role.showBottomRow ? (
          <section aria-label="Site status" className="grid grid-cols-1 gap-3 lg:grid-cols-3">
            <MiniMap map={data.siteMap} siteName={data.meta.siteName} />
            <LatestEvents events={data.latestEvents} />
            <AiSummaryCard summary={data.aiSummary} />
          </section>
        ) : null}
      </>
    );
  })();

  return (
    <div className={`${playfair.variable} flex min-h-dvh bg-[#F2F7FB] font-sans text-[#12203A]`}>
      {guard ? <SessionGuard /> : null}
      <Sidebar />
      <main id="main" className="min-w-0 flex-1" aria-busy={q.isFetching}>
        <div className="mx-auto flex max-w-[1600px] flex-col gap-4 p-4 md:p-6">
          <PageHeader user={user} readOnly={false} />
          <SampleBanner>
            <label className="flex items-center gap-2 text-xs font-semibold">
              Viewing as
              <select value={view.role} onChange={(e) => update({ role: e.target.value as RoleId, lens: null })} className="h-8 rounded-md border border-[#7FB5DC] bg-white px-2 text-xs font-medium text-[#12203A]">
                {(Object.keys(ROLES) as RoleId[]).map((r) => <option key={r} value={r}>{ROLES[r].label}</option>)}
              </select>
            </label>
          </SampleBanner>
          <FilterBar view={view} update={update} sites={sites.data ?? []} meta={data?.meta ?? null} />
          {body}
          <p className="sr-only">Vocabulary in use: {vocab.name}.</p>
        </div>
      </main>
    </div>
  );
}

export function DashboardApp({ user, guard = false }: { user: DashboardUser; guard?: boolean }) {
  const [client] = useState(() => new QueryClient({ defaultOptions: { queries: { refetchOnWindowFocus: false } } }));
  return (
    <QueryClientProvider client={client}>
      <Suspense fallback={<Skeleton />}>
        <Inner user={user} guard={guard} />
      </Suspense>
    </QueryClientProvider>
  );
}

export type { ViewState };
