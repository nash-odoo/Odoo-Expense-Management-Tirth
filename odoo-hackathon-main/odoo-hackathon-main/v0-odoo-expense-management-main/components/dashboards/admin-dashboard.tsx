"use client"

import React, { useState, useEffect } from "react"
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
  X
} from "lucide-react"
import { useAuth } from "@/lib/auth-context-enhanced"
import { UserCreationForm } from "@/components/user-management/user-creation-form"
import type { User, Expense, Company } from "@/lib/types-enhanced"

interface AdminDashboardProps {
  company: Company
  users: User[]
  expenses: Expense[]
  onUserCreate?: (userData: Partial<User>) => void
  onUserUpdate?: (userId: string, updates: Partial<User>) => void
  onUserDelete?: (userId: string) => void
}

export function AdminDashboard({ 
  company, 
  users, 
  expenses, 
  onUserCreate, 
  onUserUpdate, 
  onUserDelete 
}: AdminDashboardProps) {
  const [showUserCreationForm, setShowUserCreationForm] = useState(false)
  const [editingUser, setEditingUser] = useState<User | null>(null)

  // Calculate statistics
  const totalUsers = users.length
  const totalExpenses = expenses.length
  const pendingExpenses = expenses.filter(e => e.status === 'pending').length
  const approvedExpenses = expenses.filter(e => e.status === 'approved').length
  const totalAmount = expenses.reduce((sum, e) => sum + e.amount, 0)
  const avgExpenseAmount = totalExpenses > 0 ? totalAmount / totalExpenses : 0

  const handleUserCreated = (user: User) => {
    onUserCreate?.(user)
    setShowUserCreationForm(false)
  }

  const handleRoleChange = (userId: string, newRole: string) => {
    onUserUpdate?.(userId, { role: newRole as "employee" | "manager" | "admin" })
  }

  const handleDeleteUser = (userId: string) => {
    if (confirm('Are you sure you want to delete this user?')) {
      onUserDelete?.(userId)
    }
  }

  return (
    <div className="space-y-6">
      {/* Company Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building2 className="h-6 w-6" />
            Company Overview
          </CardTitle>
          <CardDescription>
            {company.name} - {company.currency} {company.country}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold">{totalUsers}</div>
              <div className="text-sm text-muted-foreground">Total Users</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold">{totalExpenses}</div>
              <div className="text-sm text-muted-foreground">Total Expenses</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold">{pendingExpenses}</div>
              <div className="text-sm text-muted-foreground">Pending</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold">{company.currency} {totalAmount.toFixed(2)}</div>
              <div className="text-sm text-muted-foreground">Total Amount</div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="users" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="users">Users</TabsTrigger>
          <TabsTrigger value="expenses">All Expenses</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="users" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                User Management
              </CardTitle>
              <CardDescription>
                Manage users, roles, and permissions
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Create New User Button */}
              <div className="flex justify-between items-center">
                <h4 className="font-medium flex items-center gap-2">
                  <Users className="h-4 w-4" />
                  User Management
                </h4>
                <Button 
                  onClick={() => setShowUserCreationForm(true)}
                  className="flex items-center gap-2"
                >
                  <UserPlus className="h-4 w-4" />
                  Create New User
                </Button>
              </div>

              {/* Users List */}
              <div className="space-y-2">
                <h4 className="font-medium">Existing Users</h4>
                <div className="space-y-2">
                  {users.map((user) => (
                    <div key={user.id} className="flex items-center justify-between p-3 border rounded">
                      <div className="flex items-center gap-3">
                        <div>
                          <div className="font-medium">{user.name}</div>
                          <div className="text-sm text-muted-foreground">{user.email}</div>
                        </div>
                        <Badge variant={user.role === 'admin' ? 'default' : user.role === 'manager' ? 'secondary' : 'outline'}>
                          {user.role}
                        </Badge>
                        {user.isManagerApprover && (
                          <Badge variant="destructive">Manager Approver</Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <select
                          className="text-sm border rounded px-2 py-1"
                          value={user.role}
                          onChange={(e) => handleRoleChange(user.id, e.target.value)}
                        >
                          <option value="employee">Employee</option>
                          <option value="manager">Manager</option>
                          <option value="admin">Admin</option>
                        </select>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDeleteUser(user.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="expenses" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <DollarSign className="h-5 w-5" />
                All Company Expenses
              </CardTitle>
              <CardDescription>
                View and manage all expenses across the company
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {expenses.map((expense) => (
                  <div key={expense.id} className="flex items-center justify-between p-3 border rounded">
                    <div className="flex items-center gap-3">
                      <div>
                        <div className="font-medium">{expense.title}</div>
                        <div className="text-sm text-muted-foreground">
                          {users.find(u => u.id === expense.userId)?.name} • {expense.expenseDate}
                        </div>
                      </div>
                      <Badge variant={
                        expense.status === 'approved' ? 'default' :
                        expense.status === 'pending' ? 'secondary' :
                        expense.status === 'rejected' ? 'destructive' : 'outline'
                      }>
                        {expense.status}
                      </Badge>
                    </div>
                    <div className="text-right">
                      <div className="font-medium">{expense.currency} {expense.amount.toFixed(2)}</div>
                      <div className="text-sm text-muted-foreground">
                        {expense.merchantName || 'No merchant'}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5" />
                  Expense Analytics
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between">
                    <span>Total Expenses:</span>
                    <span className="font-medium">{totalExpenses}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Average Amount:</span>
                    <span className="font-medium">{company.currency} {avgExpenseAmount.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Pending:</span>
                    <span className="font-medium text-yellow-600">{pendingExpenses}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Approved:</span>
                    <span className="font-medium text-green-600">{approvedExpenses}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  User Statistics
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between">
                    <span>Total Users:</span>
                    <span className="font-medium">{totalUsers}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Admins:</span>
                    <span className="font-medium">{users.filter(u => u.role === 'admin').length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Managers:</span>
                    <span className="font-medium">{users.filter(u => u.role === 'manager').length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Employees:</span>
                    <span className="font-medium">{users.filter(u => u.role === 'employee').length}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="settings" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="h-5 w-5" />
                Company Settings
              </CardTitle>
              <CardDescription>
                Configure company settings and approval rules
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium">Company Name</label>
                  <input
                    className="w-full p-2 border rounded"
                    value={company.name}
                    readOnly
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Currency</label>
                  <input
                    className="w-full p-2 border rounded"
                    value={company.currency}
                    readOnly
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Country</label>
                  <input
                    className="w-full p-2 border rounded"
                    value={company.country}
                    readOnly
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* User Creation Modal */}
      {showUserCreationForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="w-full max-w-2xl">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold">Create New User</h2>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowUserCreationForm(false)}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
            <UserCreationForm
              onUserCreated={handleUserCreated}
              onClose={() => setShowUserCreationForm(false)}
            />
          </div>
        </div>
      )}
    </div>
  )
}
