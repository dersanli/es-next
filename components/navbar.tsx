// ─────────────────────────────────────────────
// Navbar — shows logged-in user info + logout button.
//
// Uses AuthContext to read user state and trigger logout.
// ─────────────────────────────────────────────

"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useAuth } from "@/contexts/auth-context"
import { logoutAction } from "@/app/actions/auth"
import { Button } from "@/components/ui/button"

export function Navbar() {
  const { user, logout } = useAuth()
  const router = useRouter()
  const pathname = usePathname()

  async function handleLogout() {
    logout()
    await logoutAction()
    router.push("/login")
  }

  const links = [
    { href: "/dashboard", label: "Dashboard" },
    { href: "/dashboard/sales", label: "Sales" },
    { href: "/dashboard/admin", label: "Admin" },
  ]

  return (
    <nav className="flex items-center justify-between border-b px-6 py-3">
      <div className="flex items-center gap-6">
        <div className="flex items-center gap-3">
          <span className="text-sm font-semibold">{user?.username}</span>
          <span className="rounded bg-gray-100 px-2 py-0.5 text-xs text-gray-600">
            {user?.role}
          </span>
        </div>
        <div className="flex gap-4 text-sm">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={
                pathname === link.href
                  ? "font-medium text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }
            >
              {link.label}
            </Link>
          ))}
        </div>
      </div>

      <Button variant="outline" size="sm" onClick={handleLogout}>
        Logout
      </Button>
    </nav>
  )
}
