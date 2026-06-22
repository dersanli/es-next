// ─────────────────────────────────────────────
// Sales dashboard — demonstrates ES6 array methods
// and React hooks on deeply nested JSON data.
//
// ES6 methods shown:
//   find, forEach, flatMap, filter, map,
//   reduce, sort, some
//
// Hooks shown:
//   useState, useEffect, useMemo, useCallback
// ─────────────────────────────────────────────

"use client"

import { useState, useEffect, useMemo, useCallback } from "react"
import { useAuth } from "@/contexts/auth-context"
import { fetchSalesAction } from "@/app/actions/sales"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import type { UserSales, Region, City, Product } from "@/types"

// ── Helper: format a number as USD ───────────

function usd(n: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(n)
}

// ── Main page component ──────────────────────

export default function SalesPage() {
  const { user } = useAuth()

  // ── useState: tracking UI state ──────────────

  // Raw data from the server action.
  const [data, setData] = useState<UserSales | null>(null)

  // True while data is being fetched.
  const [loading, setLoading] = useState(true)

  // Drill-down: which region/city is selected.
  const [selectedRegion, setSelectedRegion] = useState<string | null>(null)
  const [selectedCity, setSelectedCity] = useState<string | null>(null)

  // Toggle between drill-down view and flattened "all products" view.
  const [viewMode, setViewMode] = useState<"regions" | "allProducts">(
    "regions"
  )

  // Sort order for products table.
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc")

  // Filter: only show products with revenue >= this value.
  const [minRevenue, setMinRevenue] = useState(0)

  // ── useEffect: fetch sales data on mount ─────

  useEffect(() => {
    async function load() {
      if (!user) return
      setLoading(true)
      const result = await fetchSalesAction(user.id)
      setData(result)
      setLoading(false)
    }
    load()
  }, [user])

  // ── useMemo: grand totals via reduce ─────────

  const grandTotals = useMemo(() => {
    if (!data) return { revenue: 0, units: 0 }

    // reduce: walk every region → city → product and accumulate totals.
    // The 0 is the initial accumulator value.
    return data.regions.reduce(
      (acc, region) => {
        region.cities.forEach((city) => {
          city.products.forEach((product) => {
            acc.revenue += product.revenue
            acc.units += product.units
          })
        })
        return acc
      },
      { revenue: 0, units: 0 }
    )
  }, [data])

  // ── useMemo: check for any "hot" product via some ──

  const hasHotProduct = useMemo(() => {
    if (!data) return false

    // some: returns true if ANY product matches the condition.
    // Short-circuits — stops iterating at the first match.
    return data.regions.some((region) =>
      region.cities.some((city) =>
        city.products.some((product) => product.revenue >= 50000)
      )
    )
  }, [data])

  // ── useMemo: flattened products via flatMap ──

  const allProducts = useMemo(() => {
    if (!data) return []

    // flatMap: like map() but flattens the result one level.
    // Each region.cities.products is mapped to an array of products
    // with city/region info attached, then flatMap joins them all
    // into a single array.
    return data.regions.flatMap((region) =>
      region.cities.flatMap((city) =>
        city.products.map((product) => ({
          ...product,
          city: city.name,
          region: region.name,
        }))
      )
    )
  }, [data])

  // ── useMemo: apply minRevenue filter + sort ──

  const filteredProducts = useMemo(() => {
    // filter: keep only products with revenue >= minRevenue.
    const filtered = allProducts.filter((p) => p.revenue >= minRevenue)

    // sort: compare function returns negative, zero, or positive.
    // a.revenue - b.revenue  → ascending (smallest first)
    // b.revenue - a.revenue  → descending (largest first)
    return [...filtered].sort((a, b) =>
      sortOrder === "asc"
        ? a.revenue - b.revenue
        : b.revenue - a.revenue
    )
  }, [allProducts, minRevenue, sortOrder])

  // ── useCallback: stable handler refs ────────

  const handleRegionClick = useCallback((name: string) => {
    setSelectedRegion((prev) => (prev === name ? null : name))
    setSelectedCity(null) // Reset city drill when region changes
  }, [])

  const handleCityClick = useCallback((name: string) => {
    setSelectedCity((prev) => (prev === name ? null : name))
  }, [])

  const handleSortToggle = useCallback(() => {
    setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"))
  }, [])

  // ── Loading guard ──────────────────────────

  if (loading || !data) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <p className="text-sm text-muted-foreground">Loading sales data...</p>
      </div>
    )
  }

  // ── Render ─────────────────────────────────

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* ── Summary bar ─────────────────────── */}
      <Card>
        <CardHeader>
          <CardTitle>Sales Dashboard</CardTitle>
          <CardDescription>
            {user?.username}&apos;s sales overview
            {hasHotProduct && (
              <span className="ml-2 rounded bg-green-100 px-2 py-0.5 text-xs text-green-700">
                🔥 Hot seller detected
              </span>
            )}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-6 text-sm">
            <div>
              <span className="text-muted-foreground">Total Revenue: </span>
              <span className="font-semibold">{usd(grandTotals.revenue)}</span>
            </div>
            <div>
              <span className="text-muted-foreground">Total Units: </span>
              <span className="font-semibold">
                {grandTotals.units.toLocaleString()}
              </span>
            </div>
            <div>
              <span className="text-muted-foreground">Regions: </span>
              <span className="font-semibold">{data.regions.length}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* ── Controls ────────────────────────── */}

      <div className="flex flex-wrap items-center gap-3">
        <Button
          variant={viewMode === "regions" ? "default" : "outline"}
          size="sm"
          onClick={() => setViewMode("regions")}
        >
          Regions View
        </Button>
        <Button
          variant={viewMode === "allProducts" ? "default" : "outline"}
          size="sm"
          onClick={() => setViewMode("allProducts")}
        >
          All Products ({allProducts.length})
        </Button>
      </div>

      {/* ── All Products view (flatMap demo) ──── */}

      {viewMode === "allProducts" && (
        <Card>
          <CardHeader>
            <CardTitle>All Products</CardTitle>
            <CardDescription>
              Flattened from nested regions → cities using{" "}
              <code>flatMap</code>.
              {filteredProducts.length !== allProducts.length &&
                ` Showing ${filteredProducts.length} of ${allProducts.length} (filter applied).`}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {/* Sort + filter controls */}
            <div className="flex flex-wrap items-center gap-3">
              <Button variant="outline" size="sm" onClick={handleSortToggle}>
                Sort {sortOrder === "asc" ? "↑" : "↓"}
              </Button>
              <div className="flex items-center gap-2">
                <label className="text-xs text-muted-foreground">
                  Min revenue:
                </label>
                <Input
                  type="number"
                  className="h-7 w-24"
                  value={minRevenue}
                  onChange={(e) => setMinRevenue(Number(e.target.value))}
                />
              </div>
            </div>

            {/* Products table via map */}
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-muted-foreground">
                  <th className="pb-2 font-medium">Product</th>
                  <th className="pb-2 font-medium">Region</th>
                  <th className="pb-2 font-medium">City</th>
                  <th className="pb-2 text-right font-medium">Revenue</th>
                  <th className="pb-2 text-right font-medium">Units</th>
                </tr>
              </thead>
              <tbody>
                {/* map: transform each product object into a table row */}
                {filteredProducts.map((product, i) => (
                  <tr key={i} className="border-b last:border-0">
                    <td className="py-2">{product.name}</td>
                    <td className="py-2 text-muted-foreground">
                      {product.region}
                    </td>
                    <td className="py-2 text-muted-foreground">
                      {product.city}
                    </td>
                    <td className="py-2 text-right">{usd(product.revenue)}</td>
                    <td className="py-2 text-right">
                      {product.units.toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}

      {/* ── Regions view (drill-down via map + forEach) ── */}

      {viewMode === "regions" && (
        <div className="grid gap-4 md:grid-cols-2">
          {/* map: render each region as a Card */}
          {data.regions.map((region) => (
            <RegionCard
              key={region.name}
              region={region}
              isSelected={selectedRegion === region.name}
              selectedCity={selectedCity}
              onRegionClick={handleRegionClick}
              onCityClick={handleCityClick}
            />
          ))}
        </div>
      )}
    </div>
  )
}

// ── RegionCard sub-component ─────────────────

interface RegionCardProps {
  region: Region
  isSelected: boolean
  selectedCity: string | null
  onRegionClick: (name: string) => void
  onCityClick: (name: string) => void
}

function RegionCard({
  region,
  isSelected,
  selectedCity,
  onRegionClick,
  onCityClick,
}: RegionCardProps) {
  // ── useMemo: region totals via forEach ──────
  // Demonstrates forEach for side-effect accumulation.

  const regionTotals = useMemo(() => {
    const revenue = { total: 0 }
    const units = { total: 0 }

    // forEach: iterate cities, then products, accumulating into the
    // totals object. Unlike reduce, forEach doesn't return a value —
    // it's used for side effects.
    region.cities.forEach((city) => {
      city.products.forEach((product) => {
        revenue.total += product.revenue
        units.total += product.units
      })
    })

    return { revenue: revenue.total, units: units.total }
  }, [region])

  return (
    <Card>
      <CardHeader
        className="cursor-pointer select-none hover:bg-muted/50"
        onClick={() => onRegionClick(region.name)}
      >
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">{region.name}</CardTitle>
          <span className="text-sm text-muted-foreground">
            {usd(regionTotals.revenue)}
          </span>
        </div>
        <CardDescription>
          {region.cities.length} cities &middot;{" "}
          {regionTotals.units.toLocaleString()} units
        </CardDescription>
      </CardHeader>

      {/* Expandable cities section */}
      {isSelected && (
        <CardContent className="space-y-2 border-t pt-4">
          {/* map: render each city */}
          {region.cities.map((city) => (
            <div key={city.name}>
              <button
                className="flex w-full items-center justify-between rounded px-2 py-1 text-sm hover:bg-muted/50"
                onClick={() => onCityClick(city.name)}
              >
                <span className="font-medium">{city.name}</span>
                {/* reduce: compute city total inline */}
                <span className="text-muted-foreground">
                  {usd(
                    city.products.reduce(
                      (sum, p) => sum + p.revenue,
                      0
                    )
                  )}
                </span>
              </button>

              {/* Expandable products table */}
              {selectedCity === city.name && (
                <div className="ml-4 mt-2 space-y-1 text-sm">
                  {/* some: check if any product is a "hot seller" */}
                  {city.products.some((p) => p.revenue >= 25000) && (
                    <p className="mb-1 text-xs text-amber-600">
                      ⚡ Hot city — contains products over $25k
                    </p>
                  )}

                  {/* map: render each product row */}
                  {city.products
                    .sort((a, b) => b.revenue - a.revenue)
                    .map((product, i) => (
                      <div
                        key={i}
                        className="flex items-center justify-between rounded bg-muted/30 px-2 py-1"
                      >
                        <span>{product.name}</span>
                        <span className="text-muted-foreground">
                          {usd(product.revenue)} &middot;{" "}
                          {product.units} units
                        </span>
                      </div>
                    ))}
                </div>
              )}
            </div>
          ))}
        </CardContent>
      )}
    </Card>
  )
}
