// ─────────────────────────────────────────────
// Middleware — runs at the Edge on every matching request.
//
// What it does:
//   - Catches all /dashboard/* requests before they reach the page
//   - Checks for the "session" httpOnly cookie
//   - If missing → redirect to /login (prevents flash of protected content)
//   - If present → allow the request through
//
// Why this matters:
//   - Client-side checks (useEffect) have a flash: the page renders briefly
//     before JS redirects. Middleware runs before any HTML is sent.
//   - httpOnly cookies cannot be read by JavaScript, making them more secure
//     for session tokens.
// ─────────────────────────────────────────────

import { NextResponse, type NextRequest } from "next/server"

// List of paths that don't require authentication.
const publicPaths = ["/login"]

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Allow public paths, static assets, and API routes through.
  if (
    publicPaths.includes(pathname) ||
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api") ||
    pathname === "/favicon.ico"
  ) {
    return NextResponse.next()
  }

  // Check for the session cookie set by the login server action.
  const sessionCookie = request.cookies.get("session")

  if (!sessionCookie?.value) {
    // Redirect to /login. The `request.nextUrl` preserves the host.
    const loginUrl = new URL("/login", request.url)
    loginUrl.searchParams.set("redirect", pathname)
    return NextResponse.redirect(loginUrl)
  }

  // Allow the request to proceed.
  return NextResponse.next()
}

// Only run middleware on these paths.
export const config = {
  matcher: ["/dashboard/:path*"],
}
