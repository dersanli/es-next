// Public landing page — no auth required.
// This is a Server Component (no "use client" directive).

import Link from "next/link"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

export default function HomePage() {
  return (
    <div className="flex flex-1 items-center justify-center p-8">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Welcome</CardTitle>
          <CardDescription>
            Next.js Auth Example — React hooks, Server Actions, Middleware
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <p className="text-sm text-muted-foreground">
            This minimal demo shows how to protect routes, manage auth state
            with hooks, and persist sessions across page loads.
          </p>
          <p className="text-sm text-muted-foreground">
            Test credentials: <strong>admin</strong> / <strong>admin</strong>{" "}
            (or <strong>user</strong> / <strong>user</strong>)
          </p>
          <div className="flex gap-3">
            <Link href="/login">
              <Button className="w-full">Login</Button>
            </Link>
            <Link href="/dashboard">
              <Button variant="outline" className="w-full">Dashboard</Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
