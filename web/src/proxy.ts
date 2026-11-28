import { NextResponse, type NextRequest } from "next/server";

/**
 * 1. /admin: HTTP Basic auth (ADMIN_USER / ADMIN_PASSWORD env vars).
 * 2. Languages: English at the root (/visa), Urdu under /ur (/ur/visa).
 *    Root URLs are rewritten internally to /en/... ; /en/... is redirected to the root
 *    so each page has one public URL.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith("/admin")) {
    const user = process.env.ADMIN_USER;
    const pass = process.env.ADMIN_PASSWORD;
    if (!user || !pass) return new NextResponse("Admin is disabled: set ADMIN_USER and ADMIN_PASSWORD.", { status: 503 });
    const header = request.headers.get("authorization") ?? "";
    const [scheme, encoded] = header.split(" ");
    if (scheme === "Basic" && encoded) {
      const [u, ...rest] = atob(encoded).split(":");
      if (u === user && rest.join(":") === pass) return NextResponse.next();
    }
    return new NextResponse("Authentication required", {
      status: 401,
      headers: { "WWW-Authenticate": 'Basic realm="Infinite Journey admin"' },
    });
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
