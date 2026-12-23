import { NextResponse, type NextRequest } from "next/server";

// Next.js 16 calls this file "proxy" (it was "middleware" before). It runs before the page loads.
// It only checks that the token cookie exists. The real check (is the token valid, which role) is on the server.
export function proxy(request: NextRequest) {
  const hasToken = request.cookies.has("token");

  if (!hasToken) {
    const loginUrl = new URL("/login", request.url);
    // Remember where the user wanted to go, so login can send them back there.
    loginUrl.searchParams.set("redirect", request.nextUrl.pathname + request.nextUrl.search);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/payment/:path*"],
};
