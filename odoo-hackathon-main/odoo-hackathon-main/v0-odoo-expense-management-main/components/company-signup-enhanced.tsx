"use client"

import React, { useState } from 'react'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Building2, User, CheckCircle, Loader2 } from "lucide-react"
import { CompanyLocationSelector } from "./location-currency-selector-simple"
import { createCompanyWithAdmin, saveCompanyAndAdmin, validateCompanyCreationData } from "@/lib/auto-admin-creation"
import type { AutoAdminCreationData } from "@/lib/auto-admin-creation"

interface CompanySignupEnhancedProps {
  onCompanyCreated?: (company: any, admin: any) => void
  onSignupComplete?: () => void
}

export function CompanySignupEnhanced({ 
  onCompanyCreated,
  onSignupComplete 
}: CompanySignupEnhancedProps) {
  const [formData, setFormData] = useState<AutoAdminCreationData>({
    companyName: '',
    companyLocation: '',
    companyCurrency: '',
    adminEmail: '',
    adminName: ''
  })
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [step, setStep] = useState(1)

  const handleLocationChange = (location: string) => {
    setFormData({ ...formData, companyLocation: location })
  }

  const handleCurrencyChange = (currency: string) => {
    setFormData({ ...formData, companyCurrency: currency })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    // Validate form data
    const validation = validateCompanyCreationData(formData)
    if (!validation.valid) {
      setError(validation.errors.join(', '))
      return
    }

    try {
      setIsLoading(true)
      setError(null)

      // Create company and admin
      const { company, admin } = createCompanyWithAdmin(formData)
      
      // Save to localStorage
      saveCompanyAndAdmin(company, admin, formData.adminPassword)
      
      // Call callbacks
      onCompanyCreated?.(company, admin)
      
      setSuccess(true)
      setStep(2)
      
      // Auto-redirect after 2 seconds
      setTimeout(() => {
        onSignupComplete?.()
      }, 2000)
      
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

            <CompanyLocationSelector
              onLocationChange={handleLocationChange}
              onCurrencyChange={handleCurrencyChange}
              initialLocation={formData.companyLocation}
              initialCurrency={formData.companyCurrency}
            />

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
              disabled={isLoading || !formData.companyName || !formData.companyLocation || !formData.companyCurrency || !formData.adminName || !formData.adminEmail}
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
