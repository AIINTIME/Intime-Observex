"use client";

import { useEffect, useRef } from "react";
import { hasTabMark, signOut, watchSession } from "@/lib/auth-client";

/**
 * Sits on top of the dashboard until this tab is confirmed as the one that signed in, then keeps watching.
 * Any way the session can end (logout in another tab, expiry, a closed or back-forwarded page) sends the visitor to the home page.
 */
export function SessionGuard() {
  const cover = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!hasTabMark()) {
      void signOut().finally(() => window.location.replace("/?login=1"));
      return;
    }
    if (cover.current) cover.current.style.display = "none";
    return watchSession((reason) => window.location.replace(reason === "remote" ? "/" : "/?login=1"));
  }, []);

  return (
    <div ref={cover} role="status" className="fixed inset-0 z-50 grid place-items-center bg-[#f6f8fc] text-sm font-medium text-[#2a3550]">
      Checking your session...
    </div>
  );
}
