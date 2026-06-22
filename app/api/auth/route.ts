// ─────────────────────────────────────────────
// Traditional REST API route — equivalent of
// app/actions/auth.ts's loginAction.
//
// Use this when:
//   - You need to support non-browser clients
//     (mobile apps, curl, Postman, third-party services)
//   - You want explicit HTTP status codes (200, 401, etc.)
//   - You prefer the traditional request/response model
//
// Use Server Actions (app/actions/auth.ts) when:
//   - The caller is always a browser client component
//   - You want to call the function directly (no fetch)
//   - You prefer simpler client-side code
// ─────────────────────────────────────────────

import { NextResponse, type NextRequest } from "next/server"
import { validateUser } from "@/lib/auth"

// ── POST /api/auth ──────────────────────────
// Body: { username: string, password: string }
// Success: 200 + { success: true, user: User }
// Failure: 401 + { success: false, error: string }
export async function POST(request: NextRequest) {
  // Parse the JSON body from the request.
  // NextRequest.json() is the equivalent of Express's req.body.
  let body: { username?: string; password?: string }
  try {
    body = await request.json()
  } catch {
    return NextResponse.json(
      { success: false, error: "Invalid JSON body" },
      { status: 400 }
    )
  }

  const { username, password } = body

  if (!username || !password) {
    return NextResponse.json(
      { success: false, error: "Username and password are required" },
      { status: 400 }
    )
  }

  // Reuse the same validation logic as the server action.
  const result = validateUser(username, password)

  if (result.success && result.user) {
    // On success: return the user and set an httpOnly session cookie.
    // Unlike Server Actions (where cookies() from next/headers is used),
    // route handlers set cookies on the NextResponse object directly.
    const response = NextResponse.json(result)

    response.cookies.set("session", JSON.stringify(result.user), {
      httpOnly: true,   // Cannot be read by JavaScript (XSS protection)
      secure: process.env.NODE_ENV === "production", // HTTPS only in prod
      sameSite: "lax",  // CSRF protection
      path: "/",        // Available on all routes
      maxAge: 60 * 60 * 24, // 24 hours
    })

    return response
  }

  // 401 Unauthorized — invalid credentials.
  return NextResponse.json(result, { status: 401 })
}
