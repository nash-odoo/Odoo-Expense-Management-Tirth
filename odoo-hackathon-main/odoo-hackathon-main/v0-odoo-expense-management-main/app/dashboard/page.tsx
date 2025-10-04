"use client"

import { useEffect, useState } from "react"
import { useAuth } from "@/lib/auth-context-supabase"
import { ProtectedRoute } from "@/components/protected-route"
import { AppLayout } from "@/components/app-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { FileText, Clock, CheckCircle, DollarSign, Plus, TrendingUp, AlertCircle } from "lucide-react"
import Link from "next/link"
import type { Expense } from "@/lib/types-enhanced"

export default function DashboardPage() {
  const { user, company } = useAuth()
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    approved: 0,
    rejected: 0,
    totalAmount: 0,
  })

  useEffect(() => {
    const expensesData = localStorage.getItem("expenses")
    const allExpenses: Expense[] = expensesData ? JSON.parse(expensesData) : []
    const userExpenses = allExpenses.filter((e) => e.userId === user?.id)
    setExpenses(userExpenses)

    const pending = userExpenses.filter((e) => e.status === "pending").length
    const approved = userExpenses.filter((e) => e.status === "approved" || e.status === "paid").length
    const rejected = userExpenses.filter((e) => e.status === "rejected").length
    const totalAmount = userExpenses.reduce((sum, e) => sum + e.amount, 0)

    setStats({
      total: userExpenses.length,
      pending,
      approved,
      rejected,
      totalAmount,
    })
  }, [user])

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "approved":
      case "paid":
        return <Badge className="bg-success text-success-foreground">Approved</Badge>
      case "pending":
        return <Badge className="bg-warning text-warning-foreground">Pending</Badge>
      case "rejected":
        return <Badge variant="destructive">Rejected</Badge>
      case "draft":
        return <Badge variant="secondary">Draft</Badge>
      default:
        return <Badge variant="outline">{status}</Badge>
    }
  }

  return (
    <ProtectedRoute>
      <AppLayout>
        <div className="space-y-8 animate-in">
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary/10 via-accent/5 to-background p-8 border">
            <div className="relative z-10">
              <h1 className="text-4xl font-bold mb-2">Welcome back, {user?.name}</h1>
              <p className="text-lg text-muted-foreground">Here's an overview of your expenses</p>
            </div>
            <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl" />
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            <Card className="card-hover border-l-4 border-l-primary">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Total Expenses</CardTitle>
                <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                  <FileText className="h-5 w-5 text-primary" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{stats.total}</div>
                <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                  <TrendingUp className="h-3 w-3" />
                  All time submissions
                </p>
              </CardContent>
            </Card>

            <Card className="card-hover border-l-4 border-l-warning">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Pending</CardTitle>
                <div className="h-10 w-10 rounded-full bg-warning/10 flex items-center justify-center">
                  <Clock className="h-5 w-5 text-warning" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{stats.pending}</div>
                <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                  <AlertCircle className="h-3 w-3" />
                  Awaiting approval
                </p>
              </CardContent>
            </Card>

            <Card className="card-hover border-l-4 border-l-success">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Approved</CardTitle>
                <div className="h-10 w-10 rounded-full bg-success/10 flex items-center justify-center">
                  <CheckCircle className="h-5 w-5 text-success" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{stats.approved}</div>
                <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                  <CheckCircle className="h-3 w-3" />
                  Ready for payment
                </p>
              </CardContent>
            </Card>

            <Card className="card-hover border-l-4 border-l-accent">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Total Amount</CardTitle>
                <div className="h-10 w-10 rounded-full bg-accent/10 flex items-center justify-center">
                  <DollarSign className="h-5 w-5 text-accent" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">
                  {company?.currency} {stats.totalAmount.toFixed(2)}
                </div>
                <p className="text-xs text-muted-foreground mt-1">{stats.rejected} rejected</p>
              </CardContent>
            </Card>
          </div>

          <Card className="shadow-md">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-2xl">Recent Expenses</CardTitle>
                  <CardDescription className="text-base mt-1">Your latest expense submissions</CardDescription>
                </div>
                <Link href="/expenses/new">
                  <Button size="lg" className="gap-2 shadow-sm">
                    <Plus className="h-5 w-5" />
                    New Expense
                  </Button>
                </Link>
              </div>
            </CardHeader>
            <CardContent>
              {expenses.length === 0 ? (
                <div className="text-center py-12">
                  <div className="h-20 w-20 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
                    <FileText className="h-10 w-10 text-muted-foreground" />
                  </div>
                  <h3 className="text-lg font-semibold mb-2">No expenses yet</h3>
                  <p className="text-muted-foreground mb-6">Get started by creating your first expense</p>
                  <Link href="/expenses/new">
                    <Button size="lg" className="gap-2">
                      <Plus className="h-5 w-5" />
                      Create your first expense
                    </Button>
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {expenses.slice(0, 5).map((expense) => (
                    <div
                      key={expense.id}
                      className="flex items-center justify-between p-4 rounded-lg border bg-card hover:bg-accent/5 transition-colors"
                    >
                      <div className="flex items-center gap-4">
                        <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center">
                          <FileText className="h-6 w-6 text-primary" />
                        </div>
                        <div>
                          <p className="font-semibold text-base">{expense.title}</p>
                          <p className="text-sm text-muted-foreground">
                            {new Date(expense.createdAt).toLocaleDateString("en-US", {
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                            })}
                          </p>
                        </div>
                      </div>
                      <div className="text-right flex items-center gap-4">
                        <div>
                          <p className="font-bold text-lg">
                            {expense.currency} {expense.amount.toFixed(2)}
                          </p>
                          {getStatusBadge(expense.status)}
                        </div>
                      </div>
                    </div>
                  ))}
                  {expenses.length > 5 && (
                    <Link href="/expenses">
                      <Button variant="outline" className="w-full mt-4 bg-transparent" size="lg">
                        View All {expenses.length} Expenses
                      </Button>
                    </Link>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </AppLayout>
    </ProtectedRoute>
  )
}
