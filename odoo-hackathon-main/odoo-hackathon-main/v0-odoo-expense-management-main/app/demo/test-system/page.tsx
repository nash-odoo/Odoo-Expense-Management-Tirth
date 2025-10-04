"use client"

import React, { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { 
  Building2, 
  Users, 
  User, 
  LogIn, 
  UserPlus, 
  CheckCircle,
  AlertTriangle,
  Info
} from "lucide-react"
import Link from "next/link"
import type { User, Company } from "@/lib/types-enhanced"

export default function TestSystemPage() {
  const [companies, setCompanies] = useState<Company[]>([])
  const [users, setUsers] = useState<User[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = () => {
    try {
      const companiesData = localStorage.getItem('companies')
      const usersData = localStorage.getItem('users')

      if (companiesData) {
        setCompanies(JSON.parse(companiesData))
      }

      if (usersData) {
        setUsers(JSON.parse(usersData))
      }
    } catch (error) {
      console.error('Error loading data:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'admin':
        return <Building2 className="h-4 w-4 text-blue-600" />
      case 'manager':
        return <Users className="h-4 w-4 text-green-600" />
      case 'employee':
        return <User className="h-4 w-4 text-purple-600" />
      default:
        return <User className="h-4 w-4 text-gray-600" />
    }
  }

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'admin':
        return 'bg-blue-100 text-blue-800'
      case 'manager':
        return 'bg-green-100 text-green-800'
      case 'employee':
        return 'bg-purple-100 text-purple-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <div>Loading system data...</div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            Expense Management System Test
          </h1>
          <p className="text-lg text-gray-600">
            Test the role-based expense management system
          </p>
        </div>

        <Alert>
          <Info className="h-4 w-4" />
          <AlertDescription>
            This page shows all companies and users in the system. Use the login links to test different user roles.
          </AlertDescription>
        </Alert>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Companies Section */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building2 className="h-5 w-5" />
                Companies ({companies.length})
              </CardTitle>
              <CardDescription>
                Companies in the system
              </CardDescription>
            </CardHeader>
            <CardContent>
              {companies.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Building2 className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <div>No companies found</div>
                  <Link href="/signup" className="text-primary hover:underline">
                    Create a company
                  </Link>
                </div>
              ) : (
                <div className="space-y-3">
                  {companies.map((company) => (
                    <div key={company.id} className="p-3 border rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="font-medium">{company.name}</h3>
                        <Badge variant="outline">{company.currency}</Badge>
                      </div>
                      <div className="text-sm text-muted-foreground">
                        <div>Location: {company.country}</div>
                        <div>Created: {new Date(company.createdAt).toLocaleDateString()}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Users Section */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Users ({users.length})
              </CardTitle>
              <CardDescription>
                Users in the system by role
              </CardDescription>
            </CardHeader>
            <CardContent>
              {users.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <div>No users found</div>
                  <Link href="/signup" className="text-primary hover:underline">
                    Create a company first
                  </Link>
                </div>
              ) : (
                <div className="space-y-3">
                  {users.map((user) => (
                    <div key={user.id} className="p-3 border rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          {getRoleIcon(user.role)}
                          <span className="font-medium">{user.name}</span>
                        </div>
                        <Badge className={getRoleColor(user.role)}>
                          {user.role}
                        </Badge>
                      </div>
                      <div className="text-sm text-muted-foreground">
                        <div>Email: {user.email}</div>
                        <div>Company: {companies.find(c => c.id === user.companyId)?.name || 'Unknown'}</div>
                        {user.isManagerApprover && (
                          <div className="text-green-600 font-medium">Manager Approver</div>
                        )}
                      </div>
                      <div className="mt-2">
                        <Link 
                          href="/login" 
                          className="text-sm text-primary hover:underline"
                        >
                          <LogIn className="h-3 w-3 inline mr-1" />
                          Login as {user.name}
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>
              Test the system with these actions
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Link href="/signup">
                <Button className="w-full h-20 flex flex-col gap-2">
                  <Building2 className="h-6 w-6" />
                  <span>Create Company</span>
                </Button>
              </Link>
              <Link href="/login">
                <Button variant="outline" className="w-full h-20 flex flex-col gap-2">
                  <LogIn className="h-6 w-6" />
                  <span>Login</span>
                </Button>
              </Link>
              <Link href="/dashboard">
                <Button variant="outline" className="w-full h-20 flex flex-col gap-2">
                  <UserPlus className="h-6 w-6" />
                  <span>Dashboard</span>
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        {/* System Status */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-600" />
              System Status
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">{companies.length}</div>
                <div className="text-sm text-muted-foreground">Companies</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">{users.filter(u => u.role === 'admin').length}</div>
                <div className="text-sm text-muted-foreground">Admins</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600">{users.length}</div>
                <div className="text-sm text-muted-foreground">Total Users</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Instructions */}
        <Card>
          <CardHeader>
            <CardTitle>How to Test</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 w-6 h-6 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-sm font-medium">1</div>
                <div>
                  <div className="font-medium">Create a Company</div>
                  <div className="text-sm text-muted-foreground">
                    Go to signup page and create a company. This will automatically create an admin user.
                  </div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 w-6 h-6 bg-green-100 text-green-600 rounded-full flex items-center justify-center text-sm font-medium">2</div>
                <div>
                  <div className="font-medium">Login as Admin</div>
                  <div className="text-sm text-muted-foreground">
                    Use the admin credentials to login and access the admin dashboard.
                  </div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 w-6 h-6 bg-purple-100 text-purple-600 rounded-full flex items-center justify-center text-sm font-medium">3</div>
                <div>
                  <div className="font-medium">Create Users</div>
                  <div className="text-sm text-muted-foreground">
                    In the admin dashboard, create manager and employee users.
                  </div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 w-6 h-6 bg-orange-100 text-orange-600 rounded-full flex items-center justify-center text-sm font-medium">4</div>
                <div>
                  <div className="font-medium">Test Different Roles</div>
                  <div className="text-sm text-muted-foreground">
                    Login as different users to test their respective dashboards and permissions.
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
