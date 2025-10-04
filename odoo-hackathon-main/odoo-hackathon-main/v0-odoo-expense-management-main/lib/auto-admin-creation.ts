/**
 * Auto Admin Creation System
 * Creates admin user automatically when company is created
 */

import type { User, Company } from "./types-enhanced"

export interface AutoAdminCreationData {
  companyName: string
  companyLocation: string
  companyCurrency: string
  adminEmail: string
  adminName: string
  adminPassword: string
}

/**
 * Create company and admin user automatically
 */
export function createCompanyWithAdmin(data: AutoAdminCreationData): {
  company: Company
  admin: User
} {
  const companyId = `company_${Date.now()}`
  const adminId = `admin_${Date.now()}`

  // Create company
  const company: Company = {
    id: companyId,
    name: data.companyName,
    currency: data.companyCurrency,
    country: data.companyLocation,
    createdAt: new Date().toISOString(),
    adminId: adminId
  }

  // Create admin user
  const admin: User = {
    id: adminId,
    email: data.adminEmail,
    name: data.adminName,
    role: 'admin',
    companyId: companyId,
    departmentId: undefined,
    managerId: undefined,
    isManagerApprover: false,
    createdAt: new Date().toISOString()
  }

  return { company, admin }
}

/**
 * Save company and admin to localStorage
 */
export function saveCompanyAndAdmin(company: Company, admin: User, adminPassword: string): void {
  try {
    // Save company
    const companiesData = localStorage.getItem('companies')
    const companies: Company[] = companiesData ? JSON.parse(companiesData) : []
    companies.push(company)
    localStorage.setItem('companies', JSON.stringify(companies))

    // Save admin user
    const usersData = localStorage.getItem('users')
    const users: User[] = usersData ? JSON.parse(usersData) : []
    users.push(admin)
    localStorage.setItem('users', JSON.stringify(users))

    // Save admin password
    const passwordsData = localStorage.getItem('userPasswords')
    const passwords: Record<string, string> = passwordsData ? JSON.parse(passwordsData) : {}
    passwords[admin.id] = adminPassword
    localStorage.setItem('userPasswords', JSON.stringify(passwords))

    // Create default categories for the company
    const categories = [
      { id: `cat_${Date.now()}_1`, name: 'Meals', companyId: company.id },
      { id: `cat_${Date.now()}_2`, name: 'Transportation', companyId: company.id },
      { id: `cat_${Date.now()}_3`, name: 'Accommodation', companyId: company.id },
      { id: `cat_${Date.now()}_4`, name: 'Office Supplies', companyId: company.id },
      { id: `cat_${Date.now()}_5`, name: 'Travel', companyId: company.id },
      { id: `cat_${Date.now()}_6`, name: 'Entertainment', companyId: company.id },
      { id: `cat_${Date.now()}_7`, name: 'Training', companyId: company.id },
      { id: `cat_${Date.now()}_8`, name: 'Equipment', companyId: company.id }
    ]

    const categoriesData = localStorage.getItem('categories')
    const allCategories = categoriesData ? JSON.parse(categoriesData) : []
    allCategories.push(...categories)
    localStorage.setItem('categories', JSON.stringify(allCategories))

    // Create default departments for the company
    const departments = [
      { id: `dept_${Date.now()}_1`, name: 'Engineering', companyId: company.id },
      { id: `dept_${Date.now()}_2`, name: 'Sales', companyId: company.id },
      { id: `dept_${Date.now()}_3`, name: 'Marketing', companyId: company.id },
      { id: `dept_${Date.now()}_4`, name: 'HR', companyId: company.id },
      { id: `dept_${Date.now()}_5`, name: 'Finance', companyId: company.id },
      { id: `dept_${Date.now()}_6`, name: 'Operations', companyId: company.id },
      { id: `dept_${Date.now()}_7`, name: 'Customer Support', companyId: company.id }
    ]

    const departmentsData = localStorage.getItem('departments')
    const allDepartments = departmentsData ? JSON.parse(departmentsData) : []
    allDepartments.push(...departments)
    localStorage.setItem('departments', JSON.stringify(allDepartments))

    console.log('Company and admin created successfully:', { company, admin })
  } catch (error) {
    console.error('Error saving company and admin:', error)
    throw error
  }
}

/**
 * Check if user is admin of their company
 */
export function isUserAdmin(user: User, company: Company): boolean {
  return user.role === 'admin' && user.companyId === company.id
}

/**
 * Check if user can manage other users
 */
export function canManageUsers(user: User): boolean {
  return user.role === 'admin'
}

/**
 * Check if user can approve expenses
 */
export function canApproveExpenses(user: User): boolean {
  return user.role === 'manager' || user.role === 'admin'
}

/**
 * Check if user can view all company expenses
 */
export function canViewAllExpenses(user: User): boolean {
  return user.role === 'admin' || user.role === 'manager'
}

/**
 * Get user permissions based on role
 */
export function getUserPermissions(user: User) {
  return {
    canCreateUsers: user.role === 'admin',
    canManageUsers: user.role === 'admin',
    canApproveExpenses: user.role === 'manager' || user.role === 'admin',
    canViewAllExpenses: user.role === 'admin' || user.role === 'manager',
    canOverrideApprovals: user.role === 'admin',
    canConfigureApprovalRules: user.role === 'admin',
    canViewAnalytics: user.role === 'admin' || user.role === 'manager',
    canSubmitExpenses: true, // All users can submit expenses
    canViewOwnExpenses: true, // All users can view their own expenses
    canCheckApprovalStatus: true // All users can check approval status
  }
}

/**
 * Validate company creation data
 */
export function validateCompanyCreationData(data: AutoAdminCreationData): {
  valid: boolean
  errors: string[]
} {
  const errors: string[] = []

  if (!data.companyName || data.companyName.trim().length === 0) {
    errors.push('Company name is required')
  }

  if (!data.companyLocation || data.companyLocation.trim().length === 0) {
    errors.push('Company location is required')
  }

  if (!data.companyCurrency || data.companyCurrency.trim().length === 0) {
    errors.push('Company currency is required')
  }

  if (!data.adminEmail || data.adminEmail.trim().length === 0) {
    errors.push('Admin email is required')
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.adminEmail)) {
    errors.push('Admin email must be valid')
  }

  if (!data.adminName || data.adminName.trim().length === 0) {
    errors.push('Admin name is required')
  }

  if (!data.adminPassword || data.adminPassword.trim().length === 0) {
    errors.push('Admin password is required')
  } else if (data.adminPassword.length < 6) {
    errors.push('Admin password must be at least 6 characters long')
  }

  return {
    valid: errors.length === 0,
    errors
  }
}
