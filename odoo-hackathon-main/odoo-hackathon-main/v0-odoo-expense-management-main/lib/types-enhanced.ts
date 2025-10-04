/**
 * Enhanced Type Definitions for Expense Management System
 * Based on detailed requirements for conditional approval flows
 */

export type UserRole = "employee" | "manager" | "admin"

export interface User {
  id: string
  email: string
  name: string
  role: UserRole
  companyId: string
  departmentId?: string
  managerId?: string
  isManagerApprover?: boolean // New field for manager approval requirement
  createdAt: string
}

export interface Company {
  id: string
  name: string
  currency: string
  country: string
  createdAt: string
  adminId: string
}

export interface Department {
  id: string
  name: string
  companyId: string
  managerId?: string
}

export interface ExpenseCategory {
  id: string
  name: string
  companyId: string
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
  expenseDate: string // Date when expense was incurred
  merchantName?: string // From OCR
  expenseLines?: ExpenseLine[] // Multiple line items
}

export interface ExpenseLine {
  id: string
  expenseId: string
  description: string
  amount: number
  categoryId: string
  date: string
}

export interface ExpenseApproval {
  id: string
  expenseId: string
  approverId: string
  status: "pending" | "approved" | "rejected"
  comments?: string
  approvedAt?: string
  order: number
  stepId: string // Reference to approval step
}

export interface ApprovalFlow {
  id: string
  name: string
  companyId: string
  steps: ApprovalStep[]
  conditions?: ApprovalCondition[]
  isActive: boolean
}

export interface ApprovalStep {
  id: string
  flowId: string
  order: number
  approverRole?: UserRole
  approverId?: string
  isRequired: boolean
  canEscalate: boolean
}

export interface ApprovalCondition {
  id: string
  flowId: string
  type: "percentage" | "specific_approver" | "hybrid"
  percentage?: number // For percentage rule
  specificApproverId?: string // For specific approver rule
  hybridPercentage?: number // For hybrid rule
  hybridApproverId?: string // For hybrid rule
}

export interface ApprovalRule {
  id: string
  companyId: string
  name: string
  conditions: ApprovalCondition[]
  isActive: boolean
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

export interface CurrencyRate {
  from: string
  to: string
  rate: number
  lastUpdated: string
}

export interface Country {
  name: string
  currencies: Record<string, {
    name: string
    symbol: string
  }>
}

export interface OCRResult {
  amount?: number
  currency?: string
  date?: string
  merchant?: string
  category?: string
  confidence: number
  expenseLines?: {
    description: string
    amount: number
    date: string
  }[]
}

export interface ApprovalWorkflowConfig {
  id: string
  companyId: string
  name: string
  steps: ApprovalStep[]
  conditions: ApprovalCondition[]
  isActive: boolean
}

// New interfaces for enhanced features
export interface ExpenseTemplate {
  id: string
  name: string
  companyId: string
  categoryId: string
  defaultAmount?: number
  description?: string
  isActive: boolean
}

export interface NotificationSettings {
  id: string
  userId: string
  emailNotifications: boolean
  pushNotifications: boolean
  approvalReminders: boolean
  statusUpdates: boolean
}

export interface EscalationRule {
  id: string
  companyId: string
  name: string
  triggerAfterHours: number
  escalateToRole: UserRole
  escalateToUserId?: string
  isActive: boolean
}

// API Response types
export interface RestCountriesResponse {
  name: {
    common: string
    official: string
  }
  currencies: Record<string, {
    name: string
    symbol: string
  }>
}

export interface ExchangeRateResponse {
  base: string
  date: string
  rates: Record<string, number>
}
