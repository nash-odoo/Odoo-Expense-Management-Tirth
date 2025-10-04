"use client"

import React, { useState, useEffect } from 'react'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Loader2, MapPin, Currency, Globe } from "lucide-react"
import { 
  APIIntegrationService,
  type Country,
  type CurrencyRate 
} from "@/lib/api-integration-service"

interface LocationCurrencySelectorProps {
  onLocationChange?: (location: string) => void
  onCurrencyChange?: (currency: string) => void
  initialLocation?: string
  initialCurrency?: string
  showAmountInput?: boolean
  onAmountChange?: (amount: number) => void
}

export function LocationCurrencySelector({ 
  onLocationChange,
  onCurrencyChange,
  initialLocation = '',
  initialCurrency = '',
  showAmountInput = false,
  onAmountChange
}: LocationCurrencySelectorProps) {
  const [countries, setCountries] = useState<Country[]>([])
  const [selectedLocation, setSelectedLocation] = useState(initialLocation)
  const [selectedCurrency, setSelectedCurrency] = useState(initialCurrency)
  const [amount, setAmount] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [locationCurrencies, setLocationCurrencies] = useState<Record<string, string>>({})

  useEffect(() => {
    loadCountries()
  }, [])

  useEffect(() => {
    if (selectedLocation && locationCurrencies[selectedLocation]) {
      const currency = locationCurrencies[selectedLocation]
      setSelectedCurrency(currency)
      onCurrencyChange?.(currency)
    }
  }, [selectedLocation, locationCurrencies, onCurrencyChange])

  const loadCountries = async () => {
    try {
      setIsLoading(true)
      setError(null)
      const countriesData = await APIIntegrationService.getCountriesWithCurrencies()
      setCountries(countriesData)
      
      // Create location to currency mapping
      const locationCurrencyMap: Record<string, string> = {}
      countriesData.forEach(country => {
        const currencies = Object.keys(country.currencies)
        if (currencies.length > 0) {
          // Use the first (primary) currency for the country
          locationCurrencyMap[country.name] = currencies[0]
        }
      })
      setLocationCurrencies(locationCurrencyMap)
    } catch (err) {
      setError('Failed to load countries. Using fallback data.')
      console.error('Error loading countries:', err)
    } finally {
      setIsLoading(false)
    }
  }

  const handleLocationChange = (location: string) => {
    setSelectedLocation(location)
    onLocationChange?.(location)
    
    // Auto-select currency based on location
    if (locationCurrencies[location]) {
      const currency = locationCurrencies[location]
      setSelectedCurrency(currency)
      onCurrencyChange?.(currency)
    }
  }

  const handleAmountChange = (value: string) => {
    setAmount(value)
    const numAmount = parseFloat(value) || 0
    onAmountChange?.(numAmount)
  }

  const getCurrencySymbol = (currency: string) => {
    return APIIntegrationService.getCurrencySymbol(currency)
  }

  const getCurrencyName = (currency: string) => {
    const popularCurrencies = APIIntegrationService.getPopularCurrencies()
    const currencyInfo = popularCurrencies.find(c => c.code === currency)
    return currencyInfo ? currencyInfo.name : currency
  }

  const getCountryCurrencies = (countryName: string) => {
    const country = countries.find(c => c.name === countryName)
    return country ? Object.keys(country.currencies) : []
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MapPin className="h-5 w-5" />
            Company Location & Currency
          </CardTitle>
          <CardDescription>
            Select your company location and currency will be automatically selected
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="space-y-2">
            <Label htmlFor="location">Company Location</Label>
            <Select value={selectedLocation} onValueChange={handleLocationChange}>
              <SelectTrigger id="location">
                <SelectValue placeholder="Select company location" />
              </SelectTrigger>
              <SelectContent>
                {countries.map((country) => (
                  <SelectItem key={country.name} value={country.name}>
                    <div className="flex items-center gap-2">
                      <Globe className="h-4 w-4" />
                      <span>{country.name}</span>
                      {Object.keys(country.currencies).length > 0 && (
                        <span className="text-sm text-muted-foreground">
                          ({Object.keys(country.currencies).join(', ')})
                        </span>
                      )}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {selectedLocation && (
            <div className="space-y-2">
              <Label htmlFor="currency">Currency (Auto-selected)</Label>
              <div className="flex items-center gap-2">
                <Currency className="h-4 w-4 text-muted-foreground" />
                <span className="font-medium">
                  {getCurrencySymbol(selectedCurrency)} {selectedCurrency}
                </span>
                <span className="text-sm text-muted-foreground">
                  - {getCurrencyName(selectedCurrency)}
                </span>
              </div>
              {getCountryCurrencies(selectedLocation).length > 1 && (
                <div className="text-sm text-muted-foreground">
                  Available currencies: {getCountryCurrencies(selectedLocation).join(', ')}
                </div>
              )}
            </div>
          )}

          {showAmountInput && (
            <div className="space-y-2">
              <Label htmlFor="amount">Amount</Label>
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">
                  {getCurrencySymbol(selectedCurrency)}
                </span>
                <Input
                  id="amount"
                  type="number"
                  step="0.01"
                  value={amount}
                  onChange={(e) => handleAmountChange(e.target.value)}
                  placeholder="Enter amount"
                  className="flex-1"
                />
              </div>
            </div>
          )}

          {isLoading && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" />
              Loading countries and currencies...
            </div>
          )}
        </CardContent>
      </Card>

      {selectedLocation && selectedCurrency && (
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Location Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="font-medium">Location:</span>
                <div className="text-muted-foreground">{selectedLocation}</div>
              </div>
              <div>
                <span className="font-medium">Currency:</span>
                <div className="text-muted-foreground">
                  {getCurrencySymbol(selectedCurrency)} {selectedCurrency}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

// Simplified version for company setup
export function CompanyLocationSelector({ 
  onLocationChange,
  onCurrencyChange,
  initialLocation = '',
  initialCurrency = ''
}: {
  onLocationChange?: (location: string) => void
  onCurrencyChange?: (currency: string) => void
  initialLocation?: string
  initialCurrency?: string
}) {
  return (
    <LocationCurrencySelector
      onLocationChange={onLocationChange}
      onCurrencyChange={onCurrencyChange}
      initialLocation={initialLocation}
      initialCurrency={initialCurrency}
      showAmountInput={false}
    />
  )
}

// Enhanced version with amount input for expense creation
export function ExpenseLocationCurrencySelector({ 
  onLocationChange,
  onCurrencyChange,
  onAmountChange,
  initialLocation = '',
  initialCurrency = '',
  initialAmount = 0
}: {
  onLocationChange?: (location: string) => void
  onCurrencyChange?: (currency: string) => void
  onAmountChange?: (amount: number) => void
  initialLocation?: string
  initialCurrency?: string
  initialAmount?: number
}) {
  return (
    <LocationCurrencySelector
      onLocationChange={onLocationChange}
      onCurrencyChange={onCurrencyChange}
      onAmountChange={onAmountChange}
      initialLocation={initialLocation}
      initialCurrency={initialCurrency}
      showAmountInput={true}
    />
  )
}
