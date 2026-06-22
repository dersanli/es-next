// ─────────────────────────────────────────────
// Custom generic hook: persists state to localStorage.
//
// Usage:
//   const [user, setUser] = useLocalStorage<User | null>("user", null)
//
// What it demonstrates:
//   - Generic TypeScript (<T>) for reusability
//   - Lazy initializer in useState to read localStorage synchronously
//   - useEffect to sync back to localStorage on every change
//   - SSR safety: checks typeof window before accessing localStorage
// ─────────────────────────────────────────────

"use client"

import { useState, useEffect } from "react"

export function useLocalStorage<T>(
  key: string,
  defaultValue: T
): [T, (value: T) => void] {
  // Lazy initializer — runs only once on mount.
  // On the server (SSR) typeof window is "undefined", so we use defaultValue.
  // On the client we read the existing value from localStorage.
  const [value, setValue] = useState<T>(() => {
    if (typeof window !== "undefined") {
      try {
        const stored = localStorage.getItem(key)
        if (stored !== null) {
          return JSON.parse(stored) as T
        }
      } catch {
        // JSON.parse can throw if data is corrupted.
        // Fall through to defaultValue.
      }
    }
    return defaultValue
  })

  // Whenever the value changes, write it back to localStorage.
  useEffect(() => {
    try {
      if (value === null || value === undefined) {
        localStorage.removeItem(key)
      } else {
        localStorage.setItem(key, JSON.stringify(value))
      }
    } catch {
      // localStorage might be full or unavailable.
    }
  }, [key, value])

  return [value, setValue]
}
