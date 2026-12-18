import { LogoutButton } from "@/components/auth/LogoutButton";

function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] ?? "") + (parts.length > 1 ? (parts.at(-1)?.[0] ?? "") : "")).toUpperCase() || "U";
}

/** The page title is the only text on this page set in Playfair Display. */
export function PageHeader({ user, readOnly }: { user: { name: string; email: string }; readOnly: boolean }) {
  return (
    <header className="flex flex-wrap items-start justify-between gap-3">
      <div className="min-w-0">
        <h1 className="font-[family-name:var(--font-playfair)] text-3xl leading-tight font-bold text-[#0B2756] sm:text-4xl">Site Operations Dashboard</h1>
        <p className="mt-1 text-sm text-[#2B3A55] sm:text-base">Real-time AI vision insights, events and site status</p>
      </div>
      <div className="flex items-center gap-3">
        <span
          className="grid size-10 place-items-center rounded-full bg-[#0B2756] text-sm font-semibold text-white"
          title={`${user.name} (${user.email})`}
          aria-label={`Signed in as ${user.name}`}
          role="img"
        >
          {initialsOf(user.name)}
        </span>
        {!readOnly ? <LogoutButton /> : null}
      </div>
    </header>
  );
}
