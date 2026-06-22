// ─────────────────────────────────────────────
// Server Action for fetching sales data.
// ─────────────────────────────────────────────

"use server"

import { getUserSales } from "@/lib/sales"
import type { UserSales } from "@/types"

export async function fetchSalesAction(
  userId: string
): Promise<UserSales | null> {
  return getUserSales(userId) ?? null
}
