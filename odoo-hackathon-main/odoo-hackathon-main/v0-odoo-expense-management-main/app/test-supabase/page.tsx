"use client"

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { userService, companyService } from '@/lib/supabase-service'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Alert, AlertDescription } from '@/components/ui/alert'

export default function TestSupabasePage() {
  const [connectionStatus, setConnectionStatus] = useState<string>('Testing...')
  const [users, setUsers] = useState<any[]>([])
  const [companies, setCompanies] = useState<any[]>([])
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    testConnection()
  }, [])

  const testConnection = async () => {
    try {
      // Test basic connection
      const { data, error } = await supabase.from('users').select('count')
      
      if (error) {
        setConnectionStatus(`Error: ${error.message}`)
        setError(error.message)
        return
      }

      setConnectionStatus('Connected successfully!')
      
      // Load users and companies
      await loadData()
      
    } catch (err) {
      setConnectionStatus(`Connection failed: ${err}`)
      setError(String(err))
    }
  }

  const loadData = async () => {
    try {
      const { data: usersData, error: usersError } = await supabase
        .from('users')
        .select('*')
        .limit(10)
      
      if (usersError) {
        console.error('Users error:', usersError)
      } else {
        setUsers(usersData || [])
      }

      const { data: companiesData, error: companiesError } = await supabase
        .from('companies')
        .select('*')
        .limit(10)
      
      if (companiesError) {
        console.error('Companies error:', companiesError)
      } else {
        setCompanies(companiesData || [])
      }
    } catch (err) {
      console.error('Load data error:', err)
    }
  }

  const createTestData = async () => {
    try {
      // Create a test company
      const companyData = {
        name: 'Test Company',
        currency: 'USD',
        country: 'United States',
        admin_id: 'test-admin-id'
      }

      const company = await companyService.createCompany(companyData)
      console.log('Created company:', company)

      // Create a test user
      const userData = {
        id: 'test-user-id',
        email: 'test@example.com',
        name: 'Test User',
        role: 'admin',
        company_id: company.id,
        created_at: new Date().toISOString()
      }

      const user = await userService.createUser(userData)
      console.log('Created user:', user)

      // Reload data
      await loadData()
      
    } catch (err) {
      console.error('Create test data error:', err)
      setError(String(err))
    }
  }

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Supabase Connection Test</CardTitle>
          <CardDescription>
            Testing the connection to Supabase and database operations
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-4">
            <div className={`px-3 py-1 rounded-full text-sm ${
              connectionStatus.includes('Error') || connectionStatus.includes('failed') 
                ? 'bg-red-100 text-red-800' 
                : 'bg-green-100 text-green-800'
            }`}>
              {connectionStatus}
            </div>
            <Button onClick={testConnection} variant="outline" size="sm">
              Retest Connection
            </Button>
          </div>

          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Users ({users.length})</CardTitle>
              </CardHeader>
              <CardContent>
                {users.length === 0 ? (
                  <p className="text-muted-foreground">No users found</p>
                ) : (
                  <div className="space-y-2">
                    {users.map((user) => (
                      <div key={user.id} className="p-2 border rounded">
                        <div className="font-medium">{user.name}</div>
                        <div className="text-sm text-muted-foreground">{user.email}</div>
                        <div className="text-sm text-muted-foreground">Role: {user.role}</div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Companies ({companies.length})</CardTitle>
              </CardHeader>
              <CardContent>
                {companies.length === 0 ? (
                  <p className="text-muted-foreground">No companies found</p>
                ) : (
                  <div className="space-y-2">
                    {companies.map((company) => (
                      <div key={company.id} className="p-2 border rounded">
                        <div className="font-medium">{company.name}</div>
                        <div className="text-sm text-muted-foreground">
                          {company.country} - {company.currency}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <div className="pt-4">
            <Button onClick={createTestData} variant="outline">
              Create Test Data
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
