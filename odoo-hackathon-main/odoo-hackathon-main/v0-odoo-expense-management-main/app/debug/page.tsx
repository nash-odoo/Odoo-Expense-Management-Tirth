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
  Key,
  Database,
  RefreshCw
} from "lucide-react"
import Link from "next/link"

export default function DebugPage() {
  const [debugData, setDebugData] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(false)

  const loadDebugData = () => {
    setIsLoading(true)
    
    try {
      const usersData = localStorage.getItem('users')
      const passwordsData = localStorage.getItem('userPasswords')
      const companiesData = localStorage.getItem('companies')
      const currentUser = localStorage.getItem('currentUser')
      const currentCompany = localStorage.getItem('currentCompany')

      const debug = {
        users: {
          found: !!usersData,
          count: usersData ? JSON.parse(usersData).length : 0,
          data: usersData ? JSON.parse(usersData) : []
        },
        passwords: {
          found: !!passwordsData,
          count: passwordsData ? Object.keys(JSON.parse(passwordsData)).length : 0,
          data: passwordsData ? JSON.parse(passwordsData) : {}
        },
        companies: {
          found: !!companiesData,
          count: companiesData ? JSON.parse(companiesData).length : 0,
          data: companiesData ? JSON.parse(companiesData) : []
        },
        currentUser: {
          found: !!currentUser,
          data: currentUser ? JSON.parse(currentUser) : null
        },
        currentCompany: {
          found: !!currentCompany,
          data: currentCompany ? JSON.parse(currentCompany) : null
        }
      }

      setDebugData(debug)
    } catch (error) {
      console.error('Error loading debug data:', error)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadDebugData()
  }, [])

  const clearAllData = () => {
    localStorage.clear()
    loadDebugData()
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">Debug Dashboard</h1>
          <p className="text-lg text-gray-600">
            Debug and inspect localStorage data
          </p>
        </div>

        <div className="flex gap-4 justify-center">
          <Button onClick={loadDebugData} disabled={isLoading}>
            <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
            Refresh Data
          </Button>
          <Button onClick={clearAllData} variant="destructive">
            Clear All Data
          </Button>
        </div>

        {debugData && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Users */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  Users ({debugData.users.count})
                </CardTitle>
                <CardDescription>
                  Status: {debugData.users.found ? 'Found' : 'Missing'}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {debugData.users.data.map((user: any, index: number) => (
                  <div key={user.id} className="p-3 border rounded mb-2">
                    <div className="font-medium">{user.name}</div>
                    <div className="text-sm text-muted-foreground">{user.email}</div>
                    <div className="text-sm text-muted-foreground">Role: {user.role}</div>
                    <div className="text-sm text-muted-foreground">ID: {user.id}</div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Passwords */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Key className="h-5 w-5" />
                  Passwords ({debugData.passwords.count})
                </CardTitle>
                <CardDescription>
                  Status: {debugData.passwords.found ? 'Found' : 'Missing'}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {Object.entries(debugData.passwords.data).map(([userId, password]: [string, any]) => (
                  <div key={userId} className="p-3 border rounded mb-2">
                    <div className="font-medium">User ID: {userId}</div>
                    <div className="text-sm text-muted-foreground">
                      Password: {password ? 'Set' : 'Missing'}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      Length: {password ? password.length : 0}
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Companies */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Building2 className="h-5 w-5" />
                  Companies ({debugData.companies.count})
                </CardTitle>
                <CardDescription>
                  Status: {debugData.companies.found ? 'Found' : 'Missing'}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {debugData.companies.data.map((company: any, index: number) => (
                  <div key={company.id} className="p-3 border rounded mb-2">
                    <div className="font-medium">{company.name}</div>
                    <div className="text-sm text-muted-foreground">Currency: {company.currency}</div>
                    <div className="text-sm text-muted-foreground">Country: {company.country}</div>
                    <div className="text-sm text-muted-foreground">Admin ID: {company.adminId}</div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Current Session */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="h-5 w-5" />
                  Current Session
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <div className="font-medium">Current User</div>
                    <div className="text-sm text-muted-foreground">
                      {debugData.currentUser.found ? 'Logged in' : 'Not logged in'}
                    </div>
                    {debugData.currentUser.data && (
                      <div className="text-sm text-muted-foreground">
                        {debugData.currentUser.data.name} ({debugData.currentUser.data.email})
                      </div>
                    )}
                  </div>
                  <div>
                    <div className="font-medium">Current Company</div>
                    <div className="text-sm text-muted-foreground">
                      {debugData.currentCompany.found ? 'Selected' : 'Not selected'}
                    </div>
                    {debugData.currentCompany.data && (
                      <div className="text-sm text-muted-foreground">
                        {debugData.currentCompany.data.name}
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        <div className="text-center space-y-4">
          <div className="flex gap-4 justify-center">
            <Link href="/signup">
              <Button>Create Company</Button>
            </Link>
            <Link href="/login">
              <Button variant="outline">Login</Button>
            </Link>
            <Link href="/debug-login">
              <Button variant="outline">Debug Login</Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
