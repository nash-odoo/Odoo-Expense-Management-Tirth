import { supabase, supabaseAdmin } from './supabase'
import type { 
  User, 
  Company, 
  Department, 
  ExpenseCategory, 
  Expense, 
  ExpenseApproval, 
  AuditLog 
} from './types-enhanced'

// User operations
export const userService = {
  async createUser(userData: Omit<User, 'id' | 'createdAt'>) {
    const { data, error } = await supabaseAdmin
      .from('users')
      .insert([{
        ...userData,
        created_at: new Date().toISOString()
      }])
      .select()
      .single()
    
    if (error) throw error
    return data
  },

  async getUserById(id: string) {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', id)
      .single()
    
    if (error) throw error
    return data
  },

  async getUsersByCompany(companyId: string) {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('company_id', companyId)
      .order('created_at', { ascending: false })
    
    if (error) throw error
    return data
  },

  async updateUser(id: string, updates: Partial<User>) {
    const { data, error } = await supabase
      .from('users')
      .update(updates)
      .eq('id', id)
      .select()
      .single()
    
    if (error) throw error
    return data
  },

  async deleteUser(id: string) {
    const { error } = await supabaseAdmin
      .from('users')
      .delete()
      .eq('id', id)
    
    if (error) throw error
  }
}

// Company operations
export const companyService = {
  async createCompany(companyData: Omit<Company, 'id' | 'createdAt'>) {
    const { data, error } = await supabaseAdmin
      .from('companies')
      .insert([{
        ...companyData,
        created_at: new Date().toISOString()
      }])
      .select()
      .single()
    
    if (error) throw error
    return data
  },

  async getCompanyById(id: string) {
    const { data, error } = await supabase
      .from('companies')
      .select('*')
      .eq('id', id)
      .single()
    
    if (error) throw error
    return data
  },

  async updateCompany(id: string, updates: Partial<Company>) {
    const { data, error } = await supabase
      .from('companies')
      .update(updates)
      .eq('id', id)
      .select()
      .single()
    
    if (error) throw error
    return data
  }
}

// Department operations
export const departmentService = {
  async createDepartment(departmentData: Omit<Department, 'id'>) {
    const { data, error } = await supabase
      .from('departments')
      .insert([departmentData])
      .select()
      .single()
    
    if (error) throw error
    return data
  },

  async getDepartmentsByCompany(companyId: string) {
    const { data, error } = await supabase
      .from('departments')
      .select('*')
      .eq('company_id', companyId)
      .order('name')
    
    if (error) throw error
    return data
  },

  async updateDepartment(id: string, updates: Partial<Department>) {
    const { data, error } = await supabase
      .from('departments')
      .update(updates)
      .eq('id', id)
      .select()
      .single()
    
    if (error) throw error
    return data
  },

  async deleteDepartment(id: string) {
    const { error } = await supabase
      .from('departments')
      .delete()
      .eq('id', id)
    
    if (error) throw error
  }
}

// Category operations
export const categoryService = {
  async createCategory(categoryData: Omit<ExpenseCategory, 'id'>) {
    const { data, error } = await supabase
      .from('expense_categories')
      .insert([categoryData])
      .select()
      .single()
    
    if (error) throw error
    return data
  },

  async getCategoriesByCompany(companyId: string) {
    const { data, error } = await supabase
      .from('expense_categories')
      .select('*')
      .eq('company_id', companyId)
      .order('name')
    
    if (error) throw error
    return data
  },

  async updateCategory(id: string, updates: Partial<ExpenseCategory>) {
    const { data, error } = await supabase
      .from('expense_categories')
      .update(updates)
      .eq('id', id)
      .select()
      .single()
    
    if (error) throw error
    return data
  },

  async deleteCategory(id: string) {
    const { error } = await supabase
      .from('expense_categories')
      .delete()
      .eq('id', id)
    
    if (error) throw error
  }
}

// Expense operations
export const expenseService = {
  async createExpense(expenseData: Omit<Expense, 'id' | 'createdAt' | 'approvals'>) {
    const { data, error } = await supabase
      .from('expenses')
      .insert([{
        ...expenseData,
        created_at: new Date().toISOString()
      }])
      .select()
      .single()
    
    if (error) throw error
    return data
  },

  async getExpensesByUser(userId: string) {
    const { data, error } = await supabase
      .from('expenses')
      .select(`
        *,
        expense_approvals (*)
      `)
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
    
    if (error) throw error
    return data
  },

  async getExpensesByCompany(companyId: string) {
    const { data, error } = await supabase
      .from('expenses')
      .select(`
        *,
        expense_approvals (*)
      `)
      .eq('company_id', companyId)
      .order('created_at', { ascending: false })
    
    if (error) throw error
    return data
  },

  async getPendingExpensesForApproval(approverId: string) {
    const { data, error } = await supabase
      .from('expenses')
      .select(`
        *,
        expense_approvals (*)
      `)
      .eq('status', 'pending')
      .order('created_at', { ascending: false })
    
    if (error) throw error
    return data
  },

  async updateExpense(id: string, updates: Partial<Expense>) {
    const { data, error } = await supabase
      .from('expenses')
      .update(updates)
      .eq('id', id)
      .select()
      .single()
    
    if (error) throw error
    return data
  },

  async deleteExpense(id: string) {
    const { error } = await supabase
      .from('expenses')
      .delete()
      .eq('id', id)
    
    if (error) throw error
  }
}

// Approval operations
export const approvalService = {
  async createApproval(approvalData: Omit<ExpenseApproval, 'id' | 'createdAt'>) {
    const { data, error } = await supabase
      .from('expense_approvals')
      .insert([{
        ...approvalData,
        created_at: new Date().toISOString()
      }])
      .select()
      .single()
    
    if (error) throw error
    return data
  },

  async updateApproval(id: string, updates: Partial<ExpenseApproval>) {
    const { data, error } = await supabase
      .from('expense_approvals')
      .update(updates)
      .eq('id', id)
      .select()
      .single()
    
    if (error) throw error
    return data
  },

  async getApprovalsByExpense(expenseId: string) {
    const { data, error } = await supabase
      .from('expense_approvals')
      .select('*')
      .eq('expense_id', expenseId)
      .order('order_index')
    
    if (error) throw error
    return data
  }
}

// Audit log operations
export const auditService = {
  async createAuditLog(auditData: Omit<AuditLog, 'id' | 'timestamp'>) {
    const { data, error } = await supabase
      .from('audit_logs')
      .insert([{
        ...auditData,
        timestamp: new Date().toISOString()
      }])
      .select()
      .single()
    
    if (error) throw error
    return data
  },

  async getAuditLogsByEntity(entityType: string, entityId: string) {
    const { data, error } = await supabase
      .from('audit_logs')
      .select('*')
      .eq('entity_type', entityType)
      .eq('entity_id', entityId)
      .order('timestamp', { ascending: false })
    
    if (error) throw error
    return data
  }
}
