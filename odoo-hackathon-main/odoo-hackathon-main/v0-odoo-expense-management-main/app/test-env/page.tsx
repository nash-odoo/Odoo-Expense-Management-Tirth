"use client"

import { useEffect, useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'

export default function TestEnvPage() {
  const [envVars, setEnvVars] = useState<any>({})

  useEffect(() => {
    // Test environment variables
    const vars = {
      NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
      NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ? 'Present' : 'Missing',
      SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY ? 'Present' : 'Missing',
      NODE_ENV: process.env.NODE_ENV,
    }
    setEnvVars(vars)
  }, [])

  return (
    <div className="max-w-2xl mx-auto p-6">
      <Card>
        <CardHeader>
          <CardTitle>Environment Variables Test</CardTitle>
          <CardDescription>
            Checking if environment variables are loaded correctly
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {!envVars.NEXT_PUBLIC_SUPABASE_URL ? (
            <Alert variant="destructive">
              <AlertDescription>
                NEXT_PUBLIC_SUPABASE_URL is missing or undefined!
              </AlertDescription>
            </Alert>
          ) : (
            <div className="space-y-2">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <strong>NEXT_PUBLIC_SUPABASE_URL:</strong>
                  <div className="text-sm text-muted-foreground break-all">
                    {envVars.NEXT_PUBLIC_SUPABASE_URL}
                  </div>
                </div>
                <div>
                  <strong>NEXT_PUBLIC_SUPABASE_ANON_KEY:</strong>
                  <div className="text-sm text-muted-foreground">
                    {envVars.NEXT_PUBLIC_SUPABASE_ANON_KEY}
                  </div>
                </div>
                <div>
                  <strong>SUPABASE_SERVICE_ROLE_KEY:</strong>
                  <div className="text-sm text-muted-foreground">
                    {envVars.SUPABASE_SERVICE_ROLE_KEY}
                  </div>
                </div>
                <div>
                  <strong>NODE_ENV:</strong>
                  <div className="text-sm text-muted-foreground">
                    {envVars.NODE_ENV}
                  </div>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
