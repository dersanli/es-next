// ─────────────────────────────────────────────
// Server Actions — run on the server, called from client components.
//
// loginAction:
//   - Receives FormData from the login form
//   - Validates credentials against users.json
//   - On success: sets an httpOnly "session" cookie (for middleware protection)
//   - Returns LoginResult to the client
//
// logoutAction:
//   - Deletes the "session" cookie
// ─────────────────────────────────────────────

"use server"

import { cookies } from "next/headers"
import { validateUser } from "@/lib/auth"
import type { LoginResult } from "@/types"

export async function loginAction(
  _prevState: LoginResult | null,
  formData: FormData
): Promise<LoginResult> {
  const username = formData.get("username") as string
  const password = formData.get("password") as string

  if (!username || !password) {
    return { success: false, error: "Username and password are required" }
  }

  const result = validateUser(username, password)

  if (result.success && result.user) {
    // Set an httpOnly cookie so middleware can read it.
    // The client won't be able to read this cookie via document.cookie.
    const cookieStore = await cookies()
    cookieStore.set("session", JSON.stringify(result.user), {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      // 24 hours
      maxAge: 60 * 60 * 24,
    })
  }

  return result
}

export async function logoutAction(): Promise<void> {
  const cookieStore = await cookies()
  cookieStore.delete("session")
}
