"use client"

import React, { useState } from 'react'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Building2, User, CheckCircle, Loader2 } from "lucide-react"
import { useAuth } from "@/lib/auth-context-supabase"
import type { Company } from "@/lib/types-enhanced"

interface CompanySignupFallbackProps {
  onCompanyCreated?: (company: any, admin: any) => void
  onSignupComplete?: () => void
}

// Simple list of countries with their currencies
const COUNTRIES = [
  { name: 'United States', currency: 'USD' },
  { name: 'United Kingdom', currency: 'GBP' },
  { name: 'Germany', currency: 'EUR' },
  { name: 'France', currency: 'EUR' },
  { name: 'Italy', currency: 'EUR' },
  { name: 'Spain', currency: 'EUR' },
  { name: 'Netherlands', currency: 'EUR' },
  { name: 'Japan', currency: 'JPY' },
  { name: 'China', currency: 'CNY' },
  { name: 'India', currency: 'INR' },
  { name: 'Canada', currency: 'CAD' },
  { name: 'Australia', currency: 'AUD' },
  { name: 'Brazil', currency: 'BRL' },
  { name: 'Mexico', currency: 'MXN' },
  { name: 'South Korea', currency: 'KRW' },
  { name: 'Singapore', currency: 'SGD' },
  { name: 'Hong Kong', currency: 'HKD' },
  { name: 'Switzerland', currency: 'CHF' },
  { name: 'Sweden', currency: 'SEK' },
  { name: 'Norway', currency: 'NOK' },
  { name: 'Denmark', currency: 'DKK' },
  { name: 'New Zealand', currency: 'NZD' },
  { name: 'South Africa', currency: 'ZAR' },
  { name: 'Turkey', currency: 'TRY' },
  { name: 'Russia', currency: 'RUB' },
  { name: 'Thailand', currency: 'THB' },
  { name: 'Malaysia', currency: 'MYR' },
  { name: 'Indonesia', currency: 'IDR' },
  { name: 'Philippines', currency: 'PHP' },
  { name: 'Vietnam', currency: 'VND' },
  { name: 'Poland', currency: 'PLN' },
  { name: 'Czech Republic', currency: 'CZK' },
  { name: 'Hungary', currency: 'HUF' },
  { name: 'Romania', currency: 'RON' },
  { name: 'Bulgaria', currency: 'BGN' },
  { name: 'Croatia', currency: 'HRK' },
  { name: 'Israel', currency: 'ILS' },
  { name: 'Saudi Arabia', currency: 'SAR' },
  { name: 'UAE', currency: 'AED' },
  { name: 'Egypt', currency: 'EGP' },
  { name: 'Nigeria', currency: 'NGN' },
  { name: 'Kenya', currency: 'KES' },
  { name: 'Argentina', currency: 'ARS' },
  { name: 'Chile', currency: 'CLP' },
  { name: 'Colombia', currency: 'COP' },
  { name: 'Peru', currency: 'PEN' },
  { name: 'Venezuela', currency: 'VES' }
]

