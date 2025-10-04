"use client"

import { useEffect, useState } from "react"
import { useAuth } from "@/lib/auth-context-supabase"
import { ProtectedRoute } from "@/components/protected-route"
import { AppLayout } from "@/components/app-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts"
import { TrendingUp, TrendingDown, DollarSign, FileText, Clock, CheckCircle } from "lucide-react"
import type { Expense, ExpenseCategory, Department, User as UserType } from "@/lib/types"

export default function AnalyticsPage() {
  const { user, company } = useAuth()
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [categories, setCategories] = useState<ExpenseCategory[]>([])
  const [departments, setDepartments] = useState<Department[]>([])
  const [users, setUsers] = useState<UserType[]>([])
  const [timeRange, setTimeRange] = useState("30")

  useEffect(() => {
    loadData()
  }, [company, timeRange])

  const loadData = () => {
    // Check if we're on the client side
    if (typeof window === 'undefined') return

    // Load expenses
    const expensesData = localStorage.getItem("expenses")
    const allExpenses: Expense[] = expensesData ? JSON.parse(expensesData) : []

    // Filter by company and time range
    const cutoffDate = new Date()
    cutoffDate.setDate(cutoffDate.getDate() - Number.parseInt(timeRange))

    const filteredExpenses = allExpenses.filter((e) => {
      if (e.companyId !== company?.id) return false
      const expenseDate = new Date(e.createdAt)
      return expenseDate >= cutoffDate
    })

    setExpenses(filteredExpenses)

    // Load categories
    const categoriesData = localStorage.getItem("categories")
    const allCategories: ExpenseCategory[] = categoriesData ? JSON.parse(categoriesData) : []
    setCategories(allCategories.filter((c) => c.companyId === company?.id))

    // Load departments
    const departmentsData = localStorage.getItem("departments")
    const allDepartments: Department[] = departmentsData ? JSON.parse(departmentsData) : []
    setDepartments(allDepartments.filter((d) => d.companyId === company?.id))

    // Load users
    const usersData = localStorage.getItem("users")
    const allUsers: UserType[] = usersData ? JSON.parse(usersData) : []
    setUsers(allUsers.filter((u) => u.companyId === company?.id))
  }

  // Calculate statistics
  const stats = {
    total: expenses.reduce((sum, e) => sum + e.amount, 0),
    count: expenses.length,
    pending: expenses.filter((e) => e.status === "pending").length,
    approved: expenses.filter((e) => e.status === "approved" || e.status === "paid").length,
    rejected: expenses.filter((e) => e.status === "rejected").length,
    avgAmount: expenses.length > 0 ? expenses.reduce((sum, e) => sum + e.amount, 0) / expenses.length : 0,
  }

  // Calculate previous period for comparison
  const [previousTotal, setPreviousTotal] = useState(0)
  const [changePercent, setChangePercent] = useState(0)

  useEffect(() => {
    if (typeof window === 'undefined') return

    const previousCutoffDate = new Date()
    previousCutoffDate.setDate(previousCutoffDate.getDate() - Number.parseInt(timeRange) * 2)
    const currentCutoffDate = new Date()
    currentCutoffDate.setDate(currentCutoffDate.getDate() - Number.parseInt(timeRange))

    const expensesData = localStorage.getItem("expenses")
    const allExpenses: Expense[] = expensesData ? JSON.parse(expensesData) : []

    const previousExpenses = allExpenses.filter((e) => {
      if (e.companyId !== company?.id) return false
      const expenseDate = new Date(e.createdAt)
      return expenseDate >= previousCutoffDate && expenseDate < currentCutoffDate
    })

    const prevTotal = previousExpenses.reduce((sum, e) => sum + e.amount, 0)
    setPreviousTotal(prevTotal)
    
    const change = prevTotal > 0 ? ((stats.total - prevTotal) / prevTotal) * 100 : 0
    setChangePercent(change)
  }, [timeRange, company?.id, stats.total])

  // Category breakdown
  const categoryData = categories
    .map((cat) => {
      const categoryExpenses = expenses.filter((e) => e.categoryId === cat.id)
      const total = categoryExpenses.reduce((sum, e) => sum + e.amount, 0)
      return {
        name: cat.name,
        value: total,
        count: categoryExpenses.length,
      }
    })
    .filter((d) => d.value > 0)

  // Department breakdown
  const departmentData = departments
    .map((dept) => {
      const deptExpenses = expenses.filter((e) => e.departmentId === dept.id)
      const total = deptExpenses.reduce((sum, e) => sum + e.amount, 0)
      return {
        name: dept.name,
        value: total,
        count: deptExpenses.length,
      }
    })
    .filter((d) => d.value > 0)

  // Monthly trend
  const monthlyData = Array.from({ length: Number.parseInt(timeRange) / 7 }, (_, i) => {
    const weekStart = new Date()
    weekStart.setDate(weekStart.getDate() - (Number.parseInt(timeRange) - i * 7))
    const weekEnd = new Date(weekStart)
    weekEnd.setDate(weekEnd.getDate() + 7)

    const weekExpenses = expenses.filter((e) => {
      const expenseDate = new Date(e.createdAt)
      return expenseDate >= weekStart && expenseDate < weekEnd
    })

    return {
      name: `Week ${i + 1}`,
      amount: weekExpenses.reduce((sum, e) => sum + e.amount, 0),
      count: weekExpenses.length,
    }
  })

  // Top spenders
  const topSpenders = users
    .map((u) => {
      const userExpenses = expenses.filter((e) => e.userId === u.id)
      const total = userExpenses.reduce((sum, e) => sum + e.amount, 0)
      return {
        name: u.name,
        amount: total,
        count: userExpenses.length,
      }
    })
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 5)

  const COLORS = [
    "#3b82f6", // Blue
    "#10b981", // Green
    "#f59e0b", // Yellow
    "#ef4444", // Red
    "#8b5cf6", // Purple
    "#06b6d4", // Cyan
    "#84cc16", // Lime
    "#f97316", // Orange
  ]

  return (
    <ProtectedRoute allowedRoles={["admin", "finance", "director"]}>
      <AppLayout>
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold">Analytics</h1>
              <p className="text-muted-foreground">Expense insights and trends</p>
            </div>
            <Select value={timeRange} onValueChange={setTimeRange}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7">Last 7 days</SelectItem>
                <SelectItem value="30">Last 30 days</SelectItem>
                <SelectItem value="90">Last 90 days</SelectItem>
                <SelectItem value="365">Last year</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Key Metrics */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Expenses</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {company?.currency} {stats.total.toFixed(2)}
                </div>
                <div className="flex items-center text-xs text-muted-foreground mt-1">
                  {changePercent >= 0 ? (
                    <TrendingUp className="h-3 w-3 mr-1 text-destructive" />
                  ) : (
                    <TrendingDown className="h-3 w-3 mr-1 text-accent" />
                  )}
                  <span className={changePercent >= 0 ? "text-destructive" : "text-accent"}>
                    {Math.abs(changePercent).toFixed(1)}%
                  </span>
                  <span className="ml-1">vs previous period</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Count</CardTitle>
                <FileText className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.count}</div>
                <p className="text-xs text-muted-foreground mt-1">
                  Avg: {company?.currency} {stats.avgAmount.toFixed(2)}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Pending</CardTitle>
                <Clock className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.pending}</div>
                <p className="text-xs text-muted-foreground mt-1">Awaiting approval</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Approved</CardTitle>
                <CheckCircle className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.approved}</div>
                <p className="text-xs text-muted-foreground mt-1">{stats.rejected} rejected</p>
              </CardContent>
            </Card>
          </div>

          {/* Charts */}
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Expense Trend</CardTitle>
                <CardDescription>Weekly expense amounts over time</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={monthlyData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis dataKey="name" className="text-xs" tick={{ fill: '#6b7280' }} />
                    <YAxis className="text-xs" tick={{ fill: '#6b7280' }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#ffffff",
                        border: "1px solid #e5e7eb",
                        borderRadius: "8px",
                        boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)",
                        color: "#374151",
                        fontSize: "14px",
                        fontWeight: "500",
                      }}
                      labelStyle={{
                        color: "#111827",
                        fontWeight: "600",
                      }}
                    />
                    <Legend />
                    <Line type="monotone" dataKey="amount" stroke="#3b82f6" strokeWidth={2} name="Amount" />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Expenses by Category</CardTitle>
                <CardDescription>Distribution across categories</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={categoryData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill="#3b82f6"
                      dataKey="value"
                    >
                      {categoryData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#ffffff",
                        border: "1px solid #e5e7eb",
                        borderRadius: "8px",
                        boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)",
                        color: "#374151",
                        fontSize: "14px",
                        fontWeight: "500",
                      }}
                      labelStyle={{
                        color: "#111827",
                        fontWeight: "600",
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Top Spenders</CardTitle>
                <CardDescription>Employees with highest expenses</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={topSpenders}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis dataKey="name" className="text-xs" tick={{ fill: '#6b7280' }} />
                    <YAxis className="text-xs" tick={{ fill: '#6b7280' }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#ffffff",
                        border: "1px solid #e5e7eb",
                        borderRadius: "8px",
                        boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)",
                        color: "#374151",
                        fontSize: "14px",
                        fontWeight: "500",
                      }}
                      labelStyle={{
                        color: "#111827",
                        fontWeight: "600",
                      }}
                    />
                    <Legend />
                    <Bar dataKey="amount" fill="#3b82f6" name="Amount" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Department Spending</CardTitle>
                <CardDescription>Expenses by department</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={departmentData} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis type="number" className="text-xs" tick={{ fill: '#6b7280' }} />
                    <YAxis dataKey="name" type="category" className="text-xs" width={100} tick={{ fill: '#6b7280' }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#ffffff",
                        border: "1px solid #e5e7eb",
                        borderRadius: "8px",
                        boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)",
                        color: "#374151",
                        fontSize: "14px",
                        fontWeight: "500",
                      }}
                      labelStyle={{
                        color: "#111827",
                        fontWeight: "600",
                      }}
                    />
                    <Legend />
                    <Bar dataKey="value" fill="#10b981" name="Amount" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          {/* Detailed Tables */}
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Category Details</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {categoryData.map((cat, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div
                          className="h-3 w-3 rounded-full"
                          style={{ backgroundColor: COLORS[index % COLORS.length] }}
                        />
                        <div>
                          <p className="font-medium">{cat.name}</p>
                          <p className="text-sm text-muted-foreground">{cat.count} expenses</p>
                        </div>
                      </div>
                      <p className="font-semibold">
                        {company?.currency} {cat.value.toFixed(2)}
                      </p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Top Spenders Details</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {topSpenders.map((spender, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <div>
                        <p className="font-medium">{spender.name}</p>
                        <p className="text-sm text-muted-foreground">{spender.count} expenses</p>
                      </div>
                      <p className="font-semibold">
                        {company?.currency} {spender.amount.toFixed(2)}
                      </p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </AppLayout>
    </ProtectedRoute>
  )
}
