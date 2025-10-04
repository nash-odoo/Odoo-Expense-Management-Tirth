"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"
import { supabase } from "./supabase"
import { userService, companyService } from "./supabase-service"
import type { User, Company } from "./types-enhanced"
import { sanitizeInput, validateEmail, validatePassword } from "./validation"

interface AuthContextType {
  user: User | null
  company: Company | null
  isLoading: boolean
  login: (email: string, password: string) => Promise<boolean>
  signup: (email: string, password: string, name: string, companyName: string) => Promise<boolean>
  signupWithCompany: (email: string, password: string, name: string, companyData: Partial<Company>) => Promise<boolean>
  logout: () => Promise<void>
  updateUser: (user: User) => Promise<void>
  createTestUser: () => Promise<boolean>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [company, setCompany] = useState<Company | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Check for existing session in localStorage
    const checkSession = async () => {
      try {
        const currentUser = localStorage.getItem("currentUser")
        const currentCompany = localStorage.getItem("currentCompany")
        
        if (currentUser && currentCompany) {
          setUser(JSON.parse(currentUser))
          setCompany(JSON.parse(currentCompany))
          console.log('Demo session restored from localStorage')
        }
      } catch (error) {
        console.error('Error checking session:', error)
      } finally {
        setIsLoading(false)
      }
    }

