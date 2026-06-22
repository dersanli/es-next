// ─────────────────────────────────────────────
// Admin-only page — demonstrates role-based access control.
//
// Non-admin users see a 403 message instead of the admin content.
// ─────────────────────────────────────────────

"use client"

import { useAuth } from "@/contexts/auth-context"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

export default function AdminPage() {
  const { user } = useAuth()

  if (user?.role !== "admin") {
    return (
      <div className="mx-auto max-w-md">
        <Card>
          <CardHeader>
            <CardTitle className="text-red-600">403 Forbidden</CardTitle>
            <CardDescription>
              You do not have permission to access this page.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              This section is restricted to administrators only.
            </p>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Admin Panel</CardTitle>
          <CardDescription>
            You are viewing this because your role is &ldquo;admin&rdquo;.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            This is a restricted admin area. Only users with the{" "}
            <strong>admin</strong> role can see this content.
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
