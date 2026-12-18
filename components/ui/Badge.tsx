import type { Badge as BadgeLabel } from "@/lib/content";

export function Badge({ children }: { children: BadgeLabel }) {
  return (
    <span className="inline-flex shrink-0 items-center rounded-full border border-navy/50 bg-white px-2.5 py-0.5 text-xs font-semibold text-navy">
      {children}
    </span>
  );
}