    checkSession()
  }, [])

  const loadUserData = async (userId: string) => {
    try {
      const userData = await userService.getUserById(userId)
      if (userData) {
        setUser(userData)
        
        // Load company data
        const companyData = await companyService.getCompanyById(userData.company_id)
        if (companyData) {
          setCompany(companyData)
        }
      }
    } catch (error) {
      console.error('Error loading user data:', error)
    }
  }

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      if (!validateEmail(email)) {
        throw new Error("Invalid email format")
      }

      const sanitizedEmail = sanitizeInput(email).toLowerCase()

      // Use localStorage authentication for demo purposes
      console.log('Using localStorage authentication for demo...')
      return await tryLocalStorageLogin(sanitizedEmail, password)
    } catch (error) {
      console.error('Login error:', error)
      return false
    }
  }

  const tryLocalStorageLogin = async (email: string, password: string): Promise<boolean> => {
    try {
      // Check if user exists in localStorage
      const usersData = localStorage.getItem("users")
      const users: any[] = usersData ? JSON.parse(usersData) : []
      
      const user = users.find(u => u.email === email)
      if (!user) {
        console.log('User not found in localStorage')
        return false
      }

      // Check password
      const passwordsData = localStorage.getItem("userPasswords")
      const passwords: Record<string, string> = passwordsData ? JSON.parse(passwordsData) : {}
      
      if (passwords[user.id] !== password) {
        console.log('Invalid password')
        return false
      }

      // Load company data
      const companiesData = localStorage.getItem("companies")
      const companies: any[] = companiesData ? JSON.parse(companiesData) : []
      const company = companies.find(c => c.id === user.companyId)

      if (company) {
        setUser(user)
        setCompany(company)
        
        // Save current session to localStorage
        localStorage.setItem("currentUser", JSON.stringify(user))
        localStorage.setItem("currentCompany", JSON.stringify(company))
        
        console.log('LocalStorage login successful')
        return true
      }

      return false
    } catch (error) {
      console.error('LocalStorage login error:', error)
      return false
    }
  }

  const signup = async (email: string, password: string, name: string, companyName: string): Promise<boolean> => {
    try {
      if (!validateEmail(email)) {
        throw new Error("Invalid email format")
      }

      const passwordValidation = validatePassword(password)
      if (!passwordValidation.valid) {
        throw new Error(passwordValidation.message)
      }

      const sanitizedEmail = sanitizeInput(email).toLowerCase()
      const sanitizedName = sanitizeInput(name)
      const sanitizedCompanyName = sanitizeInput(companyName)

      if (!sanitizedName || !sanitizedCompanyName) {
        throw new Error("Name and company name are required")
      }

      // Check if user already exists
      const usersData = localStorage.getItem("users")
      const users: any[] = usersData ? JSON.parse(usersData) : []

      if (users.some((u) => u.email === sanitizedEmail)) {
        throw new Error("User already exists")
      }

      // Create new company
      const companyId = `company_${Date.now()}`
      const newCompany = {
        id: companyId,
        name: sanitizedCompanyName,
        currency: "USD",
        country: "United States",
        createdAt: new Date().toISOString(),
        adminId: `user_${Date.now()}`,
      }

      // Create admin user
      const userId = `user_${Date.now()}`
      const newUser = {
        id: userId,
        email: sanitizedEmail,
        name: sanitizedName,
        role: "admin",
        companyId: companyId,
        createdAt: new Date().toISOString(),
      }

      // Save to localStorage
      users.push(newUser)
      localStorage.setItem("users", JSON.stringify(users))

      const companiesData = localStorage.getItem("companies")
      const companies: any[] = companiesData ? JSON.parse(companiesData) : []
      companies.push(newCompany)
      localStorage.setItem("companies", JSON.stringify(companies))

      // Save password
      const passwordsData = localStorage.getItem("userPasswords")
      const passwords: Record<string, string> = passwordsData ? JSON.parse(passwordsData) : {}
      passwords[userId] = password
      localStorage.setItem("userPasswords", JSON.stringify(passwords))

      // Set current user and company
      setUser(newUser)
      setCompany(newCompany)
      
      // Save current session to localStorage
      localStorage.setItem("currentUser", JSON.stringify(newUser))
      localStorage.setItem("currentCompany", JSON.stringify(newCompany))

      console.log('Demo signup successful - user created in localStorage')
      return true
    } catch (error) {
      console.error('Signup error:', error)
      return false
    }
  }

  const signupWithCompany = async (email: string, password: string, name: string, companyData: Partial<Company>): Promise<boolean> => {
    try {
      if (!validateEmail(email)) {
        throw new Error("Invalid email format")
      }

      const passwordValidation = validatePassword(password)
      if (!passwordValidation.valid) {
        throw new Error(passwordValidation.message)
      }

      const sanitizedEmail = sanitizeInput(email).toLowerCase()
      const sanitizedName = sanitizeInput(name)

      if (!sanitizedName || !companyData.name) {
        throw new Error("Name and company name are required")
      }

      // Create auth user
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: sanitizedEmail,
        password: password,
      })

      if (authError) {
        console.error('Signup auth error:', authError.message)
        return false
      }

      if (!authData.user) {
        return false
      }

      // Create company with enhanced data
      const newCompany = await companyService.createCompany({
        name: companyData.name,
        currency: companyData.currency || "USD",
        country: companyData.country || "United States",
        admin_id: authData.user.id,
      })

      if (!newCompany) {
        throw new Error("Failed to create company")
      }

      // Create user profile
      const userData = await userService.createUser({
        id: authData.user.id,
        email: sanitizedEmail,
        name: sanitizedName,
        role: "admin",
        company_id: newCompany.id,
        created_at: new Date().toISOString(),
      })

      if (!userData) {
        throw new Error("Failed to create user profile")
      }

      setUser(userData)
      setCompany(newCompany)

      return true
    } catch (error) {
      console.error('Signup with company error:', error)
      return false
    }
  }

  const logout = async () => {
    try {
      // Clear localStorage session
      localStorage.removeItem("currentUser")
      localStorage.removeItem("currentCompany")
      
      setUser(null)
      setCompany(null)
      
      console.log('Demo logout successful')
    } catch (error) {
      console.error('Logout error:', error)
    }
  }

  const updateUser = async (updatedUser: User) => {
    try {
      const updated = await userService.updateUser(updatedUser.id, updatedUser)
      setUser(updated)
    } catch (error) {
      console.error('Update user error:', error)
    }
  }

  const createTestUser = async () => {
    try {
      const testUser = {
        id: "test_user_1",
        email: "admin@test.com",
        name: "Test Admin",
        role: "admin",
        companyId: "test_company_1",
        createdAt: new Date().toISOString()
      }

      // Also create a test employee user
      const testEmployee = {
        id: "test_user_2",
        email: "employee@test.com",
        name: "Test Employee",
        role: "employee",
        companyId: "test_company_1",
        createdAt: new Date().toISOString()
      }

      const testCompany = {
        id: "test_company_1",
        name: "Test Company",
        currency: "USD",
        country: "United States",
        createdAt: new Date().toISOString(),
        adminId: "test_user_1"
      }

      // Save to localStorage
      localStorage.setItem("users", JSON.stringify([testUser, testEmployee]))
      localStorage.setItem("companies", JSON.stringify([testCompany]))
      localStorage.setItem("userPasswords", JSON.stringify({ 
        "test_user_1": "password123",
        "test_user_2": "password123"
      }))

      console.log('Test user created: admin@test.com / password123')
      return true
    } catch (error) {
      console.error('Error creating test user:', error)
      return false
    }
  }

  return (
    <AuthContext.Provider value={{ user, company, isLoading, login, signup, signupWithCompany, logout, updateUser, createTestUser }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
