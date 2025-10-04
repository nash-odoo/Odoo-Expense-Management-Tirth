"use client"

import { useEffect, useState } from "react"
import { useAuth } from "@/lib/auth-context-supabase"
import { ProtectedRoute } from "@/components/protected-route"
import { AppLayout } from "@/components/app-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import { CheckCircle, XCircle, Clock, User, Eye, FileText } from "lucide-react"
import { ReceiptModal } from "@/components/receipt-modal"
import type { Expense, ExpenseCategory, User as UserType } from "@/lib/types"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { ApprovalEngine } from "@/lib/approval-engine"
import { sanitizeInput } from "@/lib/validation"

export default function ApprovalsPage() {
  const { user, company } = useAuth()
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [categories, setCategories] = useState<ExpenseCategory[]>([])
  const [users, setUsers] = useState<UserType[]>([])
  const [selectedExpense, setSelectedExpense] = useState<Expense | null>(null)
  const [comments, setComments] = useState("")
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [actionType, setActionType] = useState<"approve" | "reject">("approve")
  const [showReceiptModal, setShowReceiptModal] = useState(false)
  const [selectedReceiptUrl, setSelectedReceiptUrl] = useState<string | null>(null)

  useEffect(() => {
    loadData()
  }, [user, company])

  const loadData = () => {
    const expensesData = localStorage.getItem("expenses")
    const allExpenses: Expense[] = expensesData ? JSON.parse(expensesData) : []

    console.log('All expenses:', allExpenses)
    console.log('Current company ID:', company?.id)
    console.log('Current user:', user)

    const pendingExpenses = allExpenses.filter((e) => {
      console.log('Checking expense:', e.id, 'status:', e.status, 'companyId:', e.companyId)
      if (e.status !== "pending") {
        console.log('Filtered out - not pending:', e.status)
        return false
      }
      if (e.companyId !== company?.id) {
        console.log('Filtered out - wrong company:', e.companyId, 'vs', company?.id)
        return false
      }
      if (!user) {
        console.log('Filtered out - no user')
        return false
      }

      const canApprove = ApprovalEngine.canUserApprove(e, user)
      console.log('Can user approve:', canApprove, 'User role:', user.role, 'Expense user:', e.userId, 'Current user:', user.id)
      return canApprove
    })

    console.log('Pending expenses for approval:', pendingExpenses)
    setExpenses(pendingExpenses)

    const categoriesData = localStorage.getItem("categories")
    const allCategories: ExpenseCategory[] = categoriesData ? JSON.parse(categoriesData) : []
    setCategories(allCategories.filter((c) => c.companyId === company?.id))

    const usersData = localStorage.getItem("users")
    const allUsers: UserType[] = usersData ? JSON.parse(usersData) : []
    setUsers(allUsers.filter((u) => u.companyId === company?.id))
  }

  const getCategoryName = (categoryId: string) => {
    return categories.find((c) => c.id === categoryId)?.name || "Unknown"
  }

  const getUserName = (userId: string) => {
    return users.find((u) => u.id === userId)?.name || "Unknown"
  }

  const handleOpenDialog = (expense: Expense, action: "approve" | "reject") => {
    setSelectedExpense(expense)
    setActionType(action)
    setComments("")
    setIsDialogOpen(true)
  }

  const handleSubmitDecision = () => {
    if (!selectedExpense || !user) return

    if (actionType === "reject" && !comments.trim()) {
      return
    }

    const sanitizedComments = sanitizeInput(comments)

    const expensesData = localStorage.getItem("expenses")
    const allExpenses: Expense[] = expensesData ? JSON.parse(expensesData) : []
    const expenseIndex = allExpenses.findIndex((e) => e.id === selectedExpense.id)

    if (expenseIndex === -1) return

    const expense = allExpenses[expenseIndex]

    let approval = expense.approvals.find((a) => a.approverId === user.id)

    if (!approval) {
      approval = {
        id: `approval_${Date.now()}`,
        expenseId: expense.id,
        approverId: user.id,
        status: actionType === "approve" ? "approved" : "rejected",
        comments: sanitizedComments,
        approvedAt: new Date().toISOString(),
        order: expense.approvals.length + 1,
      }
      expense.approvals.push(approval)
    } else {
      approval.status = actionType === "approve" ? "approved" : "rejected"
      approval.comments = sanitizedComments
      approval.approvedAt = new Date().toISOString()
    }

    if (actionType === "reject") {
      expense.status = "rejected"
    } else {
      if (ApprovalEngine.isFullyApproved(expense, users)) {
        expense.status = "approved"
      }
    }

    allExpenses[expenseIndex] = expense
    localStorage.setItem("expenses", JSON.stringify(allExpenses))

    const auditLog = {
      id: `audit_${Date.now()}`,
      entityType: "expense" as const,
      entityId: expense.id,
      action: actionType === "approve" ? "approved" : "rejected",
      userId: user.id,
      timestamp: new Date().toISOString(),
      details: { comments: sanitizedComments, amount: expense.amount },
    }

    const auditLogsData = localStorage.getItem("auditLogs")
    const auditLogs = auditLogsData ? JSON.parse(auditLogsData) : []
    auditLogs.push(auditLog)
    localStorage.setItem("auditLogs", JSON.stringify(auditLogs))

    setIsDialogOpen(false)
    loadData()
  }

  const getApprovalProgress = (expense: Expense) => {
    const required = ApprovalEngine.getRequiredApprovers(expense, users).length
    const approved = expense.approvals.filter((a) => a.status === "approved").length
    return `${approved}/${required}`
  }

  const handleViewReceipt = (receiptUrl: string) => {
    setSelectedReceiptUrl(receiptUrl)
    setShowReceiptModal(true)
  }

  return (
    <ProtectedRoute allowedRoles={["manager", "finance", "director", "admin"]}>
      <AppLayout>
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold">Approvals</h1>
            <p className="text-muted-foreground">Review and approve expense requests</p>
          </div>

          {expenses.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <CheckCircle className="h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No pending approvals</h3>
                <p className="text-muted-foreground text-center">All expense requests have been reviewed</p>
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
                        <div className="flex items-center gap-2 mt-2">
                          <User className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm text-muted-foreground">
                            Submitted by {getUserName(expense.userId)}
                          </span>
                        </div>
                      </div>
                      <Badge variant="default" className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        Pending
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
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
                        <p className="text-sm text-muted-foreground">Submitted</p>
                        <p className="text-sm font-medium">
                          {expense.submittedAt ? new Date(expense.submittedAt).toLocaleDateString() : "N/A"}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Approvals</p>
                        <p className="text-sm font-medium">{getApprovalProgress(expense)}</p>
                      </div>
                    </div>

                    {expense.receiptUrl && (
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <p className="text-sm text-muted-foreground">Receipt</p>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleViewReceipt(expense.receiptUrl!)}
                            className="flex items-center gap-1"
                          >
                            <Eye className="h-3 w-3" />
                            View with OCR
                          </Button>
                        </div>
                        <img
                          src={expense.receiptUrl || "/placeholder.svg"}
                          alt={`Receipt for ${expense.title}`}
                          className="max-h-48 rounded border"
                        />
                      </div>
                    )}

                    {expense.approvals.length > 0 && (
                      <div>
                        <p className="text-sm text-muted-foreground mb-2">Approval History</p>
                        <div className="space-y-2">
                          {expense.approvals.map((approval) => (
                            <div key={approval.id} className="flex items-center gap-2 text-sm">
                              {approval.status === "approved" ? (
                                <CheckCircle className="h-4 w-4 text-accent" aria-label="Approved" />
                              ) : approval.status === "rejected" ? (
                                <XCircle className="h-4 w-4 text-destructive" aria-label="Rejected" />
                              ) : (
                                <Clock className="h-4 w-4 text-muted-foreground" aria-label="Pending" />
                              )}
                              <span className="font-medium">{getUserName(approval.approverId)}</span>
                              <span className="text-muted-foreground capitalize">{approval.status}</span>
                              {approval.comments && (
                                <span className="text-muted-foreground">- {approval.comments}</span>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        className="flex-1 border-destructive text-destructive hover:bg-destructive hover:text-destructive-foreground bg-transparent"
                        onClick={() => handleOpenDialog(expense, "reject")}
                        aria-label={`Reject expense: ${expense.title}`}
                      >
                        <XCircle className="h-4 w-4 mr-2" />
                        Reject
                      </Button>
                      <Button
                        className="flex-1 bg-accent hover:bg-accent/90"
                        onClick={() => handleOpenDialog(expense, "approve")}
                        aria-label={`Approve expense: ${expense.title}`}
                      >
                        <CheckCircle className="h-4 w-4 mr-2" />
                        Approve
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent aria-describedby="dialog-description">
            <DialogHeader>
              <DialogTitle>{actionType === "approve" ? "Approve" : "Reject"} Expense</DialogTitle>
              <DialogDescription id="dialog-description">
                {actionType === "approve"
                  ? "Confirm approval of this expense request"
                  : "Provide a reason for rejecting this expense"}
              </DialogDescription>
            </DialogHeader>

            {selectedExpense && (
              <div className="space-y-4">
                <Alert>
                  <AlertDescription>
                    <div className="space-y-1">
                      <p className="font-semibold">{selectedExpense.title}</p>
                      <p className="text-sm">
                        Amount: {selectedExpense.currency} {selectedExpense.amount.toFixed(2)}
                      </p>
                    </div>
                  </AlertDescription>
                </Alert>

                <div className="space-y-2">
                  <Label htmlFor="comments">
                    Comments{" "}
                    {actionType === "reject" && (
                      <span className="text-destructive" aria-label="required">
                        *
                      </span>
                    )}
                  </Label>
                  <Textarea
                    id="comments"
                    placeholder={
                      actionType === "approve"
                        ? "Add optional comments..."
                        : "Explain why this expense is being rejected"
                    }
                    value={comments}
                    onChange={(e) => setComments(e.target.value)}
                    rows={3}
                    required={actionType === "reject"}
                    aria-required={actionType === "reject"}
                    maxLength={500}
                  />
                </div>
              </div>
            )}

            <DialogFooter>
              <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                Cancel
              </Button>
              <Button
                variant={actionType === "approve" ? "default" : "destructive"}
                onClick={handleSubmitDecision}
                disabled={actionType === "reject" && !comments.trim()}
              >
                {actionType === "approve" ? "Approve" : "Reject"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Receipt OCR Modal */}
        {selectedReceiptUrl && (
          <ReceiptModal
            isOpen={showReceiptModal}
            onClose={() => {
              setShowReceiptModal(false)
              setSelectedReceiptUrl(null)
            }}
            imageUrl={selectedReceiptUrl}
            title="Receipt OCR Analysis"
            description="Extract text and data from the receipt using OCR technology"
          />
        )}
      </AppLayout>
    </ProtectedRoute>
  )
}
