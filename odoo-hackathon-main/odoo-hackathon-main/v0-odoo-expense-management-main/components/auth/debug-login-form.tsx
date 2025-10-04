"use client"

import React, { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Loader2, LogIn, Bug } from "lucide-react"
import { useAuth } from "@/lib/auth-context-enhanced"
import { useRouter } from "next/navigation"
import type { User, Company } from "@/lib/types-enhanced"

interface DebugLoginFormProps {
  onLoginSuccess?: () => void
}

export function DebugLoginForm({ onLoginSuccess }: DebugLoginFormProps) {
  const { login } = useAuth()
  const router = useRouter()
  const [formData, setFormData] = useState({
    email: "",
    password: ""
  })
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [debugInfo, setDebugInfo] = useState<any>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!formData.email || !formData.password) {
      setError('Email and password are required')
      return
    }

    try {
      setIsLoading(true)
      setError(null)
      setDebugInfo(null)

      // Load users and passwords from localStorage
      const usersData = localStorage.getItem('users')
      const passwordsData = localStorage.getItem('userPasswords')
      const companiesData = localStorage.getItem('companies')

      const debug = {
        usersData: usersData ? 'Found' : 'Missing',
        passwordsData: passwordsData ? 'Found' : 'Missing',
        companiesData: companiesData ? 'Found' : 'Missing',
        usersCount: 0,
        passwordsCount: 0,
        companiesCount: 0,
        foundUser: null,
        passwordMatch: false,
        foundCompany: null
      }

      if (!usersData || !passwordsData || !companiesData) {
        setError('No users found. Please contact your administrator.')
        setDebugInfo(debug)
        return
      }

      const users: User[] = JSON.parse(usersData)
      const passwords: Record<string, string> = JSON.parse(passwordsData)
      const companies: Company[] = JSON.parse(companiesData)

      debug.usersCount = users.length
      debug.passwordsCount = Object.keys(passwords).length
      debug.companiesCount = companies.length

      // Find user by email
      const user = users.find(u => u.email.toLowerCase() === formData.email.toLowerCase())
      debug.foundUser = user ? { id: user.id, email: user.email, name: user.name, role: user.role } : null
      
      if (!user) {
        setError('Invalid email or password')
        setDebugInfo(debug)
        return
      }

      // Check password
      const storedPassword = passwords[user.id]
      debug.passwordMatch = storedPassword === formData.password
      debug.storedPassword = storedPassword ? 'Found' : 'Missing'
      
      if (passwords[user.id] !== formData.password) {
        setError('Invalid email or password')
        setDebugInfo(debug)
        return
      }

      // Find user's company
      const company = companies.find(c => c.id === user.companyId)
      debug.foundCompany = company ? { id: company.id, name: company.name, currency: company.currency } : null
      
      if (!company) {
        setError('Company not found. Please contact your administrator.')
        setDebugInfo(debug)
        return
      }

      // Login user
      await login(user, company)
      
      onLoginSuccess?.()
      
      // Redirect to appropriate dashboard
      router.push('/dashboard')

    } catch (error) {
      console.error('Login error:', error)
      setError('Login failed. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="max-w-md mx-auto space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bug className="h-6 w-6" />
            Debug Login
          </CardTitle>
          <CardDescription>
            Debug version to troubleshoot login issues
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="Enter your email"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                placeholder="Enter your password"
                required
              />
            </div>

            <Button
              type="submit"
              disabled={isLoading || !formData.email || !formData.password}
              className="w-full"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Signing In...
                </>
              ) : (
                'Sign In'
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      {debugInfo && (
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Debug Information</CardTitle>
          </CardHeader>
          <CardContent>
            <pre className="text-xs bg-muted p-3 rounded overflow-auto">
              {JSON.stringify(debugInfo, null, 2)}
            </pre>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
