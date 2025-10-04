/**
 * Centralized Data Manager
 * Ensures all components stay synchronized when data changes
 */

import type { User, Company, Expense, ExpenseCategory, Department, ExpenseApproval } from './types-enhanced'

// Event types for data synchronization
export type DataEventType = 
  | 'user_created' 
  | 'user_updated' 
  | 'user_deleted'
  | 'expense_created' 
  | 'expense_updated' 
  | 'expense_deleted'
  | 'expense_approved'
  | 'expense_rejected'
  | 'category_created'
  | 'category_updated' 
  | 'category_deleted'
  | 'department_created'
  | 'department_updated'
  | 'department_deleted'

export interface DataEvent {
  type: DataEventType
  data: any
  timestamp: number
}

class DataManager {
  private listeners: Map<DataEventType, Set<(data: any) => void>> = new Map()
  private localStorageKeys = {
    users: 'users',
    companies: 'companies', 
    expenses: 'expenses',
    categories: 'categories',
    departments: 'departments',
    approvals: 'expense_approvals',
    auditLogs: 'auditLogs'
  }

  constructor() {
    // Initialize event listeners map
    const eventTypes: DataEventType[] = [
      'user_created', 'user_updated', 'user_deleted',
      'expense_created', 'expense_updated', 'expense_deleted', 'expense_approved', 'expense_rejected',
      'category_created', 'category_updated', 'category_deleted',
      'department_created', 'department_updated', 'department_deleted'
    ]
    
    eventTypes.forEach(type => {
      this.listeners.set(type, new Set())
    })
  }

  // Event subscription
  subscribe(eventType: DataEventType, callback: (data: any) => void) {
    const listeners = this.listeners.get(eventType)
    if (listeners) {
      listeners.add(callback)
    }
    return () => {
      listeners?.delete(callback)
    }
  }

  // Emit events to notify all subscribers
  private emit(eventType: DataEventType, data: any) {
    const listeners = this.listeners.get(eventType)
    if (listeners) {
      listeners.forEach(callback => {
        try {
          callback(data)
        } catch (error) {
          console.error(`Error in data event listener for ${eventType}:`, error)
        }
      })
    }
  }

  // Generic data operations
  private getData<T>(key: string): T[] {
    try {
      const data = localStorage.getItem(key)
      return data ? JSON.parse(data) : []
    } catch (error) {
      console.error(`Error reading ${key} from localStorage:`, error)
      return []
    }
  }

  private setData<T>(key: string, data: T[]) {
    try {
      localStorage.setItem(key, JSON.stringify(data))
    } catch (error) {
      console.error(`Error writing ${key} to localStorage:`, error)
    }
  }

  // User operations
  async createUser(userData: Omit<User, 'id' | 'createdAt'>): Promise<User> {
    const users = this.getData<User>(this.localStorageKeys.users)
    const newUser: User = {
      id: `user_${Date.now()}`,
      ...userData,
      createdAt: new Date().toISOString()
    }
    
    users.push(newUser)
    this.setData(this.localStorageKeys.users, users)
    
    // Emit event
    this.emit('user_created', newUser)
    
    // Create audit log
    this.createAuditLog('user', newUser.id, 'created', newUser)
    
    return newUser
  }

  async updateUser(userId: string, updates: Partial<User>): Promise<User> {
    const users = this.getData<User>(this.localStorageKeys.users)
    const userIndex = users.findIndex(u => u.id === userId)
    
    if (userIndex === -1) {
      throw new Error('User not found')
    }
    
    const updatedUser = { ...users[userIndex], ...updates }
    users[userIndex] = updatedUser
    this.setData(this.localStorageKeys.users, users)
    
    // Emit event
    this.emit('user_updated', updatedUser)
    
    // Create audit log
    this.createAuditLog('user', userId, 'updated', updates)
    
    return updatedUser
  }

  async deleteUser(userId: string): Promise<void> {
    const users = this.getData<User>(this.localStorageKeys.users)
    const filteredUsers = users.filter(u => u.id !== userId)
    this.setData(this.localStorageKeys.users, filteredUsers)
    
    // Emit event
    this.emit('user_deleted', { userId })
    
    // Create audit log
    this.createAuditLog('user', userId, 'deleted', { userId })
  }

