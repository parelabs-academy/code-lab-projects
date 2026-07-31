import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export default auth((req) => {
  const { nextUrl, auth: session } = req;
  const pathname = nextUrl.pathname;

  const isLoggedIn = !!session?.user;
  const userRole = (session?.user as { role?: string })?.role;

  // ── Protect /admin/* ────────────────────────────────────────────────────────
  if (pathname.startsWith("/admin")) {
    if (!isLoggedIn) {
      return NextResponse.redirect(new URL("/login", nextUrl));
    }
    if (userRole !== "ADMIN") {
      return NextResponse.redirect(new URL("/dashboard", nextUrl));
    }
  }

  // ── Protect /mentor/* ───────────────────────────────────────────────────────
  if (pathname.startsWith("/mentor")) {
    if (!isLoggedIn) {
      return NextResponse.redirect(new URL("/login", nextUrl));
    }
    if (userRole !== "MENTOR" && userRole !== "ADMIN") {
      return NextResponse.redirect(new URL("/dashboard", nextUrl));
    }
  }

  // ── Protect /dashboard/*, /learn/*, /checkout/* ───────────────────────────────
  const requiresAuth =
    pathname.startsWith("/dashboard") ||
    pathname.startsWith("/learn") ||
    pathname.startsWith("/checkout");

  if (requiresAuth && !isLoggedIn) {
    const loginUrl = new URL("/login", nextUrl);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // ── Redirect authenticated users away from auth pages ──────────────────────
  if (
    isLoggedIn &&
    (pathname === "/login" || pathname === "/register")
  ) {
    if (userRole === "ADMIN") {
      return NextResponse.redirect(new URL("/admin", nextUrl));
    }
    if (userRole === "MENTOR") {
      return NextResponse.redirect(new URL("/mentor", nextUrl));
    }
    return NextResponse.redirect(new URL("/student/dashboard", nextUrl));
  }

  return NextResponse.next();
});

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (static files)
     * - _next/image (image optimization)
     * - favicon.ico
     * - Public API routes that Midtrans webhook hits (no auth)
     */
    "/((?!_next/static|_next/image|favicon.ico|api/payment/webhook).*)",
  ],
};
