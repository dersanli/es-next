// ─────────────────────────────────────────────
// User dashboard — the main authenticated page.
//
// Uses:
//   - useMemo: derive a role-based greeting without recomputing on every render
//   - AuthContext: access current user
// ─────────────────────────────────────────────

"use client"

import { useMemo } from "react"
import Link from "next/link"
import { useAuth } from "@/contexts/auth-context"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

export default function DashboardPage() {
  const { user } = useAuth()

  const greeting = useMemo(() => {
    const roleLabel = user?.role === "admin" ? "Administrator" : "User"
    return `Welcome, ${user?.username}. You are logged in as ${roleLabel}.`
  }, [user?.username, user?.role])

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Dashboard</CardTitle>
          <CardDescription>{greeting}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Use the navbar links or the buttons below to navigate.
          </p>
          <div className="flex gap-3">
            <Link href="/dashboard/sales">
              <Button variant="default">View Sales</Button>
            </Link>
            <Link href="/dashboard/admin">
              <Button variant="outline">Admin Panel</Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
