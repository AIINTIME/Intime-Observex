"use client";

import { LayoutDashboard, LogIn, LogOut } from "lucide-react";
import { useEffect, useState } from "react";
import { AuthModal, type AuthMode } from "@/components/auth/AuthModal";
import { fetchSession, hasTabMark, signOut, watchSession, type AuthUser } from "@/lib/auth-client";
import { DASHBOARD_PATH } from "@/lib/auth-constants";

const pill =
  "auth-pill inline-flex h-11 items-center gap-2 rounded-full px-5 text-sm font-semibold text-white sm:h-12 sm:px-6";

/**
 * Top right of the hero. Signed out: a Log in button that opens the glass form. Signed in: a way into the dashboard and a
 * Log out button. The page itself stays static; who is signed in is asked of the server after it loads.
 */
export function AuthNav() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [modal, setModal] = useState<{ open: boolean; mode: AuthMode }>({ open: false, mode: "login" });

  useEffect(() => {
    let stop: (() => void) | undefined;
    let cancelled = false;

    void (async () => {
      let current = await fetchSession();
      if (cancelled) return;
      // A session cookie without this tab's mark belongs to another tab (or to a tab that was closed): end it.
      if (current && !hasTabMark()) {
        await signOut();
        current = null;
      }
      if (cancelled) return;
      if (current) {
        setUser(current);
        stop = watchSession(() => setUser(null));
        return;
      }
      const params = new URLSearchParams(window.location.search);
      const wanted = params.get("login") ? "login" : params.get("signup") ? "signup" : null;
      if (wanted) {
        window.history.replaceState(null, "", window.location.pathname + window.location.hash);
        setModal({ open: true, mode: wanted });
      }
    })();

    return () => {
      cancelled = true;
      stop?.();
    };
  }, []);

  async function logOut() {
    await signOut();
    setUser(null);
  }

  return (
    <>
      <nav aria-label="Account" className="absolute top-5 right-5 z-10 flex items-center gap-2 sm:top-6 sm:right-8 sm:gap-3">
        {user ? (
          <>
            <a href={DASHBOARD_PATH} className={pill}>
              <LayoutDashboard size={18} aria-hidden="true" />
              <span>Dashboard</span>
            </a>
            <button type="button" onClick={() => void logOut()} className={pill}>
              <LogOut size={18} aria-hidden="true" />
              <span>Log out</span>
            </button>
          </>
        ) : (
          <button type="button" onClick={() => setModal({ open: true, mode: "login" })} className={pill} aria-haspopup="dialog">
            <LogIn size={18} aria-hidden="true" />
            <span>Log in</span>
          </button>
        )}
      </nav>
      <AuthModal
        open={modal.open}
        mode={modal.mode}
        onModeChange={(mode) => setModal((m) => ({ ...m, mode }))}
        onClose={() => setModal((m) => ({ ...m, open: false }))}
      />
    </>
  );
}
