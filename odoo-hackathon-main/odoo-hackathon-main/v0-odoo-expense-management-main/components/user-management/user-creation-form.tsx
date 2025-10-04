"use client"

import React, { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { UserPlus, Loader2, CheckCircle } from "lucide-react"
import { useAuth } from "@/lib/auth-context-enhanced"
import type { User } from "@/lib/types-enhanced"

interface UserCreationFormProps {
  onUserCreated?: (user: User) => void
  onClose?: () => void
}

export function UserCreationForm({ onUserCreated, onClose }: UserCreationFormProps) {
  const { company } = useAuth()
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    role: "employee" as "employee" | "manager",
    departmentId: "",
    managerId: "",
    isManagerApprover: false,
    password: ""
  })
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  // Load departments and users for manager selection
  const [departments, setDepartments] = useState<any[]>([])
  const [users, setUsers] = useState<User[]>([])

  React.useEffect(() => {
    loadDepartments()
    loadUsers()
  }, [])

  const loadDepartments = () => {
    try {
      const departmentsData = localStorage.getItem('departments')
      if (departmentsData) {
        const allDepartments = JSON.parse(departmentsData)
        const companyDepartments = allDepartments.filter((d: any) => d.companyId === company?.id)
        setDepartments(companyDepartments)
      }
    } catch (error) {
      console.error('Error loading departments:', error)
    }
  }

  const loadUsers = () => {
    try {
      const usersData = localStorage.getItem('users')
      if (usersData) {
        const allUsers = JSON.parse(usersData)
        const companyUsers = allUsers.filter((u: User) => u.companyId === company?.id)
        setUsers(companyUsers)
      }
    } catch (error) {
      console.error('Error loading users:', error)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!formData.name || !formData.email || !formData.password) {
      setError('Name, email, and password are required')
      return
    }

    try {
      setIsLoading(true)
      setError(null)

      // Create new user
      const newUser: User = {
        id: `user_${Date.now()}`,
        email: formData.email,
        name: formData.name,
        role: formData.role,
        companyId: company?.id || '',
        departmentId: formData.departmentId || undefined,
        managerId: formData.managerId || undefined,
        isManagerApprover: formData.isManagerApprover,
        createdAt: new Date().toISOString()
      }

      // Save user to localStorage
      const usersData = localStorage.getItem('users')
      const allUsers: User[] = usersData ? JSON.parse(usersData) : []
      allUsers.push(newUser)
      localStorage.setItem('users', JSON.stringify(allUsers))

      // Save password (in real app, this would be hashed)
      const passwordsData = localStorage.getItem('userPasswords')
      const passwords = passwordsData ? JSON.parse(passwordsData) : {}
      passwords[newUser.id] = formData.password
      localStorage.setItem('userPasswords', JSON.stringify(passwords))

      setSuccess(true)
      onUserCreated?.(newUser)

      // Reset form
      setTimeout(() => {
        setFormData({
          name: "",
          email: "",
          role: "employee",
          departmentId: "",
          managerId: "",
          isManagerApprover: false,
          password: ""
        })
        setSuccess(false)
        onClose?.()
      }, 2000)

    } catch (error) {
      console.error('Error creating user:', error)
      setError('Failed to create user. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  if (success) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="text-center">
            <CheckCircle className="h-12 w-12 text-green-600 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-green-600 mb-2">User Created Successfully!</h3>
            <p className="text-muted-foreground">
              {formData.name} has been created as a {formData.role}.
            </p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <UserPlus className="h-5 w-5" />
          Create New User
        </CardTitle>
        <CardDescription>
          Add a new employee or manager to your company
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">Name *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Enter user name"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email *</Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="Enter user email"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="role">Role *</Label>
              <Select
                value={formData.role}
                onValueChange={(value) => setFormData({ ...formData, role: value as "employee" | "manager" })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="employee">Employee</SelectItem>
                  <SelectItem value="manager">Manager</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password *</Label>
              <Input
                id="password"
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                placeholder="Enter password"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="department">Department</Label>
              <Select
                value={formData.departmentId}
                onValueChange={(value) => setFormData({ ...formData, departmentId: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select department" />
                </SelectTrigger>
                <SelectContent>
                  {departments.map((dept) => (
                    <SelectItem key={dept.id} value={dept.id}>
                      {dept.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="manager">Manager</Label>
              <Select
                value={formData.managerId}
                onValueChange={(value) => setFormData({ ...formData, managerId: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select manager" />
                </SelectTrigger>
                <SelectContent>
                  {users.filter(u => u.role === 'manager' || u.role === 'admin').map((user) => (
                    <SelectItem key={user.id} value={user.id}>
                      {user.name} ({user.role})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={formData.isManagerApprover}
                onChange={(e) => setFormData({ ...formData, isManagerApprover: e.target.checked })}
                className="rounded"
              />
              Manager Approver (can approve expenses)
            </Label>
          </div>

          <div className="flex gap-2">
            <Button
              type="submit"
              disabled={isLoading || !formData.name || !formData.email || !formData.password}
              className="flex-1"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Creating User...
                </>
              ) : (
                'Create User'
              )}
            </Button>
            {onClose && (
              <Button type="button" variant="outline" onClick={onClose}>
                Cancel
              </Button>
            )}
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
