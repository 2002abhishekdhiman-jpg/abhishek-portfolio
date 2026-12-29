import { NextResponse, type NextRequest } from "next/server";

/**
 * First-line route protection for the admin area.
 * This only checks that the session cookie exists. The backend verifies the
 * token on every API call, and the client AuthGuard validates the session.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname === "/admin/login" || pathname.startsWith("/admin/login/")) {
    return NextResponse.next();
  }

  if (pathname === "/admin") {
    const url = request.nextUrl.clone();
    url.pathname = "/admin/dashboard";
    return NextResponse.redirect(url);
  }

  const hasSessionCookie = Boolean(request.cookies.get("access_token")?.value);

  if (!hasSessionCookie) {
    const url = request.nextUrl.clone();
    url.pathname = "/admin/login";
    url.search = "";
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin", "/admin/:path*"],
};
