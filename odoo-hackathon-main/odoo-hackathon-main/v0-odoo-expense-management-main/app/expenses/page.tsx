"use client"

import { useState, useEffect } from "react"
import { useAuth } from "@/lib/auth-context-supabase"
import { ProtectedRoute } from "@/components/protected-route"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Plus, FileText, Clock, CheckCircle, XCircle, DollarSign } from "lucide-react"
import Link from "next/link"
import type { Expense, ExpenseCategory, Department } from "@/lib/types"
import { AppLayout } from "@/components/app-layout"

export default function ExpensesPage() {
  const { user, company } = useAuth()
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [categories, setCategories] = useState<ExpenseCategory[]>([])
  const [departments, setDepartments] = useState<Department[]>([])

  useEffect(() => {
    // Load expenses
    const expensesData = localStorage.getItem("expenses")
    const allExpenses: Expense[] = expensesData ? JSON.parse(expensesData) : []
    const userExpenses = allExpenses.filter((e) => e.userId === user?.id)
    setExpenses(userExpenses)

    // Load categories
    const categoriesData = localStorage.getItem("categories")
    const allCategories: ExpenseCategory[] = categoriesData ? JSON.parse(categoriesData) : []
    setCategories(allCategories.filter((c) => c.companyId === company?.id))

    // Load departments
    const departmentsData = localStorage.getItem("departments")
    const allDepartments: Department[] = departmentsData ? JSON.parse(departmentsData) : []
    setDepartments(allDepartments.filter((d) => d.companyId === company?.id))
  }, [user, company])

  const getStatusIcon = (status: Expense["status"]) => {
    switch (status) {
      case "draft":
        return <FileText className="h-4 w-4" />
      case "pending":
        return <Clock className="h-4 w-4" />
      case "approved":
        return <CheckCircle className="h-4 w-4" />
      case "rejected":
        return <XCircle className="h-4 w-4" />
      case "paid":
        return <DollarSign className="h-4 w-4" />
    }
  }

  const getStatusColor = (status: Expense["status"]) => {
    switch (status) {
      case "draft":
        return "secondary"
      case "pending":
        return "default"
      case "approved":
        return "default"
      case "rejected":
        return "destructive"
      case "paid":
        return "default"
    }
  }

  const getCategoryName = (categoryId: string) => {
    return categories.find((c) => c.id === categoryId)?.name || "Unknown"
  }

  const getDepartmentName = (departmentId?: string) => {
    if (!departmentId) return "N/A"
    return departments.find((d) => d.id === departmentId)?.name || "Unknown"
  }

  return (
    <ProtectedRoute>
      <AppLayout>
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold">My Expenses</h1>
              <p className="text-muted-foreground">Submit and track your expense requests</p>
            </div>
            <Link href="/expenses/new">
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                New Expense
              </Button>
            </Link>
          </div>

          {expenses.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <FileText className="h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No expenses yet</h3>
                <p className="text-muted-foreground text-center mb-4">
                  Get started by submitting your first expense request
                </p>
                <Link href="/expenses/new">
                  <Button>
                    <Plus className="h-4 w-4 mr-2" />
                    Create Expense
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {expenses.map((expense) => (
                <Card key={expense.id}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="space-y-1">
                        <CardTitle className="text-xl">{expense.title}</CardTitle>
                        <CardDescription>{expense.description}</CardDescription>
                      </div>
                      <Badge variant={getStatusColor(expense.status)} className="flex items-center gap-1">
                        {getStatusIcon(expense.status)}
                        {expense.status.charAt(0).toUpperCase() + expense.status.slice(1)}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div>
                        <p className="text-sm text-muted-foreground">Amount</p>
                        <p className="text-lg font-semibold">
                          {expense.currency} {expense.amount.toFixed(2)}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Category</p>
                        <p className="text-sm font-medium">{getCategoryName(expense.categoryId)}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Department</p>
                        <p className="text-sm font-medium">{getDepartmentName(expense.departmentId)}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Submitted</p>
                        <p className="text-sm font-medium">
                          {expense.submittedAt ? new Date(expense.submittedAt).toLocaleDateString() : "Not submitted"}
                        </p>
                      </div>
                    </div>
                    {expense.receiptUrl && (
                      <div className="mt-4">
                        <Button variant="outline" size="sm" asChild>
                          <a href={expense.receiptUrl} target="_blank" rel="noopener noreferrer">
                            View Receipt
                          </a>
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </AppLayout>
    </ProtectedRoute>
  )
}