  // Expense operations
  async createExpense(expenseData: Omit<Expense, 'id' | 'createdAt' | 'approvals'>): Promise<Expense> {
    const expenses = this.getData<Expense>(this.localStorageKeys.expenses)
    const newExpense: Expense = {
      id: `exp_${Date.now()}`,
      ...expenseData,
      createdAt: new Date().toISOString(),
      approvals: []
    }
    
    expenses.push(newExpense)
    this.setData(this.localStorageKeys.expenses, expenses)
    
    // Emit event
    this.emit('expense_created', newExpense)
    
    // Create audit log
    this.createAuditLog('expense', newExpense.id, 'created', newExpense)
    
    return newExpense
  }

  async updateExpense(expenseId: string, updates: Partial<Expense>): Promise<Expense> {
    const expenses = this.getData<Expense>(this.localStorageKeys.expenses)
    const expenseIndex = expenses.findIndex(e => e.id === expenseId)
    
    if (expenseIndex === -1) {
      throw new Error('Expense not found')
    }
    
    const updatedExpense = { ...expenses[expenseIndex], ...updates }
    expenses[expenseIndex] = updatedExpense
    this.setData(this.localStorageKeys.expenses, expenses)
    
    // Emit event
    this.emit('expense_updated', updatedExpense)
    
    // Create audit log
    this.createAuditLog('expense', expenseId, 'updated', updates)
    
    return updatedExpense
  }

  async deleteExpense(expenseId: string): Promise<void> {
    const expenses = this.getData<Expense>(this.localStorageKeys.expenses)
    const filteredExpenses = expenses.filter(e => e.id !== expenseId)
    this.setData(this.localStorageKeys.expenses, filteredExpenses)
    
    // Emit event
    this.emit('expense_deleted', { expenseId })
    
    // Create audit log
    this.createAuditLog('expense', expenseId, 'deleted', { expenseId })
  }

  async approveExpense(expenseId: string, approverId: string, comments?: string): Promise<void> {
    const expenses = this.getData<Expense>(this.localStorageKeys.expenses)
    const expenseIndex = expenses.findIndex(e => e.id === expenseId)
    
    if (expenseIndex === -1) {
      throw new Error('Expense not found')
    }
    
    const expense = expenses[expenseIndex]
    const approval: ExpenseApproval = {
      id: `approval_${Date.now()}`,
      expenseId,
      approverId,
      status: 'approved',
      comments,
      approvedAt: new Date().toISOString(),
      createdAt: new Date().toISOString()
    }
    
    expense.approvals.push(approval)
    expenses[expenseIndex] = expense
    this.setData(this.localStorageKeys.expenses, expenses)
    
    // Emit event
    this.emit('expense_approved', { expense, approval })
    
    // Create audit log
    this.createAuditLog('expense', expenseId, 'approved', { approverId, comments })
  }

  async rejectExpense(expenseId: string, approverId: string, comments: string): Promise<void> {
    const expenses = this.getData<Expense>(this.localStorageKeys.expenses)
    const expenseIndex = expenses.findIndex(e => e.id === expenseId)
    
    if (expenseIndex === -1) {
      throw new Error('Expense not found')
    }
    
    const expense = expenses[expenseIndex]
    const approval: ExpenseApproval = {
      id: `approval_${Date.now()}`,
      expenseId,
      approverId,
      status: 'rejected',
      comments,
      approvedAt: new Date().toISOString(),
      createdAt: new Date().toISOString()
    }
    
    expense.approvals.push(approval)
    expense.status = 'rejected'
    expenses[expenseIndex] = expense
    this.setData(this.localStorageKeys.expenses, expenses)
    
    // Emit event
    this.emit('expense_rejected', { expense, approval })
    
    // Create audit log
    this.createAuditLog('expense', expenseId, 'rejected', { approverId, comments })
  }

  // Category operations
  async createCategory(categoryData: Omit<ExpenseCategory, 'id' | 'createdAt'>): Promise<ExpenseCategory> {
    const categories = this.getData<ExpenseCategory>(this.localStorageKeys.categories)
    const newCategory: ExpenseCategory = {
      id: `cat_${Date.now()}`,
      ...categoryData,
      createdAt: new Date().toISOString()
    }
    
    categories.push(newCategory)
    this.setData(this.localStorageKeys.categories, categories)
    
    // Emit event
    this.emit('category_created', newCategory)
    
    // Create audit log
    this.createAuditLog('category', newCategory.id, 'created', newCategory)
    
    return newCategory
  }

