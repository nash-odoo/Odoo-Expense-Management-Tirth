"use client"

import React from "react"
import { useAuth } from "@/lib/auth-context-enhanced"
import { ProtectedRoute } from "@/components/protected-route"
import { AppLayout } from "@/components/app-layout"
import { RoleBasedDashboard } from "@/components/dashboards/role-based-dashboard"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Loader2, AlertTriangle } from "lucide-react"

export default function EnhancedDashboardPage() {
  const { user, company, isLoading } = useAuth()

  if (isLoading) {
    return (
      <ProtectedRoute>
        <AppLayout>
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
              <div>Loading dashboard...</div>
            </div>
          </div>
        </AppLayout>
      </ProtectedRoute>
    )
  }

  if (!user) {
    return (
      <ProtectedRoute>
        <AppLayout>
          <Alert variant="destructive">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>User not found. Please log in again.</AlertDescription>
          </Alert>
        </AppLayout>
      </ProtectedRoute>
    )
  }

  if (!company) {
    return (
      <ProtectedRoute>
        <AppLayout>
          <Card>
            <CardHeader>
              <CardTitle>Company Not Found</CardTitle>
              <CardDescription>
                Your company information could not be loaded.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <AlertTriangle className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                <div>Please contact your administrator for assistance.</div>
              </div>
            </CardContent>
          </Card>
        </AppLayout>
      </ProtectedRoute>
    )
  }

  return (
    <ProtectedRoute>
      <AppLayout>
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold">
                {user.role === 'admin' && 'Admin Dashboard'}
                {user.role === 'manager' && 'Manager Dashboard'}
                {user.role === 'employee' && 'My Dashboard'}
              </h1>
              <p className="text-muted-foreground">
                {user.role === 'admin' && 'Manage your company, users, and expenses'}
                {user.role === 'manager' && 'Review and approve team expenses'}
                {user.role === 'employee' && 'Submit and track your expenses'}
              </p>
            </div>
            <div className="text-right">
              <div className="text-sm text-muted-foreground">Welcome back,</div>
              <div className="font-medium">{user.name}</div>
              <div className="text-sm text-muted-foreground capitalize">{user.role}</div>
            </div>
          </div>

          <RoleBasedDashboard
            onUserCreate={(userData) => {
              console.log('User created:', userData)
            }}
            onUserUpdate={(userId, updates) => {
              console.log('User updated:', userId, updates)
            }}
            onUserDelete={(userId) => {
              console.log('User deleted:', userId)
            }}
            onApproveExpense={(expenseId, comments) => {
              console.log('Expense approved:', expenseId, comments)
            }}
            onRejectExpense={(expenseId, comments) => {
              console.log('Expense rejected:', expenseId, comments)
            }}
            onEscalateExpense={(expenseId, comments) => {
              console.log('Expense escalated:', expenseId, comments)
            }}
            onExpenseCreate={(expenseData) => {
              console.log('Expense created:', expenseData)
            }}
          />
        </div>
      </AppLayout>
    </ProtectedRoute>
  )
}
