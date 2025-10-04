"use client"

import type React from "react"

import { useAuth } from "@/lib/auth-context-supabase"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { FileText, LayoutDashboard, Settings, LogOut, User, Menu, CheckSquare, BarChart3, Bell, Shield } from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useState, useEffect } from "react"

interface AppLayoutProps {
  children: React.ReactNode
}

export function AppLayout({ children }: AppLayoutProps) {
  const { user, company, logout } = useAuth()
  const pathname = usePathname()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [pendingCount, setPendingCount] = useState(0)

  useEffect(() => {
    if (user && ["manager", "finance", "director", "admin"].includes(user.role)) {
      const expensesData = localStorage.getItem("expenses")
      const expenses = expensesData ? JSON.parse(expensesData) : []
      const pending = expenses.filter((e: any) => e.status === "pending").length
      setPendingCount(pending)
    }
  }, [user])

  const navigation = [
    { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { name: "Expenses", href: "/expenses", icon: FileText },
    {
      name: "Approvals",
      href: "/approvals",
      icon: CheckSquare,
      roles: ["manager", "finance", "director", "admin"],
      badge: pendingCount,
    },
    { name: "Analytics", href: "/analytics", icon: BarChart3, roles: ["finance", "director", "admin"] },
    { name: "Admin Panel", href: "/admin", icon: Settings, roles: ["admin", "finance", "director"] },
    { name: "Admin Dashboard", href: "/admin-dashboard", icon: Shield, roles: ["admin"] },
  ]

  const isActive = (href: string) => pathname === href || pathname.startsWith(href + "/")

  const filteredNavigation = navigation.filter((item) => {
    if (item.roles) {
      return user && item.roles.includes(user.role)
    }
    return true
  })

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case "admin":
        return "bg-destructive text-destructive-foreground"
      case "director":
        return "bg-primary text-primary-foreground"
      case "finance":
        return "bg-accent text-accent-foreground"
      case "manager":
        return "bg-chart-3 text-white"
      default:
        return "bg-secondary text-secondary-foreground"
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 w-full border-b glass-effect shadow-sm">
        <div className="container flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-6">
            <Link href="/dashboard" className="flex items-center gap-3 group">
              <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center shadow-md group-hover:shadow-lg transition-shadow">
                <FileText className="h-6 w-6 text-primary-foreground" />
              </div>
              <div className="hidden sm:block">
                <span className="font-bold text-lg">{company?.name}</span>
                <p className="text-xs text-muted-foreground">Expense Management</p>
              </div>
            </Link>

            <nav className="hidden md:flex items-center gap-1">
              {filteredNavigation.map((item) => {
                const Icon = item.icon
                return (
                  <Link key={item.name} href={item.href}>
                    <Button variant={isActive(item.href) ? "secondary" : "ghost"} className="gap-2 relative group">
                      <Icon className="h-4 w-4" />
                      {item.name}
                      {item.badge && item.badge > 0 && (
                        <Badge className="ml-1 h-5 w-5 p-0 flex items-center justify-center bg-destructive text-destructive-foreground text-xs">
                          {item.badge}
                        </Badge>
                      )}
                      {isActive(item.href) && (
                        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1/2 h-0.5 bg-primary rounded-full" />
                      )}
                    </Button>
                  </Link>
                )
              })}
            </nav>
          </div>

          <div className="flex items-center gap-2">
            {user && ["manager", "finance", "director", "admin"].includes(user.role) && (
              <Link href="/approvals">
                <Button variant="ghost" size="icon" className="relative">
                  <Bell className="h-5 w-5" />
                  {pendingCount > 0 && (
                    <span className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-destructive text-destructive-foreground text-xs flex items-center justify-center font-semibold">
                      {pendingCount}
                    </span>
                  )}
                </Button>
              </Link>
            )}

            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              <Menu className="h-5 w-5" />
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="gap-2 group">
                  <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                    <User className="h-4 w-4 text-primary" />
                  </div>
                  <span className="hidden sm:inline-block font-medium">{user?.name}</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-64">
                <DropdownMenuLabel>
                  <div className="flex flex-col space-y-2">
                    <p className="text-sm font-semibold">{user?.name}</p>
                    <p className="text-xs text-muted-foreground">{user?.email}</p>
                    <Badge className={`w-fit capitalize ${getRoleBadgeColor(user?.role || "")}`}>{user?.role}</Badge>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={logout} className="text-destructive focus:text-destructive">
                  <LogOut className="h-4 w-4 mr-2" />
                  Log out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden border-t bg-card/95 backdrop-blur-sm animate-in">
            <nav className="container px-4 py-3 space-y-1">
              {filteredNavigation.map((item) => {
                const Icon = item.icon
                return (
                  <Link key={item.name} href={item.href} onClick={() => setMobileMenuOpen(false)}>
                    <Button
                      variant={isActive(item.href) ? "secondary" : "ghost"}
                      className="w-full justify-start gap-3"
                    >
                      <Icon className="h-4 w-4" />
                      {item.name}
                      {item.badge && item.badge > 0 && (
                        <Badge className="ml-auto bg-destructive text-destructive-foreground">{item.badge}</Badge>
                      )}
                    </Button>
                  </Link>
                )
              })}
            </nav>
          </div>
        )}
      </header>

      <main className="container px-4 py-8 max-w-7xl mx-auto">{children}</main>

    </div>
  )
}
