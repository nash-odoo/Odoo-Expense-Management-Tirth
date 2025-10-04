"use client"

import { useEffect, useState } from "react"
import { useAuth } from "@/lib/auth-context-supabase"
import { ProtectedRoute } from "@/components/protected-route"
import { AppLayout } from "@/components/app-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { 
  Building2, 
  Users, 
  DollarSign, 
  TrendingUp, 
  Settings, 
  UserPlus,
  BarChart3,
  AlertTriangle,
  CheckCircle,
  Clock,
  Eye,
  Edit,
  Trash2,
  Shield,
  Crown
} from "lucide-react"
import type { User, Expense, Company } from "@/lib/types-enhanced"

export default function AdminDashboardPage() {
  const { user, company } = useAuth()
  const [users, setUsers] = useState<User[]>([])
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalExpenses: 0,
    pendingExpenses: 0,
    approvedExpenses: 0,
    totalAmount: 0
  })

  useEffect(() => {
    loadData()
  }, [company])

  const loadData = () => {
    // Load users
    const usersData = localStorage.getItem("users")
    const allUsers: User[] = usersData ? JSON.parse(usersData) : []
    const companyUsers = allUsers.filter(u => u.companyId === company?.id)
    setUsers(companyUsers)

    // Load expenses
    const expensesData = localStorage.getItem("expenses")
    const allExpenses: Expense[] = expensesData ? JSON.parse(expensesData) : []
    const companyExpenses = allExpenses.filter(e => e.companyId === company?.id)
    setExpenses(companyExpenses)

    // Calculate stats
    const pending = companyExpenses.filter(e => e.status === "pending").length
    const approved = companyExpenses.filter(e => e.status === "approved").length
    const totalAmount = companyExpenses.reduce((sum, e) => sum + e.amount, 0)

    setStats({
      totalUsers: companyUsers.length,
      totalExpenses: companyExpenses.length,
      pendingExpenses: pending,
      approvedExpenses: approved,
      totalAmount
    })
  }

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case "admin":
        return "bg-red-500 text-white"
      case "director":
        return "bg-purple-500 text-white"
      case "finance":
        return "bg-blue-500 text-white"
      case "manager":
        return "bg-green-500 text-white"
      case "employee":
        return "bg-gray-500 text-white"
      default:
        return "bg-gray-400 text-white"
    }
  }

  const getRoleIcon = (role: string) => {
    switch (role) {
      case "admin":
        return <Crown className="h-4 w-4" />
      case "director":
        return <Shield className="h-4 w-4" />
      case "finance":
        return <DollarSign className="h-4 w-4" />
      case "manager":
        return <Users className="h-4 w-4" />
      default:
        return <Users className="h-4 w-4" />
    }
  }

  return (
    <ProtectedRoute allowedRoles={["admin"]}>
      <AppLayout>
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold flex items-center gap-2">
                <Crown className="h-8 w-8 text-red-500" />
                Admin Dashboard
              </h1>
              <p className="text-muted-foreground">Complete system administration and control</p>
            </div>
            <Badge variant="destructive" className="text-sm px-3 py-1">
              <Crown className="h-3 w-3 mr-1" />
              ADMIN ACCESS
            </Badge>
          </div>

          {/* Stats Overview */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Users</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.totalUsers}</div>
                <p className="text-xs text-muted-foreground">Company members</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Expenses</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.totalExpenses}</div>
                <p className="text-xs text-muted-foreground">All time</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Pending Approvals</CardTitle>
                <Clock className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-orange-500">{stats.pendingExpenses}</div>
                <p className="text-xs text-muted-foreground">Awaiting review</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Amount</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">${stats.totalAmount.toFixed(2)}</div>
                <p className="text-xs text-muted-foreground">All expenses</p>
              </CardContent>
            </Card>
          </div>

          {/* Admin Tabs */}
          <Tabs defaultValue="users" className="space-y-6">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="users">User Management</TabsTrigger>
              <TabsTrigger value="expenses">Expense Overview</TabsTrigger>
              <TabsTrigger value="analytics">Analytics</TabsTrigger>
              <TabsTrigger value="settings">System Settings</TabsTrigger>
            </TabsList>

            <TabsContent value="users" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Users className="h-5 w-5" />
                    User Management
                  </CardTitle>
                  <CardDescription>
                    Manage company users, roles, and permissions
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {users.map((user) => (
                      <div key={user.id} className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                            {getRoleIcon(user.role)}
                          </div>
                          <div>
                            <p className="font-medium">{user.name}</p>
                            <p className="text-sm text-muted-foreground">{user.email}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge className={getRoleBadgeColor(user.role)}>
                            {user.role.toUpperCase()}
                          </Badge>
                          {user.id === company?.adminId && (
                            <Badge variant="outline" className="text-red-500 border-red-500">
                              COMPANY ADMIN
                            </Badge>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="expenses" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <DollarSign className="h-5 w-5" />
                    Expense Overview
                  </CardTitle>
                  <CardDescription>
                    Monitor all company expenses and approvals
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {expenses.slice(0, 10).map((expense) => (
                      <div key={expense.id} className="flex items-center justify-between p-4 border rounded-lg">
                        <div>
                          <p className="font-medium">{expense.title}</p>
                          <p className="text-sm text-muted-foreground">
                            {users.find(u => u.id === expense.userId)?.name || 'Unknown User'}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold">${expense.amount.toFixed(2)}</span>
                          <Badge variant={
                            expense.status === 'approved' ? 'default' :
                            expense.status === 'pending' ? 'secondary' :
                            'destructive'
                          }>
                            {expense.status.toUpperCase()}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="analytics" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BarChart3 className="h-5 w-5" />
                    System Analytics
                  </CardTitle>
                  <CardDescription>
                    Company performance and expense analytics
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 border rounded-lg">
                      <h3 className="font-semibold mb-2">Expense Status Distribution</h3>
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span>Approved</span>
                          <span className="font-semibold text-green-600">{stats.approvedExpenses}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Pending</span>
                          <span className="font-semibold text-orange-600">{stats.pendingExpenses}</span>
                        </div>
                      </div>
                    </div>
                    <div className="p-4 border rounded-lg">
                      <h3 className="font-semibold mb-2">User Role Distribution</h3>
                      <div className="space-y-2">
                        {['admin', 'director', 'finance', 'manager', 'employee'].map(role => {
                          const count = users.filter(u => u.role === role).length
                          return (
                            <div key={role} className="flex justify-between">
                              <span className="capitalize">{role}s</span>
                              <span className="font-semibold">{count}</span>
                            </div>
                          )
                        })}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="settings" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Settings className="h-5 w-5" />
                    System Settings
                  </CardTitle>
                  <CardDescription>
                    Configure company settings and preferences
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="p-4 border rounded-lg">
                      <h3 className="font-semibold mb-2">Company Information</h3>
                      <p className="text-sm text-muted-foreground mb-2">Company: {company?.name}</p>
                      <p className="text-sm text-muted-foreground">Currency: {company?.currency || 'USD'}</p>
                    </div>
                    <div className="p-4 border rounded-lg">
                      <h3 className="font-semibold mb-2">System Status</h3>
                      <div className="flex items-center gap-2">
                        <CheckCircle className="h-4 w-4 text-green-500" />
                        <span className="text-sm">System operational</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </AppLayout>
    </ProtectedRoute>
  )
}

