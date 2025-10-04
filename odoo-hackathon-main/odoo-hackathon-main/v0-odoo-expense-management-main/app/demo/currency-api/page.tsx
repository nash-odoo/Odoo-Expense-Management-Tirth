"use client"

import React from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { CurrencySelectorEnhanced } from "@/components/currency-selector-enhanced"
import { LocationCurrencySelector, CompanyLocationSelector } from "@/components/location-currency-selector"
import { CompanySetupEnhanced } from "@/components/company-setup-enhanced"
import { Globe, MapPin, Building2, Calculator } from "lucide-react"

export default function CurrencyAPIDemo() {
  return (
    <div className="container mx-auto py-8 space-y-8">
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold">Currency API Integration Demo</h1>
        <p className="text-muted-foreground">
          Demonstrating RestCountries and ExchangeRate API integration
        </p>
      </div>

      <Tabs defaultValue="currency-selector" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="currency-selector" className="flex items-center gap-2">
            <Calculator className="h-4 w-4" />
            Currency Converter
          </TabsTrigger>
          <TabsTrigger value="location-selector" className="flex items-center gap-2">
            <MapPin className="h-4 w-4" />
            Location Selector
          </TabsTrigger>
          <TabsTrigger value="company-setup" className="flex items-center gap-2">
            <Building2 className="h-4 w-4" />
            Company Setup
          </TabsTrigger>
          <TabsTrigger value="api-info" className="flex items-center gap-2">
            <Globe className="h-4 w-4" />
            API Info
          </TabsTrigger>
        </TabsList>

        <TabsContent value="currency-selector" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Enhanced Currency Converter</CardTitle>
              <CardDescription>
                Real-time currency conversion using ExchangeRate API with caching
              </CardDescription>
            </CardHeader>
            <CardContent>
              <CurrencySelectorEnhanced />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="location-selector" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Location-Based Currency Selection</CardTitle>
              <CardDescription>
                Select a location and currency is automatically selected based on RestCountries API
              </CardDescription>
            </CardHeader>
            <CardContent>
              <LocationCurrencySelector
                onLocationChange={(location) => {
                  console.log('Location selected:', location)
                }}
                onCurrencyChange={(currency) => {
                  console.log('Currency auto-selected:', currency)
                }}
                showAmountInput={true}
                onAmountChange={(amount) => {
                  console.log('Amount changed:', amount)
                }}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="company-setup" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Enhanced Company Setup</CardTitle>
              <CardDescription>
                Company setup with automatic currency selection based on location
              </CardDescription>
            </CardHeader>
            <CardContent>
              <CompanySetupEnhanced
                onCompanyCreate={(companyData) => {
                  console.log('Company created:', companyData)
                  alert(`Company created: ${companyData.name} in ${companyData.location} with currency ${companyData.currency}`)
                }}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="api-info" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Globe className="h-5 w-5" />
                  RestCountries API
                </CardTitle>
                <CardDescription>
                  Country and currency information
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="text-sm">
                  <strong>Endpoint:</strong> https://restcountries.com/v3.1/all?fields=name,currencies
                </div>
                <div className="text-sm">
                  <strong>Features:</strong>
                  <ul className="list-disc list-inside mt-1 space-y-1">
                    <li>250+ countries with currency data</li>
                    <li>Real-time country information</li>
                    <li>Multiple currencies per country</li>
                    <li>Currency symbols and names</li>
                  </ul>
                </div>
                <div className="text-sm">
                  <strong>Usage:</strong> Auto-select currency based on company location
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calculator className="h-5 w-5" />
                  ExchangeRate API
                </CardTitle>
                <CardDescription>
                  Real-time exchange rates
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="text-sm">
                  <strong>Endpoint:</strong> https://v6.exchangerate-api.com/v6/0ac2865f4dc7c4fc3059584f/latest/{baseCurrency}
                </div>
                <div className="text-sm">
                  <strong>Features:</strong>
                  <ul className="list-disc list-inside mt-1 space-y-1">
                    <li>Real-time exchange rates</li>
                    <li>170+ supported currencies</li>
                    <li>1-hour caching for performance</li>
                    <li>Fallback rates for offline use</li>
                  </ul>
                </div>
                <div className="text-sm">
                  <strong>Usage:</strong> Convert amounts between currencies
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Integration Benefits</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <h4 className="font-medium">Automatic Currency Selection</h4>
                  <p className="text-sm text-muted-foreground">
                    When users select a company location, the currency is automatically selected based on the country's primary currency.
                  </p>
                </div>
                <div className="space-y-2">
                  <h4 className="font-medium">Real-time Conversion</h4>
                  <p className="text-sm text-muted-foreground">
                    Convert amounts between currencies using real-time exchange rates with intelligent caching.
                  </p>
                </div>
                <div className="space-y-2">
                  <h4 className="font-medium">Enhanced User Experience</h4>
                  <p className="text-sm text-muted-foreground">
                    Users don't need to manually select currencies - the system intelligently suggests the right currency.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
