// ─────────────────────────────────────────────
// Login form — demonstrates useState and useRef.
//
// Hooks used:
//   - useState: username, password, error, loading
//   - useRef:   programmatically focus the username input on mount
//
// Flow:
//   1. User types username + password (tracked via useState)
//   2. On submit: calls loginAction server action
//   3. On success: stores user via AuthContext, calls onSuccess callback
//   4. On failure: shows error message
// ─────────────────────────────────────────────

"use client"

import { useState, useRef, useEffect } from "react"
import { useAuth } from "@/contexts/auth-context"
import { loginAction } from "@/app/actions/auth"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

interface LoginFormProps {
  /** Called after successful login (e.g. to redirect). */
  onSuccess?: () => void
}

export function LoginForm({ onSuccess }: LoginFormProps) {
  // ── useState: form fields ──
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  // ── useRef: auto-focus the input on mount ──
  // useRef persists across renders without causing re-renders.
  // We use it to hold a reference to the DOM element.
  const usernameRef = useRef<HTMLInputElement>(null)

  // Focus the username input as soon as the component mounts.
  // This is a common UX pattern (e.g. login pages, search bars).
  useEffect(() => {
    usernameRef.current?.focus()
  }, [])

  const { login } = useAuth()

  async function handleSubmit(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault()
    setError("")
    setLoading(true)

    try {
      // Create FormData for the server action
      const formData = new FormData(e.currentTarget)
      const result = await loginAction(null, formData)

      if (result.success && result.user) {
        login(result.user)
        onSuccess?.()
      } else {
        setError(result.error ?? "Something went wrong")
      }
    } catch {
      setError("Network error. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <label htmlFor="username" className="text-sm font-medium">
          Username
        </label>
        <Input
          ref={usernameRef}
          id="username"
          name="username"
          type="text"
          placeholder="Enter username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          required
          autoComplete="username"
        />
      </div>

      <div className="space-y-2">
        <label htmlFor="password" className="text-sm font-medium">
          Password
        </label>
        <Input
          id="password"
          name="password"
          type="password"
          placeholder="Enter password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          autoComplete="current-password"
        />
      </div>

      {error && (
        <p className="text-sm text-red-500" role="alert">
          {error}
        </p>
      )}

      <Button type="submit" disabled={loading} className="w-full">
        {loading ? "Logging in..." : "Login"}
      </Button>
    </form>
  )
}
