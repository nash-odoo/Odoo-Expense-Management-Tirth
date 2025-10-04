"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"
import type { User, Company } from "./types-enhanced"

interface AuthContextType {
  user: User | null
  company: Company | null
  isLoading: boolean
  login: (user: User, company: Company) => Promise<void>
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
      try {
        setUser(JSON.parse(storedUser))
        setCompany(JSON.parse(storedCompany))
      } catch (error) {
        console.error('Error loading user/company from localStorage:', error)
        // Clear invalid data
        localStorage.removeItem("currentUser")
        localStorage.removeItem("currentCompany")
      }
    }

    setIsLoading(false)
  }, [])

  const login = async (user: User, company: Company): Promise<void> => {
    setUser(user)
    setCompany(company)
    localStorage.setItem("currentUser", JSON.stringify(user))
    localStorage.setItem("currentCompany", JSON.stringify(company))
  }

  const signup = async (email: string, password: string, name: string, companyName: string): Promise<boolean> => {
    // This is the old signup method - we'll keep it for backward compatibility
    // but the new system uses the enhanced company signup
    try {
      const sanitizedEmail = email.toLowerCase()
      const sanitizedName = name.trim()
      const sanitizedCompanyName = companyName.trim()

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
        country: "United States",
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

      // Save password
      const passwordsData = localStorage.getItem("userPasswords")
      const passwords: Record<string, string> = passwordsData ? JSON.parse(passwordsData) : {}
      passwords[newUser.id] = password
      localStorage.setItem("userPasswords", JSON.stringify(passwords))

      // Set current user and company
      setUser(newUser)
      setCompany(newCompany)
      localStorage.setItem("currentUser", JSON.stringify(newUser))
      localStorage.setItem("currentCompany", JSON.stringify(newCompany))

      return true
    } catch (error) {
      console.error('Signup error:', error)
      return false
    }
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
