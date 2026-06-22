// ─────────────────────────────────────────────
// Server-only auth helpers
// These run ONLY on the server (Server Actions).
// ─────────────────────────────────────────────

import users from "./users.json"
import type { User, LoginResult } from "@/types"

interface RawUser {
  id: string
  username: string
  password: string
  role: string
}

// Read all users from the JSON file.
export function readUsers(): RawUser[] {
  return users as RawUser[]
}

// Validate credentials against users.json.
// Returns a LoginResult — on success the password field is stripped.
export function validateUser(
  username: string,
  password: string
): LoginResult {
  const found = readUsers().find(
    (u) => u.username === username && u.password === password
  )

  if (!found) {
    return { success: false, error: "Invalid username or password" }
  }

  // Strip password before returning to the client
  const { password: _, ...safeUser } = found

  return { success: true, user: safeUser as User }
}
