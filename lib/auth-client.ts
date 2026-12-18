import { AUTH_CHANNEL, HEARTBEAT_INTERVAL_MS, TAB_MARK_KEY } from "@/lib/auth-constants";

/** Browser side of the session. Only call from effects and event handlers. */

export type AuthUser = { name: string; email: string };

/** Remember that this tab is the one that signed in. sessionStorage is per tab and is wiped when the tab closes. */
export function markTab() {
  try {
    sessionStorage.setItem(TAB_MARK_KEY, "1");
  } catch {
    /* Storage blocked: the server side checks still apply. */
  }
}

export function clearTabMark() {
  try {
    sessionStorage.removeItem(TAB_MARK_KEY);
  } catch {
    /* ignore */
  }
}

export function hasTabMark(): boolean {
  try {
    return sessionStorage.getItem(TAB_MARK_KEY) === "1";
  } catch {
    // Storage is blocked (some private modes): the server side rules still apply, so do not lock the user out.
    return true;
  }
}

const jsonInit = { credentials: "same-origin", cache: "no-store" } as const;

export async function fetchSession(): Promise<AuthUser | null> {
  try {
    const response = await fetch("/api/auth/session", jsonInit);
    if (!response.ok) return null;
    const data = (await response.json()) as { authenticated: boolean; user?: AuthUser };
    return data.authenticated && data.user ? data.user : null;
  } catch {
    return null;
  }
}

/** Returns false when the server says the session is gone. A network error is not treated as a sign out. */
export async function sendHeartbeat(): Promise<boolean> {
  try {
    const response = await fetch("/api/auth/session", { ...jsonInit, method: "POST" });
    return response.status !== 401;
  } catch {
    return true;
  }
}

export async function signOut(): Promise<void> {
  clearTabMark();
  try {
    await fetch("/api/auth/logout", { ...jsonInit, method: "POST" });
  } catch {
    /* The idle timeout ends the session if the server could not be reached. */
  }
  try {
    const channel = new BroadcastChannel(AUTH_CHANNEL);
    channel.postMessage("logout");
    channel.close();
  } catch {
    /* ignore */
  }
}

/** Tell the server this tab is going away. The session ends in seconds unless the next page load claims it back. */
export function sendLeave() {
  try {
    navigator.sendBeacon("/api/auth/leave");
  } catch {
    /* The idle timeout is the backstop. */
  }
}

export type EndReason = "expired" | "remote";

/**
 * Keeps a signed-in tab honest. Starts a heartbeat, reports the tab leaving, re-checks when a page comes back from the
 * back/forward cache or the tab regains focus, and ends when the server drops the session, when this is not the tab that
 * signed in, or when another tab signs out. Calls onEnded once. Returns a cleanup function.
 */
export function watchSession(onEnded: (reason: EndReason) => void): () => void {
  let ended = false;
  let inFlight = false;
  const end = (reason: EndReason) => {
    if (ended) return;
    ended = true;
    clearTabMark();
    onEnded(reason);
  };

  const verify = async () => {
    if (ended || inFlight) return;
    inFlight = true;
    try {
      if (!hasTabMark()) {
        // The session cookie is shared by every tab, so a tab that did not sign in must not ride on another tab's session.
        await signOut();
        end("expired");
      } else if (!(await sendHeartbeat())) {
        end("expired");
      }
    } finally {
      inFlight = false;
    }
  };

  void verify();
  const early = window.setTimeout(() => void verify(), 5000);
  const timer = window.setInterval(() => void verify(), HEARTBEAT_INTERVAL_MS);
  const onVisible = () => {
    if (document.visibilityState === "visible") void verify();
  };
  const onPageShow = (event: PageTransitionEvent) => {
    if (event.persisted) void verify();
  };
  document.addEventListener("visibilitychange", onVisible);
  window.addEventListener("pageshow", onPageShow);
  window.addEventListener("focus", onVisible);
  window.addEventListener("pagehide", sendLeave);

  let channel: BroadcastChannel | undefined;
  try {
    channel = new BroadcastChannel(AUTH_CHANNEL);
    channel.onmessage = () => end("remote");
  } catch {
    /* ignore */
  }

  return () => {
    window.clearTimeout(early);
    window.clearInterval(timer);
    document.removeEventListener("visibilitychange", onVisible);
    window.removeEventListener("pageshow", onPageShow);
    window.removeEventListener("focus", onVisible);
    window.removeEventListener("pagehide", sendLeave);
    channel?.close();
  };
}