  async updateCategory(categoryId: string, updates: Partial<ExpenseCategory>): Promise<ExpenseCategory> {
    const categories = this.getData<ExpenseCategory>(this.localStorageKeys.categories)
    const categoryIndex = categories.findIndex(c => c.id === categoryId)
    
    if (categoryIndex === -1) {
      throw new Error('Category not found')
    }
    
    const updatedCategory = { ...categories[categoryIndex], ...updates }
    categories[categoryIndex] = updatedCategory
    this.setData(this.localStorageKeys.categories, categories)
    
    // Emit event
    this.emit('category_updated', updatedCategory)
    
    // Create audit log
    this.createAuditLog('category', categoryId, 'updated', updates)
    
    return updatedCategory
  }

  async deleteCategory(categoryId: string): Promise<void> {
    const categories = this.getData<ExpenseCategory>(this.localStorageKeys.categories)
    const filteredCategories = categories.filter(c => c.id !== categoryId)
    this.setData(this.localStorageKeys.categories, filteredCategories)
    
    // Emit event
    this.emit('category_deleted', { categoryId })
    
    // Create audit log
    this.createAuditLog('category', categoryId, 'deleted', { categoryId })
  }

  // Department operations
  async createDepartment(departmentData: Omit<Department, 'id' | 'createdAt'>): Promise<Department> {
    const departments = this.getData<Department>(this.localStorageKeys.departments)
    const newDepartment: Department = {
      id: `dept_${Date.now()}`,
      ...departmentData,
      createdAt: new Date().toISOString()
    }
    
    departments.push(newDepartment)
    this.setData(this.localStorageKeys.departments, departments)
    
    // Emit event
    this.emit('department_created', newDepartment)
    
    // Create audit log
    this.createAuditLog('department', newDepartment.id, 'created', newDepartment)
    
    return newDepartment
  }

  async updateDepartment(departmentId: string, updates: Partial<Department>): Promise<Department> {
    const departments = this.getData<Department>(this.localStorageKeys.departments)
    const departmentIndex = departments.findIndex(d => d.id === departmentId)
    
    if (departmentIndex === -1) {
      throw new Error('Department not found')
    }
    
    const updatedDepartment = { ...departments[departmentIndex], ...updates }
    departments[departmentIndex] = updatedDepartment
    this.setData(this.localStorageKeys.departments, departments)
    
    // Emit event
    this.emit('department_updated', updatedDepartment)
    
    // Create audit log
    this.createAuditLog('department', departmentId, 'updated', updates)
    
    return updatedDepartment
  }

  async deleteDepartment(departmentId: string): Promise<void> {
    const departments = this.getData<Department>(this.localStorageKeys.departments)
    const filteredDepartments = departments.filter(d => d.id !== departmentId)
    this.setData(this.localStorageKeys.departments, filteredDepartments)
    
    // Emit event
    this.emit('department_deleted', { departmentId })
    
    // Create audit log
    this.createAuditLog('department', departmentId, 'deleted', { departmentId })
  }

  // Data retrieval methods
  getUsers(companyId?: string): User[] {
    const users = this.getData<User>(this.localStorageKeys.users)
    return companyId ? users.filter(u => u.companyId === companyId) : users
  }

  getExpenses(userId?: string, companyId?: string): Expense[] {
    const expenses = this.getData<Expense>(this.localStorageKeys.expenses)
    return expenses.filter(e => {
      if (userId && e.userId !== userId) return false
      if (companyId && e.companyId !== companyId) return false
      return true
    })
  }

  getCategories(companyId?: string): ExpenseCategory[] {
    const categories = this.getData<ExpenseCategory>(this.localStorageKeys.categories)
    return companyId ? categories.filter(c => c.companyId === companyId) : categories
  }

  getDepartments(companyId?: string): Department[] {
    const departments = this.getData<Department>(this.localStorageKeys.departments)
    return companyId ? departments.filter(d => d.companyId === companyId) : departments
  }

  // Audit logging
  private createAuditLog(entityType: string, entityId: string, action: string, details: any) {
    const auditLogs = this.getData<any>(this.localStorageKeys.auditLogs)
    const auditLog = {
      id: `audit_${Date.now()}`,
      entityType,
      entityId,
      action,
      timestamp: new Date().toISOString(),
      details
    }
    
    auditLogs.push(auditLog)
    this.setData(this.localStorageKeys.auditLogs, auditLogs)
  }

  // Clear all data (for testing/reset)
  clearAllData() {
    Object.values(this.localStorageKeys).forEach(key => {
      localStorage.removeItem(key)
    })
  }
}

// Export singleton instance
export const dataManager = new DataManager()

// Export types for use in components
export type { DataEventType, DataEvent }
