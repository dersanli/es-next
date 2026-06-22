// ─────────────────────────────────────────────
// REST API route for sales data.
//
// Use: GET /api/sales?userId=1
// Returns: UserSales object or 404
//
// Compare this with app/actions/sales.ts to see
// the difference between Server Actions and traditional
// API routes.
// ─────────────────────────────────────────────

import { NextResponse, type NextRequest } from "next/server"
import { getUserSales } from "@/lib/sales"

export async function GET(request: NextRequest) {
  const userId = request.nextUrl.searchParams.get("userId")

  if (!userId) {
    return NextResponse.json(
      { error: "userId query parameter is required" },
      { status: 400 }
    )
  }

  const data = getUserSales(userId)

  if (!data) {
    return NextResponse.json(
      { error: "No sales data found for this user" },
      { status: 404 }
    )
  }

  return NextResponse.json(data)
}
