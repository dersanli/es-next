// ─────────────────────────────────────────────
// AuthContext — provides user state to the entire app.
//
// Hooks demonstrated:
//   - useState       → auth state (user + isReady)
//   - useEffect      → rehydrate from localStorage on mount (single setState)
//   - useEffect      → sync user back to localStorage on change
//   - useCallback    → memoized login / logout (stable function refs)
//   - useMemo        → memoized context value (prevents re-render storms)
// ─────────────────────────────────────────────

"use client"

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
  type ReactNode,
} from "react"
import type { User, AuthContextType } from "@/types"

// ── Context ──────────────────────────────────

const AuthContext = createContext<AuthContextType | undefined>(undefined)

// ── Provider ─────────────────────────────────

interface AuthProviderProps {
  children: ReactNode
}

interface AuthState {
  user: User | null
  isReady: boolean
}

export function AuthProvider({ children }: AuthProviderProps) {
  // Start with user: null, isReady: false — matches SSR render.
  // This prevents hydration mismatch because the server renders "loading"
  // and the first client render also shows "loading."
  const [{ user, isReady }, setState] = useState<AuthState>({
    user: null,
    isReady: false,
  })

  // ── useEffect: rehydrate from localStorage after hydration ──
  // Single setState call — no cascading renders warning.
  // Runs once on mount after React has hydrated the server HTML.
  useEffect(() => {
    let rehydratedUser: User | null = null
    try {
      const stored = localStorage.getItem("user")
      if (stored) {
        rehydratedUser = JSON.parse(stored) as User
      }
    } catch {
      // Corrupted data — ignore, stay logged out.
    }
    setState({ user: rehydratedUser, isReady: true })
  }, [])

  // ── useEffect: sync user to localStorage whenever it changes ──
  // This replaces the custom useLocalStorage hook for writes.
  useEffect(() => {
    if (isReady) {
      try {
        if (user) {
          localStorage.setItem("user", JSON.stringify(user))
        } else {
          localStorage.removeItem("user")
        }
      } catch {
        // Storage full or unavailable.
      }
    }
  }, [user, isReady])

  // ── useCallback: memoized login ──
  const login = useCallback((loggedInUser: User) => {
    setState({ user: loggedInUser, isReady: true })
  }, [])

  // ── useCallback: memoized logout ──
  const logout = useCallback(() => {
    setState({ user: null, isReady: true })
  }, [])

  // ── useMemo: memoized context value ──
  const contextValue = useMemo<AuthContextType>(
    () => ({ user, isReady, login, logout }),
    [user, isReady, login, logout]
  )

  return (
    // React 19: context object can be rendered directly as a provider
    <AuthContext value={contextValue}>
      {children}
    </AuthContext>
  )
}

// ── Consumer hook ────────────────────────────

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
