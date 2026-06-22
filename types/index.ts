// ─────────────────────────────────────────────
// Shared TypeScript types for the auth system
// ─────────────────────────────────────────────

// The shape of a user after successful login.
// Password is stripped before being sent to the client.
export interface User {
  id: string
  username: string
  role: "admin" | "user"
}

// The shape returned by the server action.
export interface LoginResult {
  success: boolean
  user?: User
  error?: string
}

// The shape our AuthContext provides to consumers.
export interface AuthContextType {
  user: User | null
  isReady: boolean
  login: (user: User) => void
  logout: () => void
}

// Props for Provider component
export interface ProvidersProps {
  children: React.ReactNode
}

// ── Sales data types ─────────────────────────

export interface Product {
  name: string
  revenue: number
  units: number
}

export interface City {
  name: string
  products: Product[]
}

export interface Region {
  name: string
  cities: City[]
}

export interface UserSales {
  userId: string
  regions: Region[]
}
