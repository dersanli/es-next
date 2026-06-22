// ─────────────────────────────────────────────
// Providers — wraps AuthProvider around the app.
// We keep this as a separate "use client" file so that
// app/layout.tsx can remain a Server Component.
// ─────────────────────────────────────────────

"use client"

import { AuthProvider } from "@/contexts/auth-context"
import type { ProvidersProps } from "@/types"

export function Providers({ children }: ProvidersProps) {
  return <AuthProvider>{children}</AuthProvider>
}
