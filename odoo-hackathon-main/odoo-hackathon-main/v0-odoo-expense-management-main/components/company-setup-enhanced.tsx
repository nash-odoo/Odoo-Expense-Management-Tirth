"use client"

import React, { useState } from 'react'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Building2, MapPin, Currency, CheckCircle } from "lucide-react"
import { CompanyLocationSelector } from "./location-currency-selector"
import { APIIntegrationService } from "@/lib/api-integration-service"

interface CompanySetupEnhancedProps {
  onCompanyCreate?: (companyData: {
    name: string
    location: string
    currency: string
  }) => void
  initialData?: {
    name?: string
    location?: string
    currency?: string
  }
}

export function CompanySetupEnhanced({ 
  onCompanyCreate,
  initialData = {}
}: CompanySetupEnhancedProps) {
  const [companyName, setCompanyName] = useState(initialData.name || '')
  const [selectedLocation, setSelectedLocation] = useState(initialData.location || '')
  const [selectedCurrency, setSelectedCurrency] = useState(initialData.currency || '')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  const handleLocationChange = (location: string) => {
    setSelectedLocation(location)
  }

  const handleCurrencyChange = (currency: string) => {
    setSelectedCurrency(currency)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!companyName.trim()) {
      setError('Company name is required')
      return
    }
    
    if (!selectedLocation) {
      setError('Please select a company location')
      return
    }
    
    if (!selectedCurrency) {
      setError('Currency is required')
      return
    }

    try {
      setIsLoading(true)
      setError(null)
      
      // Create company data
      const companyData = {
        name: companyName.trim(),
        location: selectedLocation,
        currency: selectedCurrency
      }
      
      // Call the callback
      onCompanyCreate?.(companyData)
      
      setSuccess(true)
    } catch (err) {
      setError('Failed to create company. Please try again.')
      console.error('Error creating company:', err)
    } finally {
      setIsLoading(false)
    }
  }

  const getCurrencySymbol = (currency: string) => {
    return APIIntegrationService.getCurrencySymbol(currency)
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
            Set up your company with location-based currency selection
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            {success && (
              <Alert className="border-green-200 bg-green-50">
                <CheckCircle className="h-4 w-4 text-green-600" />
                <AlertDescription className="text-green-800">
                  Company created successfully! Currency automatically selected based on location.
                </AlertDescription>
              </Alert>
            )}

            <div className="space-y-2">
              <Label htmlFor="company-name">
                Company Name <span className="text-destructive">*</span>
              </Label>
              <Input
                id="company-name"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="Enter your company name"
                required
              />
            </div>

            <CompanyLocationSelector
              onLocationChange={handleLocationChange}
              onCurrencyChange={handleCurrencyChange}
              initialLocation={selectedLocation}
              initialCurrency={selectedCurrency}
            />

            {selectedLocation && selectedCurrency && (
              <Card className="bg-muted/50">
                <CardContent className="pt-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm">
                      <Building2 className="h-4 w-4" />
                      <span className="font-medium">Company:</span>
                      <span>{companyName || 'Your Company'}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <MapPin className="h-4 w-4" />
                      <span className="font-medium">Location:</span>
                      <span>{selectedLocation}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <Currency className="h-4 w-4" />
                      <span className="font-medium">Currency:</span>
                      <span>
                        {getCurrencySymbol(selectedCurrency)} {selectedCurrency}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            <div className="flex gap-3">
              <Button
                type="submit"
                disabled={isLoading || !companyName.trim() || !selectedLocation || !selectedCurrency}
                className="flex-1"
              >
                {isLoading ? 'Creating Company...' : 'Create Company'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}

// Enhanced onboarding component
export function EnhancedOnboarding() {
  const [step, setStep] = useState(1)
  const [companyData, setCompanyData] = useState<{
    name: string
    location: string
    currency: string
  } | null>(null)

  const handleCompanyCreate = (data: { name: string; location: string; currency: string }) => {
    setCompanyData(data)
    setStep(2)
  }

  const handleComplete = () => {
    // Save to localStorage or send to API
    if (companyData) {
      localStorage.setItem('company', JSON.stringify(companyData))
      // Redirect to dashboard or next step
      window.location.href = '/dashboard'
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto py-8">
        {step === 1 && (
          <CompanySetupEnhanced onCompanyCreate={handleCompanyCreate} />
        )}
        
        {step === 2 && companyData && (
          <Card className="max-w-2xl mx-auto">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle className="h-6 w-6 text-green-600" />
                Company Created Successfully!
              </CardTitle>
              <CardDescription>
                Your company has been set up with location-based currency selection
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="font-medium">Company Name:</span>
                  <span>{companyData.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium">Location:</span>
                  <span>{companyData.location}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium">Currency:</span>
                  <span>
                    {APIIntegrationService.getCurrencySymbol(companyData.currency)} {companyData.currency}
                  </span>
                </div>
              </div>
              
              <Button onClick={handleComplete} className="w-full">
                Continue to Dashboard
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
