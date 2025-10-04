"use client"

import React, { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { 
  Plus, 
  DollarSign, 
  TrendingUp, 
  Clock,
  CheckCircle,
  XCircle,
  FileText,
  Receipt,
  Calendar,
  MapPin
} from "lucide-react"
import { useAuth } from "@/lib/auth-context-enhanced"
import { useRouter } from "next/navigation"
import type { User, Expense, Company } from "@/lib/types-enhanced"

interface EmployeeDashboardProps {
  company: Company
  user: User
  expenses: Expense[]
  onExpenseCreate?: (expenseData: Partial<Expense>) => void
}

export function EmployeeDashboard({ 
  company, 
  user, 
  expenses, 
  onExpenseCreate 
}: EmployeeDashboardProps) {
  const router = useRouter()
  const [recentExpenses, setRecentExpenses] = useState<Expense[]>([])

  // Filter expenses for this user
  const userExpenses = expenses.filter(expense => expense.userId === user.id)
  
  // Calculate statistics
  const totalExpenses = userExpenses.length
  const pendingExpenses = userExpenses.filter(e => e.status === 'pending').length
  const approvedExpenses = userExpenses.filter(e => e.status === 'approved').length
  const rejectedExpenses = userExpenses.filter(e => e.status === 'rejected').length
  const totalAmount = userExpenses.reduce((sum, e) => sum + e.amount, 0)
  const avgExpenseAmount = totalExpenses > 0 ? totalAmount / totalExpenses : 0

  useEffect(() => {
    // Get recent expenses (last 5)
    setRecentExpenses(userExpenses.slice(0, 5))
  }, [userExpenses])

  const handleCreateExpense = () => {
    router.push('/expenses/new')
  }

  const formatCurrency = (amount: number, currency: string) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(amount)
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved':
        return <CheckCircle className="h-4 w-4 text-green-600" />
      case 'rejected':
        return <XCircle className="h-4 w-4 text-red-600" />
      case 'pending':
        return <Clock className="h-4 w-4 text-yellow-600" />
      default:
        return <FileText className="h-4 w-4 text-gray-600" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved':
        return 'bg-green-100 text-green-800'
      case 'rejected':
        return 'bg-red-100 text-red-800'
      case 'pending':
        return 'bg-yellow-100 text-yellow-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  return (
    <div className="space-y-6">
      {/* Employee Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-6 w-6" />
            My Expense Dashboard
          </CardTitle>
          <CardDescription>
            Welcome back, {user.name}! Manage your expenses and track approvals.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold">{totalExpenses}</div>
              <div className="text-sm text-muted-foreground">Total Expenses</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-yellow-600">{pendingExpenses}</div>
              <div className="text-sm text-muted-foreground">Pending</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">{approvedExpenses}</div>
              <div className="text-sm text-muted-foreground">Approved</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold">{formatCurrency(totalAmount, company.currency)}</div>
              <div className="text-sm text-muted-foreground">Total Amount</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Button onClick={handleCreateExpense} className="h-20 flex flex-col gap-2">
              <Plus className="h-6 w-6" />
              <span>Create New Expense</span>
            </Button>
            <Button 
              variant="outline" 
              className="h-20 flex flex-col gap-2"
              onClick={() => router.push('/expenses')}
            >
              <Receipt className="h-6 w-6" />
              <span>View All Expenses</span>
            </Button>
            <Button 
              variant="outline" 
              className="h-20 flex flex-col gap-2"
              onClick={() => router.push('/analytics')}
            >
              <TrendingUp className="h-6 w-6" />
              <span>View Analytics</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="recent" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="recent">Recent Expenses</TabsTrigger>
          <TabsTrigger value="pending">Pending</TabsTrigger>
          <TabsTrigger value="analytics">My Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="recent" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Recent Expenses
              </CardTitle>
              <CardDescription>
                Your latest expense submissions
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {recentExpenses.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <div>No expenses yet</div>
                    <Button onClick={handleCreateExpense} className="mt-4">
                      Create Your First Expense
                    </Button>
                  </div>
                ) : (
                  recentExpenses.map((expense) => (
                    <div key={expense.id} className="flex items-center justify-between p-3 border rounded">
                      <div className="flex items-center gap-3">
                        {getStatusIcon(expense.status)}
                        <div>
                          <div className="font-medium">{expense.title}</div>
                          <div className="text-sm text-muted-foreground flex items-center gap-2">
                            <Calendar className="h-3 w-3" />
                            {expense.expenseDate}
                            {expense.merchantName && (
                              <>
                                <span>•</span>
                                <MapPin className="h-3 w-3" />
                                {expense.merchantName}
                              </>
                            )}
                          </div>
                        </div>
                        <Badge className={getStatusColor(expense.status)}>
                          {expense.status}
                        </Badge>
                      </div>
                      <div className="text-right">
                        <div className="font-medium">
                          {formatCurrency(expense.amount, expense.currency)}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {expense.currency}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="pending" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5" />
                Pending Approvals
              </CardTitle>
              <CardDescription>
                Expenses waiting for manager approval
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {pendingExpenses === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <Clock className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <div>No pending expenses</div>
                  </div>
                ) : (
                  userExpenses
                    .filter(e => e.status === 'pending')
                    .map((expense) => (
                      <div key={expense.id} className="flex items-center justify-between p-3 border rounded">
                        <div className="flex items-center gap-3">
                          <Clock className="h-4 w-4 text-yellow-600" />
                          <div>
                            <div className="font-medium">{expense.title}</div>
                            <div className="text-sm text-muted-foreground">
                              Submitted on {new Date(expense.submittedAt || expense.createdAt).toLocaleDateString()}
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-medium">
                            {formatCurrency(expense.amount, expense.currency)}
                          </div>
                          <div className="text-sm text-muted-foreground">
                            Awaiting approval
                          </div>
                        </div>
                      </div>
                    ))
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  Expense Statistics
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between">
                    <span>Total Expenses:</span>
                    <span className="font-medium">{totalExpenses}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Pending:</span>
                    <span className="font-medium text-yellow-600">{pendingExpenses}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Approved:</span>
                    <span className="font-medium text-green-600">{approvedExpenses}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Rejected:</span>
                    <span className="font-medium text-red-600">{rejectedExpenses}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Total Amount:</span>
                    <span className="font-medium">{formatCurrency(totalAmount, company.currency)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Average Amount:</span>
                    <span className="font-medium">{formatCurrency(avgExpenseAmount, company.currency)}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <DollarSign className="h-5 w-5" />
                  Recent Activity
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {recentExpenses.slice(0, 3).map((expense) => (
                    <div key={expense.id} className="flex items-center justify-between p-2 border rounded">
                      <div className="flex items-center gap-2">
                        {getStatusIcon(expense.status)}
                        <span className="text-sm">{expense.title}</span>
                      </div>
                      <div className="text-sm font-medium">
                        {formatCurrency(expense.amount, expense.currency)}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
