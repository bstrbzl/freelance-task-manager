import { NextRequest, NextResponse } from "next/server";

const AUTH_COOKIE = "freelance_token";
const guestOnlyPaths = new Set(["/login", "/register", "/verify-email"]);
const protectedPrefixes = ["/dashboard", "/clients", "/orders", "/kanban", "/finance", "/tasks"];

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const hasAuth = Boolean(request.cookies.get(AUTH_COOKIE)?.value);
  const isProtected = protectedPrefixes.some((prefix) => pathname.startsWith(prefix));

  if (pathname === "/") {
    const destination = hasAuth ? "/dashboard" : "/login";
    return NextResponse.redirect(new URL(destination, request.url));
  }

  if (!hasAuth && isProtected) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  if (hasAuth && guestOnlyPaths.has(pathname)) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/", "/login", "/register", "/verify-email", "/dashboard/:path*", "/clients/:path*", "/orders/:path*", "/kanban/:path*", "/finance/:path*", "/tasks/:path*"]
};
