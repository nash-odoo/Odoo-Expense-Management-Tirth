/**
 * React Hook for Data Synchronization
 * Automatically updates components when data changes
 */

import { useState, useEffect, useCallback } from 'react'
import { dataManager, DataEventType } from './data-manager'
import type { User, Company, Expense, ExpenseCategory, Department } from './types-enhanced'

// Hook for syncing users
export function useUsers(companyId?: string) {
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)

  const loadUsers = useCallback(() => {
    const userData = dataManager.getUsers(companyId)
    setUsers(userData)
    setLoading(false)
  }, [companyId])

  useEffect(() => {
    loadUsers()
  }, [loadUsers])

  useEffect(() => {
    const unsubscribeUserCreated = dataManager.subscribe('user_created', (newUser: User) => {
      if (!companyId || newUser.companyId === companyId) {
        setUsers(prev => [...prev, newUser])
      }
    })

    const unsubscribeUserUpdated = dataManager.subscribe('user_updated', (updatedUser: User) => {
      if (!companyId || updatedUser.companyId === companyId) {
        setUsers(prev => prev.map(u => u.id === updatedUser.id ? updatedUser : u))
      }
    })

    const unsubscribeUserDeleted = dataManager.subscribe('user_deleted', ({ userId }: { userId: string }) => {
      setUsers(prev => prev.filter(u => u.id !== userId))
    })

    return () => {
      unsubscribeUserCreated()
      unsubscribeUserUpdated()
      unsubscribeUserDeleted()
    }
  }, [companyId])

  return { users, loading, refetch: loadUsers }
}

// Hook for syncing expenses
export function useExpenses(userId?: string, companyId?: string) {
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [loading, setLoading] = useState(true)

  const loadExpenses = useCallback(() => {
    const expenseData = dataManager.getExpenses(userId, companyId)
    setExpenses(expenseData)
    setLoading(false)
  }, [userId, companyId])

  useEffect(() => {
    loadExpenses()
  }, [loadExpenses])

  useEffect(() => {
    const unsubscribeExpenseCreated = dataManager.subscribe('expense_created', (newExpense: Expense) => {
      const shouldInclude = (!userId || newExpense.userId === userId) && 
                           (!companyId || newExpense.companyId === companyId)
      if (shouldInclude) {
        setExpenses(prev => [...prev, newExpense])
      }
    })

    const unsubscribeExpenseUpdated = dataManager.subscribe('expense_updated', (updatedExpense: Expense) => {
      const shouldInclude = (!userId || updatedExpense.userId === userId) && 
                           (!companyId || updatedExpense.companyId === companyId)
      if (shouldInclude) {
        setExpenses(prev => prev.map(e => e.id === updatedExpense.id ? updatedExpense : e))
      }
    })

    const unsubscribeExpenseDeleted = dataManager.subscribe('expense_deleted', ({ expenseId }: { expenseId: string }) => {
      setExpenses(prev => prev.filter(e => e.id !== expenseId))
    })

    const unsubscribeExpenseApproved = dataManager.subscribe('expense_approved', ({ expense }: { expense: Expense }) => {
      const shouldInclude = (!userId || expense.userId === userId) && 
                           (!companyId || expense.companyId === companyId)
      if (shouldInclude) {
        setExpenses(prev => prev.map(e => e.id === expense.id ? expense : e))
      }
    })

    const unsubscribeExpenseRejected = dataManager.subscribe('expense_rejected', ({ expense }: { expense: Expense }) => {
      const shouldInclude = (!userId || expense.userId === userId) && 
                           (!companyId || expense.companyId === companyId)
      if (shouldInclude) {
        setExpenses(prev => prev.map(e => e.id === expense.id ? expense : e))
      }
    })

    return () => {
      unsubscribeExpenseCreated()
      unsubscribeExpenseUpdated()
      unsubscribeExpenseDeleted()
      unsubscribeExpenseApproved()
      unsubscribeExpenseRejected()
    }
  }, [userId, companyId])

  return { expenses, loading, refetch: loadExpenses }
}

