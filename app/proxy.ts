import { NextResponse, type NextRequest } from "next/server";

/**
 * Admin route helper. It sends /admin to the dashboard.
 * Session checks happen in the client AuthGuard and on the backend for every
 * API call. The middleware does not check cookies because the API can be on a
 * different domain, so the session cookie may not exist on this domain.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname === "/admin") {
    const url = request.nextUrl.clone();
    url.pathname = "/admin/dashboard";
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin", "/admin/:path*"],
};
