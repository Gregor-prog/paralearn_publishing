import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * Route protection (Next 16 "proxy", formerly middleware).
 *
 * This is a cookie-presence check only, so signed-out visitors never see a flash of the portal.
 * It is not authorisation: the API checks the session and every permission on each call, and the
 * portal/staff layouts confirm the user (and staff role) with GET /auth/me.
 *
 * Real API: pp_access (15 min) or pp_refresh (30 days). Mock mode: pp_mock_session, set by mock login.
 */
const MOCK = process.env.NEXT_PUBLIC_API_MOCK === "1";

function hasSession(req: NextRequest): boolean {
  if (MOCK) return Boolean(req.cookies.get("pp_mock_session")?.value);
  return Boolean(req.cookies.get("pp_access")?.value || req.cookies.get("pp_refresh")?.value);
}

export function proxy(req: NextRequest) {
  const { pathname, search } = req.nextUrl;

  if (!hasSession(req)) {
    const url = req.nextUrl.clone();
    url.pathname = "/login";
    url.search = "";
    url.searchParams.set("next", `${pathname}${search}`);
    return NextResponse.redirect(url);
  }

  // In mock mode the cookie carries the demo role, so a demo client is kept out of /staff.
  if (MOCK && pathname.startsWith("/staff") && req.cookies.get("pp_mock_session")?.value !== "staff") {
    const url = req.nextUrl.clone();
    url.pathname = "/portal";
    url.search = "";
    return NextResponse.redirect(url);
  }

  const res = NextResponse.next();
  res.headers.set("X-Robots-Tag", "noindex, nofollow");
  res.headers.set("Cache-Control", "no-store");
  return res;
}

export const config = {
  matcher: ["/portal", "/portal/:path*", "/staff", "/staff/:path*"],
};
