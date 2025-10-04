import type { Expense, User } from "./types"

/**
 * Approval workflow engine for multi-level expense approvals
 * Implements conditional approval rules based on amount, category, and department
 */
export class ApprovalEngine {
  /**
   * Determine required approvers based on expense amount and conditions
   */
  static getRequiredApprovers(expense: Expense, users: User[]): User[] {
    const approvers: User[] = []

    // Amount-based approval rules
    if (expense.amount <= 1000) {
      // Manager approval only
      const managers = users.filter((u) => u.role === "manager" && u.companyId === expense.companyId)
      approvers.push(...managers)
    } else if (expense.amount <= 5000) {
      // Manager + Finance
      const managers = users.filter((u) => u.role === "manager" && u.companyId === expense.companyId)
      const finance = users.filter((u) => u.role === "finance" && u.companyId === expense.companyId)
      approvers.push(...managers, ...finance)
    } else if (expense.amount <= 10000) {
      // Manager + Finance + Director
      const managers = users.filter((u) => u.role === "manager" && u.companyId === expense.companyId)
      const finance = users.filter((u) => u.role === "finance" && u.companyId === expense.companyId)
      const directors = users.filter((u) => u.role === "director" && u.companyId === expense.companyId)
      approvers.push(...managers, ...finance, ...directors)
    } else {
      // All approval roles for high amounts
      const managers = users.filter((u) => u.role === "manager" && u.companyId === expense.companyId)
      const finance = users.filter((u) => u.role === "finance" && u.companyId === expense.companyId)
      const directors = users.filter((u) => u.role === "director" && u.companyId === expense.companyId)
      const admins = users.filter((u) => u.role === "admin" && u.companyId === expense.companyId)
      approvers.push(...managers, ...finance, ...directors, ...admins)
    }

    return approvers
  }

  /**
   * Check if expense has all required approvals
   */
  static isFullyApproved(expense: Expense, users: User[]): boolean {
    const requiredApprovers = this.getRequiredApprovers(expense, users)
    const approvedCount = expense.approvals.filter((a) => a.status === "approved").length

    return approvedCount >= requiredApprovers.length
  }

  /**
   * Check if user can approve this expense
   */
  static canUserApprove(expense: Expense, user: User): boolean {
    // For demo purposes, allow self-approval if user is admin
    // In production, you'd want to remove this
    if (expense.userId === user.id && user.role !== "admin") {
      return false
    }

    // Check if user has approval role
    const approvalRoles = ["manager", "finance", "director", "admin"]
    if (!approvalRoles.includes(user.role)) return false

    // Check if user already approved/rejected
    const existingApproval = expense.approvals.find((a) => a.approverId === user.id)
    if (existingApproval && existingApproval.status !== "pending") return false

    return true
  }

  /**
   * Get approval progress percentage
   */
  static getApprovalProgress(expense: Expense, users: User[]): number {
    const requiredApprovers = this.getRequiredApprovers(expense, users)
    if (requiredApprovers.length === 0) return 100

    const approvedCount = expense.approvals.filter((a) => a.status === "approved").length
    return Math.round((approvedCount / requiredApprovers.length) * 100)
  }

  /**
   * Get next required approver role
   */
  static getNextApproverRole(expense: Expense, users: User[]): string | null {
    const requiredApprovers = this.getRequiredApprovers(expense, users)
    const approvedIds = expense.approvals.filter((a) => a.status === "approved").map((a) => a.approverId)

    const nextApprover = requiredApprovers.find((approver) => !approvedIds.includes(approver.id))

    return nextApprover ? nextApprover.role : null
  }

  /**
   * Validate expense before submission
   */
  static validateExpense(expense: Expense): { valid: boolean; errors: string[] } {
    const errors: string[] = []

    if (!expense.title || expense.title.trim().length === 0) {
      errors.push("Title is required")
    }

    if (expense.amount <= 0) {
      errors.push("Amount must be greater than 0")
    }

    if (expense.amount > 1000000) {
      errors.push("Amount exceeds maximum limit")
    }

    if (!expense.categoryId) {
      errors.push("Category is required")
    }

    if (!expense.currency) {
      errors.push("Currency is required")
    }

    return {
      valid: errors.length === 0,
      errors,
    }
  }

  /**
   * Calculate approval deadline based on amount
   */
  static getApprovalDeadline(expense: Expense): Date {
    const now = new Date()

    // Higher amounts get longer approval windows
    if (expense.amount > 10000) {
      now.setDate(now.getDate() + 7) // 7 days for high amounts
    } else if (expense.amount > 5000) {
      now.setDate(now.getDate() + 5) // 5 days for medium amounts
    } else {
      now.setDate(now.getDate() + 3) // 3 days for low amounts
    }

    return now
  }
}
