"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"
import type { User, Company } from "./types"
import { sanitizeInput, validateEmail, validatePassword } from "./validation"

interface AuthContextType {
  user: User | null
  company: Company | null
  isLoading: boolean
  login: (email: string, password: string) => Promise<boolean>
  signup: (email: string, password: string, name: string, companyName: string) => Promise<boolean>
  logout: () => void
  updateUser: (user: User) => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [company, setCompany] = useState<Company | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Load user from localStorage on mount
    const storedUser = localStorage.getItem("currentUser")
    const storedCompany = localStorage.getItem("currentCompany")

    if (storedUser && storedCompany) {
      setUser(JSON.parse(storedUser))
      setCompany(JSON.parse(storedCompany))
    }

    setIsLoading(false)
  }, [])

  const login = async (email: string, password: string): Promise<boolean> => {
    if (!validateEmail(email)) {
      throw new Error("Invalid email format")
    }

    const sanitizedEmail = sanitizeInput(email).toLowerCase()

    // Get all users from localStorage
    const usersData = localStorage.getItem("users")
    const users: User[] = usersData ? JSON.parse(usersData) : []

    // Find user by email
    const foundUser = users.find((u) => u.email === sanitizedEmail)

    if (!foundUser) {
      return false
    }

    // Get company
    const companiesData = localStorage.getItem("companies")
    const companies: Company[] = companiesData ? JSON.parse(companiesData) : []
    const foundCompany = companies.find((c) => c.id === foundUser.companyId)

    if (!foundCompany) {
      return false
    }

    // Set current user and company
    setUser(foundUser)
    setCompany(foundCompany)
    localStorage.setItem("currentUser", JSON.stringify(foundUser))
    localStorage.setItem("currentCompany", JSON.stringify(foundCompany))

    return true
  }

  const signup = async (email: string, password: string, name: string, companyName: string): Promise<boolean> => {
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
    const users: User[] = usersData ? JSON.parse(usersData) : []

    if (users.some((u) => u.email === sanitizedEmail)) {
      return false
    }

    // Create new company
    const companyId = `company_${Date.now()}`
    const newCompany: Company = {
      id: companyId,
      name: sanitizedCompanyName,
      currency: "USD",
      createdAt: new Date().toISOString(),
      adminId: `user_${Date.now()}`,
    }

    // Create admin user
    const newUser: User = {
      id: newCompany.adminId,
      email: sanitizedEmail,
      name: sanitizedName,
      role: "admin",
      companyId,
      createdAt: new Date().toISOString(),
    }

    // Save to localStorage
    const companiesData = localStorage.getItem("companies")
    const companies: Company[] = companiesData ? JSON.parse(companiesData) : []
    companies.push(newCompany)
    localStorage.setItem("companies", JSON.stringify(companies))

    users.push(newUser)
    localStorage.setItem("users", JSON.stringify(users))

    // Set current user and company
    setUser(newUser)
    setCompany(newCompany)
    localStorage.setItem("currentUser", JSON.stringify(newUser))
    localStorage.setItem("currentCompany", JSON.stringify(newCompany))

    return true
  }

  const logout = () => {
    setUser(null)
    setCompany(null)
    localStorage.removeItem("currentUser")
    localStorage.removeItem("currentCompany")
  }

  const updateUser = (updatedUser: User) => {
    setUser(updatedUser)
    localStorage.setItem("currentUser", JSON.stringify(updatedUser))

    // Update in users array
    const usersData = localStorage.getItem("users")
    const users: User[] = usersData ? JSON.parse(usersData) : []
    const index = users.findIndex((u) => u.id === updatedUser.id)
    if (index !== -1) {
      users[index] = updatedUser
      localStorage.setItem("users", JSON.stringify(users))
    }
  }

  return (
    <AuthContext.Provider value={{ user, company, isLoading, login, signup, logout, updateUser }}>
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
