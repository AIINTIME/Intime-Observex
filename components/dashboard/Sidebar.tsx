import {
  Bell, ChartColumn, CirclePlay, ClipboardList, FolderKanban, House, Layers, MapPin, Monitor, Rss, ScanEye, Server, Settings,
  SlidersHorizontal, Sparkle, SquareCheckBig, Video, type LucideIcon,
} from "lucide-react";

type Item = { label: string; icon: LucideIcon; active?: boolean };

const groups: Item[][] = [
  [
    { label: "Dashboard", icon: House, active: true },
    { label: "Platform AI", icon: Sparkle },
    { label: "Live Wall", icon: Monitor },
    { label: "Feeds", icon: Rss },
    { label: "Channels", icon: Layers },
    { label: "Cameras", icon: Video },
    { label: "Camera Controller", icon: SlidersHorizontal },
    { label: "Review Queue", icon: ClipboardList },
    { label: "Alerts", icon: Bell },
    { label: "Timeline and Playback", icon: CirclePlay },
  ],
  [{ label: "Projects", icon: FolderKanban }],
  [
    { label: "AI Summaries", icon: Sparkle },
    { label: "Analytics and Reports", icon: ChartColumn },
    { label: "Sites and Map", icon: MapPin },
    { label: "Edge Devices", icon: Server },
    { label: "Cases and Tasks", icon: SquareCheckBig },
    { label: "Profile and Preferences", icon: Settings },
  ],
];

/** Full width on desktop, icon rail on tablet, hidden on phones. */
export function Sidebar() {
  return (
    <aside
      className="sticky top-0 hidden h-dvh w-16 shrink-0 flex-col overflow-y-auto md:flex xl:w-60"
      style={{ background: "linear-gradient(180deg,#0B2756 0%,#0A2149 55%,#08193A 100%)" }}
    >
      <div className="flex h-16 shrink-0 items-center justify-center gap-2 xl:justify-start xl:px-5">
        <ScanEye className="size-8 shrink-0 text-[#25AAE2]" strokeWidth={1.7} aria-hidden="true" />
        <span className="hidden text-xl font-medium text-white xl:inline">Vision AI</span>
      </div>
      <nav aria-label="Primary" className="flex flex-1 flex-col px-2 pb-4">
        {groups.map((group, gi) => (
          <div key={gi} className={gi > 0 ? "mt-2 border-t border-white/15 pt-2" : "mt-2"}>
            {group.map(({ label, icon: Icon, active }) => (
              <button
                key={label}
                type="button"
                title={label}
                aria-label={label}
                aria-current={active ? "page" : undefined}
                className={`flex h-10 w-full items-center justify-center gap-3 rounded-lg text-sm whitespace-nowrap xl:justify-start xl:px-3 ${
                  active ? "bg-[#1368EE] font-semibold text-white" : "font-medium text-[#E4EDFB] hover:bg-white/10"
                }`}
              >
                <Icon className="size-5 shrink-0" strokeWidth={1.7} aria-hidden="true" />
                <span className="hidden xl:inline">{label}</span>
              </button>
            ))}
          </div>
        ))}
      </nav>
    </aside>
  );
}
