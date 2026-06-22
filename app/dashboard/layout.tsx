// ─────────────────────────────────────────────
// Dashboard layout — protects routes via client-side check.
//
// Uses:
//   - useEffect: redirect to /login if not authenticated after rehydration
//   - isReady from AuthContext: prevents flash-redirect before rehydration
//
// Also renders the Navbar at the top of all dashboard pages.
// ─────────────────────────────────────────────

"use client"

import { useEffect, type ReactNode } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/contexts/auth-context"
import { Navbar } from "@/components/navbar"

interface DashboardLayoutProps {
  children: ReactNode
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  const { user, isReady } = useAuth()
  const router = useRouter()

  // Wait for rehydration (isReady), then redirect if no user.
  useEffect(() => {
    if (isReady && !user) {
      router.replace("/login")
    }
  }, [user, isReady, router])

  // Show nothing while checking auth — prevents flash of protected content.
  if (!isReady || !user) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <p className="text-sm text-muted-foreground">Loading...</p>
      </div>
    )
  }

  return (
    <div className="flex flex-1 flex-col">
      <Navbar />
      <main className="flex-1 p-6">{children}</main>
    </div>
  )
}
