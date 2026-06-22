// ─────────────────────────────────────────────
// Login page — wraps the LoginForm and redirects on success.
//
// This is a client component ("use client") because:
//   - It uses useRouter (a React hook)
//   - It renders LoginForm which is also a client component
// ─────────────────────────────────────────────

"use client"

import { useRouter } from "next/navigation"
import { LoginForm } from "@/components/login-form"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

export default function LoginPage() {
  const router = useRouter()

  function handleSuccess() {
    router.push("/dashboard")
  }

  return (
    <div className="flex flex-1 items-center justify-center p-8">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle>Sign in</CardTitle>
          <CardDescription>
            Enter your credentials to access the dashboard.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <LoginForm onSuccess={handleSuccess} />
        </CardContent>
      </Card>
    </div>
  )
}