// Hook for syncing categories
export function useCategories(companyId?: string) {
  const [categories, setCategories] = useState<ExpenseCategory[]>([])
  const [loading, setLoading] = useState(true)

  const loadCategories = useCallback(() => {
    const categoryData = dataManager.getCategories(companyId)
    setCategories(categoryData)
    setLoading(false)
  }, [companyId])

  useEffect(() => {
    loadCategories()
  }, [loadCategories])

  useEffect(() => {
    const unsubscribeCategoryCreated = dataManager.subscribe('category_created', (newCategory: ExpenseCategory) => {
      if (!companyId || newCategory.companyId === companyId) {
        setCategories(prev => [...prev, newCategory])
      }
    })

    const unsubscribeCategoryUpdated = dataManager.subscribe('category_updated', (updatedCategory: ExpenseCategory) => {
      if (!companyId || updatedCategory.companyId === companyId) {
        setCategories(prev => prev.map(c => c.id === updatedCategory.id ? updatedCategory : c))
      }
    })

    const unsubscribeCategoryDeleted = dataManager.subscribe('category_deleted', ({ categoryId }: { categoryId: string }) => {
      setCategories(prev => prev.filter(c => c.id !== categoryId))
    })

    return () => {
      unsubscribeCategoryCreated()
      unsubscribeCategoryUpdated()
      unsubscribeCategoryDeleted()
    }
  }, [companyId])

  return { categories, loading, refetch: loadCategories }
}

// Hook for syncing departments
export function useDepartments(companyId?: string) {
  const [departments, setDepartments] = useState<Department[]>([])
  const [loading, setLoading] = useState(true)

  const loadDepartments = useCallback(() => {
    const departmentData = dataManager.getDepartments(companyId)
    setDepartments(departmentData)
    setLoading(false)
  }, [companyId])

  useEffect(() => {
    loadDepartments()
  }, [loadDepartments])

  useEffect(() => {
    const unsubscribeDepartmentCreated = dataManager.subscribe('department_created', (newDepartment: Department) => {
      if (!companyId || newDepartment.companyId === companyId) {
        setDepartments(prev => [...prev, newDepartment])
      }
    })

    const unsubscribeDepartmentUpdated = dataManager.subscribe('department_updated', (updatedDepartment: Department) => {
      if (!companyId || updatedDepartment.companyId === companyId) {
        setDepartments(prev => prev.map(d => d.id === updatedDepartment.id ? updatedDepartment : d))
      }
    })

    const unsubscribeDepartmentDeleted = dataManager.subscribe('department_deleted', ({ departmentId }: { departmentId: string }) => {
      setDepartments(prev => prev.filter(d => d.id !== departmentId))
    })

    return () => {
      unsubscribeDepartmentCreated()
      unsubscribeDepartmentUpdated()
      unsubscribeDepartmentDeleted()
    }
  }, [companyId])

  return { departments, loading, refetch: loadDepartments }
}

// Hook for syncing pending expenses (for approvals)
export function usePendingExpenses(companyId?: string) {
  const { expenses, loading } = useExpenses(undefined, companyId)
  const [pendingExpenses, setPendingExpenses] = useState<Expense[]>([])

  useEffect(() => {
    const pending = expenses.filter(e => e.status === 'pending')
    setPendingExpenses(pending)
  }, [expenses])

  return { pendingExpenses, loading }
}

// Hook for syncing user's own expenses
export function useUserExpenses(userId?: string) {
  return useExpenses(userId)
}

// Hook for syncing company expenses (for admins/managers)
export function useCompanyExpenses(companyId?: string) {
  return useExpenses(undefined, companyId)
}

// Generic hook for any data event
export function useDataEvent(eventType: DataEventType, callback: (data: any) => void) {
  useEffect(() => {
    const unsubscribe = dataManager.subscribe(eventType, callback)
    return unsubscribe
  }, [eventType, callback])
}

// Hook for real-time stats
export function useExpenseStats(userId?: string, companyId?: string) {
  const { expenses, loading } = useExpenses(userId, companyId)
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    approved: 0,
    rejected: 0,
    totalAmount: 0
  })

  useEffect(() => {
    const total = expenses.length
    const pending = expenses.filter(e => e.status === 'pending').length
    const approved = expenses.filter(e => e.status === 'approved' || e.status === 'paid').length
    const rejected = expenses.filter(e => e.status === 'rejected').length
    const totalAmount = expenses.reduce((sum, e) => sum + e.amount, 0)

    setStats({ total, pending, approved, rejected, totalAmount })
  }, [expenses])

  return { stats, loading }
}
