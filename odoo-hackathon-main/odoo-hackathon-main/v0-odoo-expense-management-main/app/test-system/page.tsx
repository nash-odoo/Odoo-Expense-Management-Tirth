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
  Info,
  TestTube
} from "lucide-react"
import Link from "next/link"
import { useAuth } from "@/lib/auth-context-enhanced"
import type { User, Company } from "@/lib/types-enhanced"

export default function TestSystemPage() {
  const { user, company } = useAuth()
  const [companies, setCompanies] = useState<Company[]>([])
  const [users, setUsers] = useState<User[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [testResults, setTestResults] = useState<Array<{test: string, status: 'pass' | 'fail', message: string}>>([])

  useEffect(() => {
    loadData()
    runTests()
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

  const runTests = () => {
    const tests = [
      {
        test: "LocalStorage Access",
        status: typeof window !== 'undefined' && typeof localStorage !== 'undefined' ? 'pass' : 'fail',
        message: typeof window !== 'undefined' && typeof localStorage !== 'undefined' ? 'LocalStorage is accessible' : 'LocalStorage not available'
      },
      {
        test: "Companies Data",
        status: companies.length > 0 ? 'pass' : 'fail',
        message: companies.length > 0 ? `${companies.length} companies found` : 'No companies found'
      },
      {
        test: "Users Data",
        status: users.length > 0 ? 'pass' : 'fail',
        message: users.length > 0 ? `${users.length} users found` : 'No users found'
      },
      {
        test: "Current User",
        status: user ? 'pass' : 'fail',
        message: user ? `Logged in as ${user.name} (${user.role})` : 'No user logged in'
      },
      {
        test: "Current Company",
        status: company ? 'pass' : 'fail',
        message: company ? `Company: ${company.name}` : 'No company selected'
      },
      {
        test: "Password Storage",
        status: (() => {
          try {
            const passwords = localStorage.getItem('userPasswords')
            return passwords ? 'pass' : 'fail'
          } catch {
            return 'fail'
          }
        })(),
        message: (() => {
          try {
            const passwords = localStorage.getItem('userPasswords')
            return passwords ? 'Password storage working' : 'No password storage found'
          } catch {
            return 'Password storage error'
          }
        })()
      }
    ]
    
    setTestResults(tests)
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
          <h1 className="text-3xl font-bold text-gray-900 mb-4 flex items-center justify-center gap-2">
            <TestTube className="h-8 w-8" />
            System Test & Debug
          </h1>
          <p className="text-lg text-gray-600">
            Comprehensive test of the expense management system
          </p>
        </div>

        {/* Test Results */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5" />
              System Tests
            </CardTitle>
            <CardDescription>
              Automated tests to verify system functionality
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {testResults.map((test, index) => (
                <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center gap-3">
                    {test.status === 'pass' ? (
                      <CheckCircle className="h-5 w-5 text-green-600" />
                    ) : (
                      <AlertTriangle className="h-5 w-5 text-red-600" />
                    )}
                    <span className="font-medium">{test.test}</span>
                  </div>
                  <div className="text-right">
                    <Badge variant={test.status === 'pass' ? 'default' : 'destructive'}>
                      {test.status.toUpperCase()}
                    </Badge>
                    <div className="text-sm text-muted-foreground mt-1">
                      {test.message}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Current User Info */}
        {user && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                Current User
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <div className="font-medium">Name: {user.name}</div>
                  <div className="text-sm text-muted-foreground">Email: {user.email}</div>
                  <div className="text-sm text-muted-foreground">Role: {user.role}</div>
                  <div className="text-sm text-muted-foreground">Company ID: {user.companyId}</div>
                </div>
                <div>
                  <Badge className={getRoleColor(user.role)}>
                    {user.role}
                  </Badge>
                  {user.isManagerApprover && (
                    <Badge variant="destructive" className="ml-2">Manager Approver</Badge>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Companies */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building2 className="h-5 w-5" />
              Companies ({companies.length})
            </CardTitle>
            <CardDescription>
              All companies in the system
            </CardDescription>
          </CardHeader>
          <CardContent>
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
                    <div>Admin ID: {company.adminId}</div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Users */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Users ({users.length})
            </CardTitle>
            <CardDescription>
              All users in the system by role
            </CardDescription>
          </CardHeader>
          <CardContent>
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
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>
              Test the system with these actions
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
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
              <Button 
                variant="outline" 
                className="w-full h-20 flex flex-col gap-2"
                onClick={() => {
                  runTests()
                  window.location.reload()
                }}
              >
                <TestTube className="h-6 w-6" />
                <span>Run Tests</span>
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* System Status */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Info className="h-5 w-5" />
              System Status
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">{companies.length}</div>
                <div className="text-sm text-muted-foreground">Companies</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">{users.filter(u => u.role === 'admin').length}</div>
                <div className="text-sm text-muted-foreground">Admins</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">{users.filter(u => u.role === 'manager').length}</div>
                <div className="text-sm text-muted-foreground">Managers</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600">{users.length}</div>
                <div className="text-sm text-muted-foreground">Total Users</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
