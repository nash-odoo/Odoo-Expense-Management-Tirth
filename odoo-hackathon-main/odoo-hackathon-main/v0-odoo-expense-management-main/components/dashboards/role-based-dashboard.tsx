"use client"

import React, { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Loader2, AlertTriangle } from "lucide-react"
import { useAuth } from "@/lib/auth-context-enhanced"
import { AdminDashboard } from "./admin-dashboard"
import { ManagerDashboard } from "./manager-dashboard"
import { EmployeeDashboard } from "./employee-dashboard"
import type { User, Expense, Company } from "@/lib/types-enhanced"

interface RoleBasedDashboardProps {
  onUserCreate?: (userData: Partial<User>) => void
  onUserUpdate?: (userId: string, updates: Partial<User>) => void
  onUserDelete?: (userId: string) => void
  onApproveExpense?: (expenseId: string, comments?: string) => void
  onRejectExpense?: (expenseId: string, comments?: string) => void
  onEscalateExpense?: (expenseId: string, comments?: string) => void
  onExpenseCreate?: (expenseData: Partial<Expense>) => void
}

export function RoleBasedDashboard({
  onUserCreate,
  onUserUpdate,
  onUserDelete,
  onApproveExpense,
  onRejectExpense,
  onEscalateExpense,
  onExpenseCreate
}: RoleBasedDashboardProps) {
  const { user, company } = useAuth()
  const [users, setUsers] = useState<User[]>([])
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      setIsLoading(true)
      setError(null)

      // Load users and expenses from localStorage
      const usersData = localStorage.getItem("users")
      const expensesData = localStorage.getItem("expenses")

      if (usersData) {
        const allUsers: User[] = JSON.parse(usersData)
        // Filter users for this company
        const companyUsers = allUsers.filter(u => u.companyId === company?.id)
        setUsers(companyUsers)
      }

      if (expensesData) {
        const allExpenses: Expense[] = JSON.parse(expensesData)
        // Filter expenses for this company
        const companyExpenses = allExpenses.filter(e => e.companyId === company?.id)
        setExpenses(companyExpenses)
      }
    } catch (err) {
      console.error('Error loading data:', err)
      setError('Failed to load dashboard data')
    } finally {
      setIsLoading(false)
    }
  }

  const handleUserCreate = async (userData: Partial<User>) => {
    try {
      const newUser: User = {
        id: `user_${Date.now()}`,
        email: userData.email || '',
        name: userData.name || '',
        role: userData.role || 'employee',
        companyId: company?.id || '',
        departmentId: userData.departmentId,
        managerId: userData.managerId,
        isManagerApprover: userData.isManagerApprover || false,
        createdAt: new Date().toISOString()
      }

      const updatedUsers = [...users, newUser]
      setUsers(updatedUsers)
      localStorage.setItem('users', JSON.stringify(updatedUsers))
      
      onUserCreate?.(newUser)
    } catch (error) {
      console.error('Error creating user:', error)
    }
  }

  const handleUserUpdate = async (userId: string, updates: Partial<User>) => {
    try {
      const updatedUsers = users.map(u => 
        u.id === userId ? { ...u, ...updates } : u
      )
      setUsers(updatedUsers)
      localStorage.setItem('users', JSON.stringify(updatedUsers))
      
      onUserUpdate?.(userId, updates)
    } catch (error) {
      console.error('Error updating user:', error)
    }
  }

  const handleUserDelete = async (userId: string) => {
    try {
      const updatedUsers = users.filter(u => u.id !== userId)
      setUsers(updatedUsers)
      localStorage.setItem('users', JSON.stringify(updatedUsers))
      
      onUserDelete?.(userId)
    } catch (error) {
      console.error('Error deleting user:', error)
    }
  }

  const handleApproveExpense = async (expenseId: string, comments?: string) => {
    try {
      const updatedExpenses = expenses.map(expense => {
        if (expense.id === expenseId) {
          return {
            ...expense,
            status: 'approved' as const,
            approvals: [
              ...expense.approvals,
              {
                id: `approval_${Date.now()}`,
                expenseId,
                approverId: user?.id || '',
                status: 'approved' as const,
                comments,
                approvedAt: new Date().toISOString(),
                order: 1,
                stepId: `step_${Date.now()}`
              }
            ]
          }
        }
        return expense
      })
      
      setExpenses(updatedExpenses)
      localStorage.setItem('expenses', JSON.stringify(updatedExpenses))
      
      onApproveExpense?.(expenseId, comments)
    } catch (error) {
      console.error('Error approving expense:', error)
    }
  }

  const handleRejectExpense = async (expenseId: string, comments?: string) => {
    try {
      const updatedExpenses = expenses.map(expense => {
        if (expense.id === expenseId) {
          return {
            ...expense,
            status: 'rejected' as const,
            approvals: [
              ...expense.approvals,
              {
                id: `approval_${Date.now()}`,
                expenseId,
                approverId: user?.id || '',
                status: 'rejected' as const,
                comments,
                approvedAt: new Date().toISOString(),
                order: 1,
                stepId: `step_${Date.now()}`
              }
            ]
          }
        }
        return expense
      })
      
      setExpenses(updatedExpenses)
      localStorage.setItem('expenses', JSON.stringify(updatedExpenses))
      
      onRejectExpense?.(expenseId, comments)
    } catch (error) {
      console.error('Error rejecting expense:', error)
    }
  }

  const handleEscalateExpense = async (expenseId: string, comments?: string) => {
    try {
      // For now, just add a comment or notification
      // In a real app, this would notify higher-level approvers
      console.log('Escalating expense:', expenseId, comments)
      
      onEscalateExpense?.(expenseId, comments)
    } catch (error) {
      console.error('Error escalating expense:', error)
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
          <div>Loading dashboard...</div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertTriangle className="h-4 w-4" />
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    )
  }

  if (!user || !company) {
    return (
      <Alert variant="destructive">
        <AlertTriangle className="h-4 w-4" />
        <AlertDescription>User or company data not found</AlertDescription>
      </Alert>
    )
  }

  // Render appropriate dashboard based on user role
  switch (user.role) {
    case 'admin':
      return (
        <AdminDashboard
          company={company}
          users={users}
          expenses={expenses}
          onUserCreate={handleUserCreate}
          onUserUpdate={handleUserUpdate}
          onUserDelete={handleUserDelete}
        />
      )
    
    case 'manager':
      return (
        <ManagerDashboard
          company={company}
          users={users}
          expenses={expenses}
          onApproveExpense={handleApproveExpense}
          onRejectExpense={handleRejectExpense}
          onEscalateExpense={handleEscalateExpense}
        />
      )
    
    case 'employee':
      return (
        <EmployeeDashboard
          company={company}
          user={user}
          expenses={expenses}
          onExpenseCreate={onExpenseCreate}
        />
      )
    
    default:
      return (
        <Card>
          <CardHeader>
            <CardTitle>Access Denied</CardTitle>
            <CardDescription>
              You don't have permission to access this dashboard.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-center py-8">
              <AlertTriangle className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              <div>Please contact your administrator for access.</div>
            </div>
          </CardContent>
        </Card>
      )
  }
}
