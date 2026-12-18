import { CircleAlert, Lock, RefreshCw } from "lucide-react";

const box = "rounded-xl border bg-white p-6 shadow-sm";

export function Skeleton() {
  return (
    <div role="status" aria-busy="true" data-testid="skeleton" className="flex flex-col gap-4">
      <span className="sr-only">Loading dashboard</span>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {Array.from({ length: 5 }, (_, i) => <div key={i} className="h-24 animate-pulse rounded-xl bg-[#E6EDF4] motion-reduce:animate-none" />)}
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {Array.from({ length: 10 }, (_, i) => <div key={i} className="h-44 animate-pulse rounded-xl bg-[#E6EDF4] motion-reduce:animate-none" />)}
      </div>
      <div className="grid grid-cols-1 gap-3 xl:grid-cols-2">
        {Array.from({ length: 4 }, (_, i) => <div key={i} className="h-80 animate-pulse rounded-xl bg-[#E6EDF4] motion-reduce:animate-none" />)}
      </div>
    </div>
  );
}

export function ErrorState({ onRetry }: { onRetry: () => void }) {
  return (
    <div role="alert" data-testid="error-state" className={`${box} border-[#F0B4AE]`}>
      <h2 className="flex items-center gap-2 font-sans text-lg font-semibold text-[#8F1D14]"><CircleAlert className="size-5" aria-hidden="true" /> The dashboard did not load</h2>
      <p className="mt-2 text-sm text-[#12203A]">The sample service returned an error. Your filters are kept.</p>
      <button type="button" onClick={onRetry} className="mt-4 inline-flex h-10 items-center gap-2 rounded-lg bg-[#0B2756] px-4 text-sm font-semibold text-white hover:bg-[#12397A]">
        <RefreshCw className="size-4" aria-hidden="true" /> Retry
      </button>
    </div>
  );
}

export function NoPermission() {
  return (
    <div role="alert" data-testid="no-permission" className={`${box} border-[#D5E1EC]`}>
      <h2 className="flex items-center gap-2 font-sans text-lg font-semibold text-[#0B2756]"><Lock className="size-5" aria-hidden="true" /> You do not have permission to view this dashboard</h2>
      <p className="mt-2 text-sm text-[#12203A]">Ask a Site Manager to give you access to this site.</p>
    </div>
  );
}

const STEPS = [
  "Register the edge box for this site.",
  "Add cameras and check their streams.",
  "Draw counting lines and zones for each camera.",
  "Enable a use-case pack for the site.",
  "Let the first events arrive, then confirm them in the Review Queue.",
];

export function NewSiteEmpty({ siteName }: { siteName: string }) {
  return (
    <section data-testid="empty-new-site" aria-labelledby="empty-t" className={`${box} border-[#D5E1EC]`}>
      <h2 id="empty-t" className="font-sans text-xl font-semibold text-[#0B2756]">No data yet for {siteName}</h2>
      <p className="mt-2 text-sm text-[#12203A]">KPIs appear after cameras send data and reviewers confirm events. Follow these steps.</p>
      <ol className="mt-4 flex list-decimal flex-col gap-2 pl-5 text-sm text-[#12203A]">
        {STEPS.map((s) => <li key={s}>{s}</li>)}
      </ol>
      <div className="mt-5 flex flex-wrap gap-3">
        <a href="/edge-devices" className="inline-flex h-10 items-center rounded-lg bg-[#0B2756] px-4 text-sm font-semibold text-white hover:bg-[#12397A]">Open Edge Devices</a>
        <a href="/cameras" className="inline-flex h-10 items-center rounded-lg border border-[#B9C7D6] px-4 text-sm font-semibold text-[#0B2756] hover:bg-[#F2F7FB]">Open Cameras</a>
      </div>
    </section>
  );
}

export function EmptyRange({ onReset }: { onReset: () => void }) {
  return (
    <section data-testid="empty-range" className={`${box} border-[#D5E1EC]`}>
      <h2 className="font-sans text-xl font-semibold text-[#0B2756]">No data in this date range</h2>
      <p className="mt-2 text-sm text-[#12203A]">Nothing was recorded for these filters. Try a wider range.</p>
      <button type="button" onClick={onReset} className="mt-4 inline-flex h-10 items-center rounded-lg bg-[#0B2756] px-4 text-sm font-semibold text-white hover:bg-[#12397A]">Show the last 7 days</button>
    </section>
  );
}
