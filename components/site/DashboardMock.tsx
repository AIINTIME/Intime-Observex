import { content } from "@/lib/content";

function Bar({ width }: { width: string }) {
  return <span className="block h-2 rounded-full bg-navy/15" style={{ width }} />;
}

const stateStyles = [
  "bg-amber-100 text-amber-900",
  "bg-emerald-100 text-emerald-900",
  "bg-slate-200 text-slate-800",
];

function CameraTile({ zone }: { zone: "left" | "right" }) {
  return (
    <div className="relative aspect-video overflow-hidden rounded-md bg-navy">
      <svg viewBox="0 0 160 90" className="absolute inset-0 h-full w-full" fill="none" aria-hidden="true">
        <path d="M0 70 L160 58" stroke="#ffffff" strokeOpacity="0.25" />
        <rect
          x={zone === "left" ? 14 : 84}
          y="22"
          width="60"
          height="46"
          stroke="#25aae2"
          strokeWidth="1.5"
          strokeDasharray="4 3"
        />
        <rect x={zone === "left" ? 32 : 100} y="36" width="18" height="30" rx="2" stroke="#ffffff" strokeWidth="1.5" />
      </svg>
      <span className="absolute bottom-1 left-1.5 text-[10px] font-medium text-white">{content.mock.cameraLabel}</span>
    </div>
  );
}

export function DashboardMock() {
  const { mock } = content;
  return (
    <figure className="relative" role="img" aria-label={mock.ariaLabel}>
      <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-xl shadow-navy/10">
        <div className="flex items-center justify-between border-b border-line bg-mist px-4 py-2.5">
          <span className="flex gap-1.5" aria-hidden="true">
            <span className="size-2.5 rounded-full bg-navy/25" />
            <span className="size-2.5 rounded-full bg-navy/25" />
            <span className="size-2.5 rounded-full bg-navy/25" />
          </span>
          <span className="rounded-full border border-navy/50 bg-white px-2.5 py-0.5 text-xs font-semibold text-navy">
            {mock.label}
          </span>
        </div>

        <div className="grid grid-cols-[auto_1fr]">
          <ul className="hidden w-32 space-y-1 border-r border-line p-3 sm:block">
            {mock.sidebar.map((item, index) => (
              <li
                key={item}
                className={`rounded-md px-2.5 py-1.5 text-xs font-medium ${index === 1 ? "bg-navy text-white" : "text-navy"}`}
              >
                {item}
              </li>
            ))}
          </ul>

          <div className="space-y-4 p-4">
            <div className="grid grid-cols-2 gap-3">
              <CameraTile zone="left" />
              <CameraTile zone="right" />
            </div>

            <div>
              <p className="mb-2 text-xs font-semibold text-navy">{mock.eventsTitle}</p>
              <ul className="space-y-2">
                {mock.states.map((state, index) => (
                  <li key={state} className="flex items-center gap-3 rounded-lg border border-line p-2">
                    <span className="hidden h-9 w-12 shrink-0 place-items-center rounded bg-navy/10 min-[420px]:grid" aria-hidden="true">
                      <span className="block h-4 w-6 rounded-sm border border-navy/40" />
                    </span>
                    <span className="min-w-0 flex-1 space-y-1.5">
                      <Bar width={index === 1 ? "70%" : "85%"} />
                      <Bar width="45%" />
                    </span>
                    <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${stateStyles[index]}`}>{state}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className="mb-2 text-xs font-semibold text-navy">{mock.timelineTitle}</p>
              <div className="relative h-6 rounded-full bg-navy/10" aria-hidden="true">
                <span className="absolute top-1/2 left-[18%] size-3 -translate-y-1/2 rounded-full bg-cyan" />
                <span className="absolute top-1/2 left-[46%] size-3 -translate-y-1/2 rounded-full bg-navy" />
                <span className="absolute top-1/2 left-[73%] size-3 -translate-y-1/2 rounded-full bg-cyan" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </figure>
  );
}