export function CompanySignupFallback({ 
  onCompanyCreated,
  onSignupComplete 
}: CompanySignupFallbackProps) {
  const { signupWithCompany } = useAuth()
  const [formData, setFormData] = useState({
    companyName: '',
    companyLocation: '',
    companyCurrency: '',
    adminEmail: '',
    adminName: '',
    adminPassword: ''
  })
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [step, setStep] = useState(1)

  const handleLocationChange = (location: string) => {
    const country = COUNTRIES.find(c => c.name === location)
    const currency = country ? country.currency : 'USD'
    
    setFormData({ 
      ...formData, 
      companyLocation: location,
      companyCurrency: currency
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    // Basic validation
    if (!formData.companyName || !formData.companyLocation || !formData.companyCurrency || 
        !formData.adminName || !formData.adminEmail || !formData.adminPassword) {
      setError('All fields are required')
      return
    }

    if (formData.adminPassword.length < 6) {
      setError('Password must be at least 6 characters long')
      return
    }

    try {
      setIsLoading(true)
      setError(null)

      // Create company data
      const companyData: Partial<Company> = {
        name: formData.companyName,
        currency: formData.companyCurrency,
        country: formData.companyLocation
      }

      // Use Supabase signup
      const success = await signupWithCompany(
        formData.adminEmail,
        formData.adminPassword,
        formData.adminName,
        companyData
      )

      if (success) {
        setSuccess(true)
        setStep(2)
        
        // Auto-redirect after 2 seconds
        setTimeout(() => {
          onSignupComplete?.()
        }, 2000)
      } else {
        setError('Failed to create company. Please try again.')
      }
      
    } catch (err) {
      console.error('Error creating company:', err)
      setError('Failed to create company. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  if (step === 2) {
    return (
      <Card className="max-w-2xl mx-auto">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-green-600">
            <CheckCircle className="h-6 w-6" />
            Company Created Successfully!
          </CardTitle>
          <CardDescription>
            Your company and admin account have been set up
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="font-medium">Company:</span>
              <span>{formData.companyName}</span>
            </div>
            <div className="flex justify-between">
              <span className="font-medium">Location:</span>
              <span>{formData.companyLocation}</span>
            </div>
            <div className="flex justify-between">
              <span className="font-medium">Currency:</span>
              <span>{formData.companyCurrency}</span>
            </div>
            <div className="flex justify-between">
              <span className="font-medium">Admin:</span>
              <span>{formData.adminName}</span>
            </div>
            <div className="flex justify-between">
              <span className="font-medium">Email:</span>
              <span>{formData.adminEmail}</span>
            </div>
          </div>
          
          <Alert className="border-green-200 bg-green-50">
            <CheckCircle className="h-4 w-4 text-green-600" />
            <AlertDescription className="text-green-800">
              You can now log in as an admin and start managing your company's expense system.
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building2 className="h-6 w-6" />
            Company Setup
          </CardTitle>
          <CardDescription>
            Create your company and admin account to get started
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <div className="space-y-2">
              <Label htmlFor="company-name">
                Company Name <span className="text-destructive">*</span>
              </Label>
              <Input
                id="company-name"
                value={formData.companyName}
                onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                placeholder="Enter your company name"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="company-location">
                Company Location <span className="text-destructive">*</span>
              </Label>
              <Select value={formData.companyLocation} onValueChange={handleLocationChange}>
                <SelectTrigger>
                  <SelectValue placeholder="Select company location" />
                </SelectTrigger>
                <SelectContent>
                  {COUNTRIES.map((country) => (
                    <SelectItem key={country.name} value={country.name}>
                      {country.name} ({country.currency})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {formData.companyLocation && (
              <div className="space-y-2">
                <Label htmlFor="company-currency">
                  Currency (Auto-selected)
                </Label>
                <div className="p-3 border rounded-lg bg-muted/50">
                  <span className="font-medium">{formData.companyCurrency}</span>
                  <span className="text-sm text-muted-foreground ml-2">
                    - Automatically selected based on location
                  </span>
                </div>
              </div>
            )}

            <div className="border-t pt-6">
              <h3 className="text-lg font-medium mb-4 flex items-center gap-2">
                <User className="h-5 w-5" />
                Admin Account
              </h3>
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="admin-name">
                      Admin Name <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="admin-name"
                      value={formData.adminName}
                      onChange={(e) => setFormData({ ...formData, adminName: e.target.value })}
                      placeholder="Enter admin name"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="admin-email">
                      Admin Email <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="admin-email"
                      type="email"
                      value={formData.adminEmail}
                      onChange={(e) => setFormData({ ...formData, adminEmail: e.target.value })}
                      placeholder="Enter admin email"
                      required
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="admin-password">
                    Admin Password <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="admin-password"
                    type="password"
                    value={formData.adminPassword}
                    onChange={(e) => setFormData({ ...formData, adminPassword: e.target.value })}
                    placeholder="Enter admin password"
                    required
                    minLength={6}
                  />
                  <p className="text-sm text-muted-foreground">
                    Password must be at least 6 characters long
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-muted/50 p-4 rounded-lg">
              <h4 className="font-medium mb-2">Admin Permissions</h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Create and manage users (employees, managers)</li>
                <li>• Set user roles and permissions</li>
                <li>• Configure approval rules and workflows</li>
                <li>• View all company expenses</li>
                <li>• Override approvals when needed</li>
                <li>• Access company analytics and reports</li>
              </ul>
            </div>

            <Button
              type="submit"
              disabled={isLoading || !formData.companyName || !formData.companyLocation || !formData.companyCurrency || !formData.adminName || !formData.adminEmail || !formData.adminPassword}
              className="w-full"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Creating Company...
                </>
              ) : (
                'Create Company & Admin Account'
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
