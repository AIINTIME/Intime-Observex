"use client";

import { LogOut } from "lucide-react";
import { useState } from "react";
import { signOut } from "@/lib/auth-client";

/** Dashboard log out. replace() so the dashboard page is not left in the history for Back to return to. */
export function LogoutButton() {
  const [busy, setBusy] = useState(false);
  return (
    <button
      type="button"
      disabled={busy}
      onClick={() => {
        setBusy(true);
        void signOut().finally(() => window.location.replace("/"));
      }}
      className="flex h-10 items-center gap-2 rounded-lg border border-[#D5E1EC] bg-white px-3 text-sm font-medium whitespace-nowrap text-[#0B2756] shadow-sm hover:bg-[#F2F7FB] disabled:opacity-50"
    >
      <LogOut className="size-4 text-[#0B5FA5]" strokeWidth={1.8} aria-hidden="true" />
      Log out
    </button>
  );
}
