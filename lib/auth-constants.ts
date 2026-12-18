/** Shared by the server, the proxy and the browser. Nothing in here may import Node modules. */

const isProduction = process.env.NODE_ENV === "production";

/** The __Host- prefix makes browsers insist on Secure, Path=/ and no Domain, so a sibling host cannot plant a cookie. */
export const SESSION_COOKIE = isProduction ? "__Host-obx_session" : "obx_session";

/** A session never lives past this, however active the tab is. */
export const SESSION_MAX_AGE_MS = 8 * 60 * 60 * 1000;
/** A session with no heartbeat for this long is dead. Covers crashes and closed laptops where no leave signal is sent. */
export const SESSION_IDLE_MS = 3 * 60 * 1000;
/** After a tab reports it is leaving, the next page load has this long to claim the session back (reload, navigation). */
export const SESSION_CLOSE_GRACE_MS = 20 * 1000;
/** How often an open tab pings the server. Browsers slow timers in hidden tabs to about once a minute, so keep IDLE well above this. */
export const HEARTBEAT_INTERVAL_MS = 25 * 1000;

export const MAX_FAILED_LOGINS = 5;
export const LOCKOUT_MS = 15 * 60 * 1000;

export const PASSWORD_MIN = 10;
export const PASSWORD_MAX = 128;

/** sessionStorage key. sessionStorage belongs to one tab and is wiped when that tab closes. */
export const TAB_MARK_KEY = "obx.tab-session";
/** BroadcastChannel used to sign out every open tab at once. */
export const AUTH_CHANNEL = "obx-auth";

export const DASHBOARD_PATH = "/dashboard";
