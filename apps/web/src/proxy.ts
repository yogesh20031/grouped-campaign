import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import {
  PHONE_LOGIN_PATH,
  PHONE_PREFIX,
  PHONE_SESSION_COOKIE,
  SESSION_COOKIE,
  SURFACE_HEADER,
} from "./lib/session-constants";

const PROTECTED_PREFIXES = [
  "/campaigns",
  "/onboarding",
  "/overview",
  "/review",
  "/plans",
  "/creator",
];

const isProtectedPath = (pathname: string) =>
  PROTECTED_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));

// A quick cookie check so signed-out visitors go to a login page. The real check is the API verifying the token.
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname.startsWith(`${PHONE_PREFIX}/`)) return routePhoneRequest(request);

  if (isProtectedPath(pathname) && !request.cookies.has(SESSION_COOKIE)) {
    return NextResponse.redirect(new URL("/login", request.url));
  }
  return NextResponse.next();
}

// /phone/<path> serves the normal <path> page, marked so the session helpers use the phone's own cookie.
function routePhoneRequest(request: NextRequest) {
  const target = request.nextUrl.pathname.slice(PHONE_PREFIX.length);
  if (isProtectedPath(target) && !request.cookies.has(PHONE_SESSION_COOKIE)) {
    return NextResponse.redirect(new URL(`${PHONE_PREFIX}${PHONE_LOGIN_PATH}`, request.url));
  }

  const headers = new Headers(request.headers);
  headers.set(SURFACE_HEADER, "phone");
  const url = request.nextUrl.clone();
  url.pathname = target;
  return NextResponse.rewrite(url, { request: { headers } });
}

export const config = {
  matcher: [
    "/campaigns/:path*",
    "/onboarding/:path*",
    "/overview/:path*",
    "/review/:path*",
    "/plans/:path*",
    "/creator/:path*",
    "/phone/:path*",
  ],
};
