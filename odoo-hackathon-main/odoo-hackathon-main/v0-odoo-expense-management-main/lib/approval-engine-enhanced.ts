import type { 
  Expense, 
  User, 
  ApprovalFlow, 
  ApprovalStep, 
  ApprovalCondition,
  ExpenseApproval 
} from "./types-enhanced"

/**
 * Enhanced Approval Engine with Conditional Flows
 * Supports percentage rules, specific approver rules, and hybrid rules
 */
export class EnhancedApprovalEngine {
  
  /**
   * Get required approvers based on manager relationship and approval flow
   */
  static getRequiredApprovers(expense: Expense, users: User[], approvalFlow: ApprovalFlow): User[] {
    const approvers: User[] = []
    
    // First, check if employee's manager should approve (if isManagerApprover is true)
    const employee = users.find(u => u.id === expense.userId)
    if (employee?.managerId && employee.isManagerApprover) {
      const manager = users.find(u => u.id === employee.managerId)
      if (manager) {
        approvers.push(manager)
      }
    }
    
    // Then add approvers from the approval flow steps
    const sortedSteps = approvalFlow.steps.sort((a, b) => a.order - b.order)
    
    for (const step of sortedSteps) {
      if (step.approverId) {
        const approver = users.find(u => u.id === step.approverId)
        if (approver && !approvers.find(a => a.id === approver.id)) {
          approvers.push(approver)
        }
      } else if (step.approverRole) {
        const roleApprovers = users.filter(u => 
          u.role === step.approverRole && 
          u.companyId === expense.companyId &&
          !approvers.find(a => a.id === u.id)
        )
        approvers.push(...roleApprovers)
      }
    }
    
    return approvers
  }

  /**
   * Check if expense meets conditional approval criteria
   */
  static checkConditionalApproval(expense: Expense, approvals: ExpenseApproval[], conditions: ApprovalCondition[]): boolean {
    for (const condition of conditions) {
      switch (condition.type) {
        case 'percentage':
          if (this.checkPercentageRule(approvals, condition.percentage || 0)) {
            return true
          }
          break
          
        case 'specific_approver':
          if (this.checkSpecificApproverRule(approvals, condition.specificApproverId || '')) {
            return true
          }
          break
          
        case 'hybrid':
          if (this.checkHybridRule(approvals, condition.hybridPercentage || 0, condition.hybridApproverId || '')) {
            return true
          }
          break
      }
    }
    
    return false
  }

  /**
   * Check percentage-based approval rule
   */
  private static checkPercentageRule(approvals: ExpenseApproval[], requiredPercentage: number): boolean {
    const totalApprovers = approvals.length
    const approvedCount = approvals.filter(a => a.status === 'approved').length
    
    if (totalApprovers === 0) return false
    
    const approvalPercentage = (approvedCount / totalApprovers) * 100
    return approvalPercentage >= requiredPercentage
  }

  /**
   * Check specific approver rule
   */
  private static checkSpecificApproverRule(approvals: ExpenseApproval[], specificApproverId: string): boolean {
    return approvals.some(a => 
      a.approverId === specificApproverId && a.status === 'approved'
    )
  }

  /**
   * Check hybrid rule (percentage OR specific approver)
   */
  private static checkHybridRule(approvals: ExpenseApproval[], percentage: number, approverId: string): boolean {
    return this.checkPercentageRule(approvals, percentage) || 
           this.checkSpecificApproverRule(approvals, approverId)
  }

  /**
   * Check if expense is fully approved based on flow and conditions
   */
  static isFullyApproved(expense: Expense, users: User[], approvalFlow: ApprovalFlow): boolean {
    const requiredApprovers = this.getRequiredApprovers(expense, users, approvalFlow)
    const approvals = expense.approvals
    
    // Check if all required approvers have approved
    const allRequiredApproved = requiredApprovers.every(approver => 
      approvals.some(a => a.approverId === approver.id && a.status === 'approved')
    )
    
    if (!allRequiredApproved) return false
    
    // Check conditional approval rules
    if (approvalFlow.conditions && approvalFlow.conditions.length > 0) {
      return this.checkConditionalApproval(expense, approvals, approvalFlow.conditions)
    }
    
    return true
  }

