// ─────────────────────────────────────────────
// Server-only helpers for the sales data.
// ─────────────────────────────────────────────

import sales from "./sales.json"
import type { UserSales } from "@/types"

// Read the full sales dataset.
export function readSales(): UserSales[] {
  return sales as UserSales[]
}

// Get sales data for a specific user by their userId.
// Uses Array.find to locate the matching entry.
export function getUserSales(userId: string): UserSales | undefined {
  return readSales().find((entry) => entry.userId === userId)
}
