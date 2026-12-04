import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import { SESSION_COOKIE } from "./lib/session-constants";

const PROTECTED_PREFIXES = ["/campaigns", "/onboarding", "/overview", "/review", "/plans", "/creator"];

// A quick cookie check so signed-out visitors go to /login. The real check is the API verifying the token.
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isProtected = PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
  if (isProtected && !request.cookies.has(SESSION_COOKIE)) {
    return NextResponse.redirect(new URL("/login", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/campaigns/:path*", "/onboarding/:path*", "/overview/:path*", "/review/:path*", "/plans/:path*", "/creator/:path*"],
};
