import { NextResponse, type NextRequest } from "next/server";
import { ADMIN_COOKIE, verifySession } from "@/lib/admin-auth";

/**
 * 0. Mixed-case paths redirect to lowercase (one URL per page).
 * 1. /admin: signed session cookie set by /admin/login (see lib/admin-auth.ts).
 *    Signed-out visitors are sent to /admin/login?next=<page>.
 * 2. Languages: English at the root (/visa), Urdu under /ur (/ur/visa).
 *    Root URLs are rewritten internally to /en/... ; /en/... is redirected to the root
 *    so each page has one public URL.
 */
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Every public URL is lowercase: /Visa and /UMRAH-Packages redirect to /visa and /umrah-packages.
  if (pathname !== pathname.toLowerCase()) {
    const url = request.nextUrl.clone();
    url.pathname = pathname.toLowerCase();
    return NextResponse.redirect(url, 308);
  }

  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    if (pathname === "/admin/login") {
      // Already signed in: skip the form.
      if (await verifySession(request.cookies.get(ADMIN_COOKIE)?.value)) return NextResponse.redirect(new URL("/admin", request.url));
      return NextResponse.next();
    }
    if (await verifySession(request.cookies.get(ADMIN_COOKIE)?.value)) return NextResponse.next();
    const login = new URL("/admin/login", request.url);
    login.searchParams.set("next", pathname + request.nextUrl.search);
    return NextResponse.redirect(login);
  }

  if (pathname === "/en" || pathname.startsWith("/en/")) {
    const url = request.nextUrl.clone();
    url.pathname = pathname.slice(3) || "/";
    return NextResponse.redirect(url, 308);
  }

  if (pathname === "/ur" || pathname.startsWith("/ur/")) return NextResponse.next();

  const url = request.nextUrl.clone();
  url.pathname = `/en${pathname === "/" ? "" : pathname}`;
  return NextResponse.rewrite(url);
}

export const config = {
  matcher: [
    // Everything except Next internals, API routes, metadata files and files with an extension.
    "/((?!_next/|api/|favicon.ico|sitemap.xml|robots.txt|manifest.webmanifest|images/|.*\\.[a-zA-Z0-9]+$).*)",
  ],
};
