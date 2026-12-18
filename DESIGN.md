# Dashboard design

Route: `/dashboard` (signed in). `/dashboard-sample` is a sign-in free preview used by the e2e tests, open in dev and closed in production unless `DASHBOARD_PREVIEW=1`.

## Layout, top to bottom
1. Page header and Sample data banner (role picker lives in the banner).
2. Filter bar: site, date range, shift, use-case pack, compare, data basis, freshness, coverage badge, Ask Platform AI, Wall mode.
3. Attention strip: open events by severity, Review Queue, active alerts, cameras online, edge boxes healthy. Each links to its page.
4. KPI tiles, one per KPI the site's packs use. A tile opens its lens and scrolls to its chart.
5. Lens tabs: Overview, Output and Efficiency, Quality and Yield, Safety, Review and Health.
6. Bottom row: site map, latest confirmed events, AI summary (text from the API only).

Breakpoints: 1440 primary, 1920 and 768 scale the same grid, 390 is a read-only stack (chart actions hidden). Wall mode is a fixed 1920 by 1080 canvas scaled to fit, no filters or drill-down, refresh every 30 s.

Roles: Viewer (tiles, Overview), Reviewer (attention strip first, KPI 9 first, Review and Health default), Site Manager (all lenses), Executive (tiles and trend charts only).

## Code map
- `lib/dashboard/formulas.ts`: every formula, once. Pure, with unit tests.
- `lib/dashboard/config.ts`: KPI catalogue, per-pack vocabulary, role defaults, thresholds.
- `lib/dashboard/mock/`: fixtures, aggregation (calls the formulas), MSW handlers. The UI renders aggregates and never recalculates.

## KPI to chart map
| KPI | Charts |
| --- | --- |
| 1 Throughput | line with shift bands and target, stacked column by item type |
| 2 Defect rate | p-chart, Pareto of defect types |
| 3 Yield | first-pass and rolled yield line with target band, loss waterfall, plot against control |
| 4 Segregation purity | 100% stacked bar per bin and shift, contamination heatmap |
| 5 Safety violation rate | zone by hour heatmap, trend with moving average, Pareto by type |
| 6 Utilisation | stacked bar per asset (active, idle, stopped, no data), state timeline per shift |
| 7 Cycle and dwell | histogram with P50 and P90, box plot |
| 8 Count variance | expected against observed scatter with 45 degree line, variance by shift |
| 9 Review and response | funnel, time to review line with SLA threshold |
| 10 Coverage and health | camera by day heatmap, uptime line, gauge |

Every chart card: title, KPI number, View events, Table view, Export CSV, formula tooltip, text summary for screen readers.

## States
Loading skeleton, new site (onboarding steps), empty range, error with retry, no permission, offline edge banner with last sync, low coverage warning (threshold 90, to confirm), unconfirmed values marked when included, data gaps drawn as gaps or hatched, never zero. Mock scenarios: `?scenario=ok|loading|error|flaky|forbidden|empty|offline|lowcoverage`.
