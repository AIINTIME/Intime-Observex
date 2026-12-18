import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE } from "@/lib/auth-constants";

/**
 * First gate for the dashboard: no session cookie, no page. This only looks at the cookie, so it is fast and optimistic.
 * The real check (database lookup, expiry, idle and leave rules) runs in the page itself via requireUser().
 */
export function proxy(request: NextRequest) {
  if (!request.cookies.get(SESSION_COOKIE)?.value) {
    const url = request.nextUrl.clone();
    url.pathname = "/";
    url.search = "?login=1";
    const response = NextResponse.redirect(url);
    response.headers.set("Cache-Control", "no-store");
    return response;
  }
  const response = NextResponse.next();
  response.headers.set("Cache-Control", "no-store, max-age=0");
  return response;
}

export const config = { matcher: ["/dashboard", "/dashboard/:path*"] };
