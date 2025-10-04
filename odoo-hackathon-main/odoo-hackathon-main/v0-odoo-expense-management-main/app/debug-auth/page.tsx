"use client"

import { useAuth } from "@/lib/auth-context-supabase"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { useState, useEffect } from "react"

export default function DebugAuthPage() {
  const { createTestUser, login, user, company } = useAuth()
  const [message, setMessage] = useState("")

  useEffect(() => {
    // Auto-create test user if none exists
    const checkAndCreateTestUser = async () => {
      const usersData = localStorage.getItem("users")
      if (!usersData || JSON.parse(usersData).length === 0) {
        await createTestUser()
        setMessage("✅ Test user auto-created! Use: admin@test.com / password123")
      }
    }
    
    checkAndCreateTestUser()
  }, [createTestUser])

  const handleCreateTestUser = async () => {
    const success = await createTestUser()
    if (success) {
      setMessage("✅ Test user created! You can now login with: admin@test.com / password123")
    } else {
      setMessage("❌ Failed to create test user")
    }
  }

  const handleTestLogin = async () => {
    const success = await login("admin@test.com", "password123")
    if (success) {
      setMessage("✅ Login successful!")
    } else {
      setMessage("❌ Login failed")
    }
  }

  const handleCreateTestExpense = async () => {
    try {
      const testExpense = {
        id: `exp_${Date.now()}`,
        userId: "test_user_2", // Employee user
        companyId: "test_company_1",
        title: "Test Expense",
        description: "Test expense for approval",
        amount: 500,
        currency: "USD",
        categoryId: "cat_1",
        departmentId: "dept_1",
        status: "pending",
        submittedAt: new Date().toISOString(),
        createdAt: new Date().toISOString(),
        approvals: []
      }

      const expensesData = localStorage.getItem("expenses")
      const expenses = expensesData ? JSON.parse(expensesData) : []
      expenses.push(testExpense)
      localStorage.setItem("expenses", JSON.stringify(expenses))

      setMessage("✅ Test expense created! Check approvals page.")
    } catch (error) {
      setMessage("❌ Failed to create test expense")
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-md space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Debug Authentication</CardTitle>
            <CardDescription>
              Create test users and debug authentication issues
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button onClick={handleCreateTestUser} className="w-full">
              Create Test User
            </Button>
            
            <Button onClick={handleTestLogin} variant="outline" className="w-full">
              Test Login
            </Button>
            
            <Button onClick={handleCreateTestExpense} variant="secondary" className="w-full">
              Create Test Expense
            </Button>

            {message && (
              <Alert>
                <AlertDescription>{message}</AlertDescription>
              </Alert>
            )}

            {user && (
              <Alert>
                <AlertDescription>
                  <strong>Logged in as:</strong> {user.name} ({user.email})<br/>
                  <strong>Company:</strong> {company?.name}<br/>
                  <strong>Role:</strong> {user.role}
                </AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
