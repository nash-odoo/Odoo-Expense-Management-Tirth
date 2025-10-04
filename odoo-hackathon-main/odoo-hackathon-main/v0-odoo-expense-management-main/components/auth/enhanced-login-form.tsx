"use client"

import React, { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Loader2, LogIn, Building2, Users, User } from "lucide-react"
import { useAuth } from "@/lib/auth-context-supabase"
import { useRouter } from "next/navigation"
import type { User, Company } from "@/lib/types-enhanced"

interface EnhancedLoginFormProps {
  onLoginSuccess?: () => void
}

export function EnhancedLoginForm({ onLoginSuccess }: EnhancedLoginFormProps) {
  const { login } = useAuth()
  const router = useRouter()
  const [formData, setFormData] = useState({
    email: "",
    password: ""
  })
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!formData.email || !formData.password) {
      setError('Email and password are required')
      return
    }

    try {
      setIsLoading(true)
      setError(null)

      // Use Supabase login
      const success = await login(formData.email, formData.password)
      
      if (success) {
        onLoginSuccess?.()
        // Redirect to appropriate dashboard
        router.push('/dashboard')
      } else {
        setError('Invalid email or password')
      }

    } catch (error) {
      console.error('Login error:', error)
      setError('Login failed. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'admin':
        return <Building2 className="h-4 w-4" />
      case 'manager':
        return <Users className="h-4 w-4" />
      case 'employee':
        return <User className="h-4 w-4" />
      default:
        return <User className="h-4 w-4" />
    }
  }

  const getRoleDescription = (role: string) => {
    switch (role) {
      case 'admin':
        return 'Full company management and user control'
      case 'manager':
        return 'Team management and expense approvals'
      case 'employee':
        return 'Personal expense submission and tracking'
      default:
        return 'User access'
    }
  }

  return (
    <div className="max-w-md mx-auto space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <LogIn className="h-6 w-6" />
            Login to Expense Management
          </CardTitle>
          <CardDescription>
            Sign in to access your expense management dashboard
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

      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Available User Types</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-center gap-3 p-2 border rounded">
              <Building2 className="h-5 w-5 text-blue-600" />
              <div>
                <div className="font-medium">Admin</div>
                <div className="text-sm text-muted-foreground">
                  Full company management and user control
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3 p-2 border rounded">
              <Users className="h-5 w-5 text-green-600" />
              <div>
                <div className="font-medium">Manager</div>
                <div className="text-sm text-muted-foreground">
                  Team management and expense approvals
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3 p-2 border rounded">
              <User className="h-5 w-5 text-purple-600" />
              <div>
                <div className="font-medium">Employee</div>
                <div className="text-sm text-muted-foreground">
                  Personal expense submission and tracking
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
