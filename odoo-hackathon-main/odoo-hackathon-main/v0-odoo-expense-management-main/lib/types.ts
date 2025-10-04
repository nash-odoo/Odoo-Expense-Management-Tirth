/**
 * Type definitions for the Odoo Expense Management System
 * Defines core data structures for users, companies, expenses, and approval workflows
 */

export type UserRole = "employee" | "manager" | "finance" | "director" | "admin"

export interface User {
  id: string
  email: string
  name: string
  role: UserRole
  companyId: string
  departmentId?: string
  managerId?: string
  createdAt: string
}

export interface Company {
  id: string
  name: string
  currency: string
  createdAt: string
  adminId: string
}

export interface Department {
  id: string
  name: string
  companyId: string
  managerId?: string
  createdAt: string
}

export interface ExpenseCategory {
  id: string
  name: string
  companyId: string
  createdAt: string
}

export interface ApprovalFlow {
  id: string
  name: string
  companyId: string
  steps: ApprovalStep[]
  conditions?: ApprovalCondition[]
}

export interface ApprovalStep {
  id: string
  order: number
  approverRole?: UserRole
  approverId?: string
  requiresAll: boolean
}

export interface ApprovalCondition {
  type: "amount" | "category" | "department"
  operator: "gt" | "lt" | "eq" | "gte" | "lte"
  value: string | number
  flowId: string
}

export interface Expense {
  id: string
  userId: string
  companyId: string
  title: string
  description: string
  amount: number
  currency: string
  categoryId: string
  departmentId?: string
  receiptUrl?: string
  status: "draft" | "pending" | "approved" | "rejected" | "paid"
  submittedAt?: string
  createdAt: string
  approvals: ExpenseApproval[]
}

export interface ExpenseApproval {
  id: string
  expenseId: string
  approverId: string
  status: "pending" | "approved" | "rejected"
  comments?: string
  approvedAt?: string
  order: number
}

export interface AuditLog {
  id: string
  entityType: "expense" | "user" | "company" | "approval"
  entityId: string
  action: string
  userId: string
  timestamp: string
  details: Record<string, any>
}

/**
 * Currency conversion rate for multi-currency support
 */
export interface CurrencyRate {
  from: string
  to: string
  rate: number
  lastUpdated: string
}

/**
 * OCR result from receipt scanning
 */
export interface OCRResult {
  amount?: number
  currency?: string
  date?: string
  merchant?: string
  category?: string
  confidence: number
}