  /**
   * Check if user can approve this expense
   */
  static canUserApprove(expense: Expense, user: User, approvalFlow: ApprovalFlow): boolean {
    // Can't approve own expenses
    if (expense.userId === user.id) return false
    
    // Check if user has approval role
    const approvalRoles = ["manager", "admin"]
    if (!approvalRoles.includes(user.role)) return false
    
    // Check if user is in the approval flow
    const requiredApprovers = this.getRequiredApprovers(expense, [user], approvalFlow)
    if (!requiredApprovers.find(a => a.id === user.id)) return false
    
    // Check if user already approved/rejected
    const existingApproval = expense.approvals.find((a) => a.approverId === user.id)
    if (existingApproval && existingApproval.status !== "pending") return false
    
    return true
  }

  /**
   * Get next approver in sequence
   */
  static getNextApprover(expense: Expense, users: User[], approvalFlow: ApprovalFlow): User | null {
    const requiredApprovers = this.getRequiredApprovers(expense, users, approvalFlow)
    const sortedSteps = approvalFlow.steps.sort((a, b) => a.order - b.order)
    
    for (const step of sortedSteps) {
      const approver = requiredApprovers.find(a => 
        (step.approverId && a.id === step.approverId) ||
        (step.approverRole && a.role === step.approverRole)
      )
      
      if (approver) {
        const hasApproved = expense.approvals.some(a => 
          a.approverId === approver.id && a.status === 'approved'
        )
        
        if (!hasApproved) {
          return approver
        }
      }
    }
    
    return null
  }

  /**
   * Get approval progress percentage
   */
  static getApprovalProgress(expense: Expense, users: User[], approvalFlow: ApprovalFlow): number {
    const requiredApprovers = this.getRequiredApprovers(expense, users, approvalFlow)
    if (requiredApprovers.length === 0) return 100
    
    const approvedCount = expense.approvals.filter((a) => a.status === "approved").length
    return Math.round((approvedCount / requiredApprovers.length) * 100)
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
    
    if (!expense.expenseDate) {
      errors.push("Expense date is required")
    }
    
    return {
      valid: errors.length === 0,
      errors,
    }
  }

  /**
   * Create default approval flow for a company
   */
  static createDefaultApprovalFlow(companyId: string): ApprovalFlow {
    return {
      id: `flow_${Date.now()}`,
      name: "Default Approval Flow",
      companyId,
      steps: [
        {
          id: `step_1_${Date.now()}`,
          flowId: `flow_${Date.now()}`,
          order: 1,
          approverRole: "manager",
          isRequired: true,
          canEscalate: true
        }
      ],
      conditions: [],
      isActive: true
    }
  }

  /**
   * Check if expense needs escalation
   */
  static needsEscalation(expense: Expense, escalationHours: number): boolean {
    if (!expense.submittedAt) return false
    
    const submittedDate = new Date(expense.submittedAt)
    const now = new Date()
    const hoursDiff = (now.getTime() - submittedDate.getTime()) / (1000 * 60 * 60)
    
    return hoursDiff >= escalationHours && expense.status === 'pending'
  }

  /**
   * Get approval statistics for analytics
   */
  static getApprovalStats(expenses: Expense[], users: User[], approvalFlow: ApprovalFlow) {
    const stats = {
      total: expenses.length,
      pending: 0,
      approved: 0,
      rejected: 0,
      averageApprovalTime: 0,
      escalationCount: 0
    }
    
    let totalApprovalTime = 0
    let approvedCount = 0
    
    for (const expense of expenses) {
      switch (expense.status) {
        case 'pending':
          stats.pending++
          break
        case 'approved':
        case 'paid':
          stats.approved++
          approvedCount++
          if (expense.submittedAt) {
            const submittedDate = new Date(expense.submittedAt)
            const approvedDate = new Date()
            totalApprovalTime += approvedDate.getTime() - submittedDate.getTime()
          }
          break
        case 'rejected':
          stats.rejected++
          break
      }
      
      // Check for escalation
      if (this.needsEscalation(expense, 24)) { // 24 hours escalation
        stats.escalationCount++
      }
    }
    
    if (approvedCount > 0) {
      stats.averageApprovalTime = totalApprovalTime / approvedCount / (1000 * 60 * 60) // Convert to hours
    }
    
    return stats
  }
}
