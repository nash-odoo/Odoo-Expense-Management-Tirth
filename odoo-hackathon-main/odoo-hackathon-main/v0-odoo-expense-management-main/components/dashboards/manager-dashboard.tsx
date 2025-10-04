"use client"

import React, { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { 
  Users, 
  DollarSign, 
  TrendingUp, 
  CheckCircle,
  XCircle,
  Clock,
  AlertTriangle,
  Eye,
  MessageSquare
} from "lucide-react"
import { useAuth } from "@/lib/auth-context-enhanced"
import type { User, Expense, Company } from "@/lib/types-enhanced"

interface ManagerDashboardProps {
  company: Company
  users: User[]
  expenses: Expense[]
  onApproveExpense?: (expenseId: string, comments?: string) => void
  onRejectExpense?: (expenseId: string, comments?: string) => void
  onEscalateExpense?: (expenseId: string, comments?: string) => void
}

export function ManagerDashboard({ 
  company, 
  users, 
  expenses, 
  onApproveExpense, 
  onRejectExpense, 
  onEscalateExpense 
}: ManagerDashboardProps) {
  const { user } = useAuth()
  const [selectedExpense, setSelectedExpense] = useState<Expense | null>(null)
  const [comments, setComments] = useState("")
  const [isProcessing, setIsProcessing] = useState(false)

  // Filter expenses that need manager approval
  const pendingExpenses = expenses.filter(expense => {
    // Check if expense is pending and user can approve it
    return expense.status === 'pending' && 
           expense.userId !== user?.id && // Can't approve own expenses
           (user?.role === 'manager' || user?.role === 'admin')
  })

  // Get team expenses (expenses from users under this manager)
  const teamExpenses = expenses.filter(expense => {
    const expenseUser = users.find(u => u.id === expense.userId)
    return expenseUser?.managerId === user?.id || expenseUser?.id === user?.id
  })

  // Calculate statistics
  const totalTeamExpenses = teamExpenses.length
  const pendingTeamExpenses = teamExpenses.filter(e => e.status === 'pending').length
  const approvedTeamExpenses = teamExpenses.filter(e => e.status === 'approved').length
  const totalTeamAmount = teamExpenses.reduce((sum, e) => sum + e.amount, 0)

  const handleApprove = async () => {
    if (!selectedExpense) return
    
    setIsProcessing(true)
    try {
      await onApproveExpense?.(selectedExpense.id, comments)
      setSelectedExpense(null)
      setComments("")
    } catch (error) {
      console.error('Error approving expense:', error)
    } finally {
      setIsProcessing(false)
    }
  }

  const handleReject = async () => {
    if (!selectedExpense) return
    
    setIsProcessing(true)
    try {
      await onRejectExpense?.(selectedExpense.id, comments)
      setSelectedExpense(null)
      setComments("")
    } catch (error) {
      console.error('Error rejecting expense:', error)
    } finally {
      setIsProcessing(false)
    }
  }

  const handleEscalate = async () => {
    if (!selectedExpense) return
    
    setIsProcessing(true)
    try {
      await onEscalateExpense?.(selectedExpense.id, comments)
      setSelectedExpense(null)
      setComments("")
    } catch (error) {
      console.error('Error escalating expense:', error)
    } finally {
      setIsProcessing(false)
    }
  }

  const getExpenseUser = (expense: Expense) => {
    return users.find(u => u.id === expense.userId)
  }

  const formatCurrency = (amount: number, currency: string) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(amount)
  }

  return (
    <div className="space-y-6">
      {/* Manager Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-6 w-6" />
            Manager Dashboard
          </CardTitle>
          <CardDescription>
            Manage team expenses and approvals
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold">{pendingExpenses.length}</div>
              <div className="text-sm text-muted-foreground">Pending Approvals</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold">{totalTeamExpenses}</div>
              <div className="text-sm text-muted-foreground">Team Expenses</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold">{approvedTeamExpenses}</div>
              <div className="text-sm text-muted-foreground">Approved</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold">{formatCurrency(totalTeamAmount, company.currency)}</div>
              <div className="text-sm text-muted-foreground">Team Total</div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="approvals" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="approvals">Pending Approvals</TabsTrigger>
          <TabsTrigger value="team">Team Expenses</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="approvals" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5" />
                Expenses Awaiting Approval
              </CardTitle>
              <CardDescription>
                Review and approve/reject expense requests
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {pendingExpenses.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    No expenses pending approval
                  </div>
                ) : (
                  pendingExpenses.map((expense) => (
                    <div key={expense.id} className="flex items-center justify-between p-3 border rounded">
                      <div className="flex items-center gap-3">
                        <div>
                          <div className="font-medium">{expense.title}</div>
                          <div className="text-sm text-muted-foreground">
                            {getExpenseUser(expense)?.name} • {expense.expenseDate}
                          </div>
                          {expense.description && (
                            <div className="text-sm text-muted-foreground mt-1">
                              {expense.description}
                            </div>
                          )}
                        </div>
                        <Badge variant="secondary">Pending</Badge>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="text-right">
                          <div className="font-medium">
                            {formatCurrency(expense.amount, expense.currency)}
                          </div>
                          <div className="text-sm text-muted-foreground">
                            {expense.merchantName || 'No merchant'}
                          </div>
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setSelectedExpense(expense)}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="team" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Team Expenses
              </CardTitle>
              <CardDescription>
                View all expenses from your team members
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {teamExpenses.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    No team expenses yet
                  </div>
                ) : (
                  teamExpenses.map((expense) => (
                    <div key={expense.id} className="flex items-center justify-between p-3 border rounded">
                      <div className="flex items-center gap-3">
                        <div>
                          <div className="font-medium">{expense.title}</div>
                          <div className="text-sm text-muted-foreground">
                            {getExpenseUser(expense)?.name} • {expense.expenseDate}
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
                        <div className="font-medium">
                          {formatCurrency(expense.amount, expense.currency)}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {expense.merchantName || 'No merchant'}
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
                  Team Analytics
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between">
                    <span>Total Team Expenses:</span>
                    <span className="font-medium">{totalTeamExpenses}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Pending:</span>
                    <span className="font-medium text-yellow-600">{pendingTeamExpenses}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Approved:</span>
                    <span className="font-medium text-green-600">{approvedTeamExpenses}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Total Amount:</span>
                    <span className="font-medium">{formatCurrency(totalTeamAmount, company.currency)}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  Team Members
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {users.filter(u => u.managerId === user?.id).map((member) => (
                    <div key={member.id} className="flex items-center justify-between p-2 border rounded">
                      <div>
                        <div className="font-medium">{member.name}</div>
                        <div className="text-sm text-muted-foreground">{member.email}</div>
                      </div>
                      <Badge variant="outline">{member.role}</Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* Expense Approval Modal */}
      {selectedExpense && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <Card className="w-full max-w-2xl mx-4">
            <CardHeader>
              <CardTitle>Review Expense</CardTitle>
              <CardDescription>
                {getExpenseUser(selectedExpense)?.name} • {selectedExpense.expenseDate}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="font-medium">{selectedExpense.title}</div>
                <div className="text-sm text-muted-foreground">
                  {selectedExpense.description}
                </div>
                <div className="text-lg font-bold">
                  {formatCurrency(selectedExpense.amount, selectedExpense.currency)}
                </div>
                {selectedExpense.merchantName && (
                  <div className="text-sm text-muted-foreground">
                    Merchant: {selectedExpense.merchantName}
                  </div>
                )}
              </div>

              <div>
                <label className="text-sm font-medium">Comments (Optional)</label>
                <Textarea
                  value={comments}
                  onChange={(e) => setComments(e.target.value)}
                  placeholder="Add comments for approval/rejection..."
                  rows={3}
                />
              </div>

              <div className="flex gap-2">
                <Button
                  onClick={handleApprove}
                  disabled={isProcessing}
                  className="flex-1"
                >
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Approve
                </Button>
                <Button
                  onClick={handleReject}
                  disabled={isProcessing}
                  variant="destructive"
                  className="flex-1"
                >
                  <XCircle className="h-4 w-4 mr-2" />
                  Reject
                </Button>
                <Button
                  onClick={handleEscalate}
                  disabled={isProcessing}
                  variant="outline"
                  className="flex-1"
                >
                  <AlertTriangle className="h-4 w-4 mr-2" />
                  Escalate
                </Button>
              </div>

              <Button
                variant="ghost"
                onClick={() => {
                  setSelectedExpense(null)
                  setComments("")
                }}
                className="w-full"
              >
                Cancel
              </Button>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}
