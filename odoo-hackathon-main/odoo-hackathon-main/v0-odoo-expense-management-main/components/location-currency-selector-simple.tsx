"use client"

import React, { useState, useEffect } from 'react'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Loader2, MapPin, Currency, Globe } from "lucide-react"

interface LocationCurrencySelectorProps {
  onLocationChange?: (location: string) => void
  onCurrencyChange?: (currency: string) => void
  initialLocation?: string
  initialCurrency?: string
  showAmountInput?: boolean
  onAmountChange?: (amount: number) => void
}

// Pre-defined countries with their currencies for better performance
const COUNTRIES_WITH_CURRENCIES = [
  { name: 'United States', currency: 'USD', symbol: '$' },
  { name: 'United Kingdom', currency: 'GBP', symbol: '£' },
  { name: 'Germany', currency: 'EUR', symbol: '€' },
  { name: 'France', currency: 'EUR', symbol: '€' },
  { name: 'Italy', currency: 'EUR', symbol: '€' },
  { name: 'Spain', currency: 'EUR', symbol: '€' },
  { name: 'Netherlands', currency: 'EUR', symbol: '€' },
  { name: 'Japan', currency: 'JPY', symbol: '¥' },
  { name: 'China', currency: 'CNY', symbol: '¥' },
  { name: 'India', currency: 'INR', symbol: '₹' },
  { name: 'Canada', currency: 'CAD', symbol: 'C$' },
  { name: 'Australia', currency: 'AUD', symbol: 'A$' },
  { name: 'Brazil', currency: 'BRL', symbol: 'R$' },
  { name: 'Mexico', currency: 'MXN', symbol: '$' },
  { name: 'South Korea', currency: 'KRW', symbol: '₩' },
  { name: 'Singapore', currency: 'SGD', symbol: 'S$' },
  { name: 'Hong Kong', currency: 'HKD', symbol: 'HK$' },
  { name: 'Switzerland', currency: 'CHF', symbol: 'CHF' },
  { name: 'Sweden', currency: 'SEK', symbol: 'kr' },
  { name: 'Norway', currency: 'NOK', symbol: 'kr' },
  { name: 'Denmark', currency: 'DKK', symbol: 'kr' },
  { name: 'New Zealand', currency: 'NZD', symbol: 'NZ$' },
  { name: 'South Africa', currency: 'ZAR', symbol: 'R' },
  { name: 'Turkey', currency: 'TRY', symbol: '₺' },
  { name: 'Russia', currency: 'RUB', symbol: '₽' },
  { name: 'Thailand', currency: 'THB', symbol: '฿' },
  { name: 'Malaysia', currency: 'MYR', symbol: 'RM' },
  { name: 'Indonesia', currency: 'IDR', symbol: 'Rp' },
  { name: 'Philippines', currency: 'PHP', symbol: '₱' },
  { name: 'Vietnam', currency: 'VND', symbol: '₫' },
  { name: 'Poland', currency: 'PLN', symbol: 'zł' },
  { name: 'Czech Republic', currency: 'CZK', symbol: 'Kč' },
  { name: 'Hungary', currency: 'HUF', symbol: 'Ft' },
  { name: 'Romania', currency: 'RON', symbol: 'lei' },
  { name: 'Bulgaria', currency: 'BGN', symbol: 'лв' },
  { name: 'Croatia', currency: 'HRK', symbol: 'kn' },
  { name: 'Israel', currency: 'ILS', symbol: '₪' },
  { name: 'Saudi Arabia', currency: 'SAR', symbol: '﷼' },
  { name: 'UAE', currency: 'AED', symbol: 'د.إ' },
  { name: 'Egypt', currency: 'EGP', symbol: '£' },
  { name: 'Nigeria', currency: 'NGN', symbol: '₦' },
  { name: 'Kenya', currency: 'KES', symbol: 'KSh' },
  { name: 'Argentina', currency: 'ARS', symbol: '$' },
  { name: 'Chile', currency: 'CLP', symbol: '$' },
  { name: 'Colombia', currency: 'COP', symbol: '$' },
  { name: 'Peru', currency: 'PEN', symbol: 'S/' },
  { name: 'Venezuela', currency: 'VES', symbol: 'Bs' }
]

export function LocationCurrencySelector({ 
  onLocationChange,
  onCurrencyChange,
  initialLocation = '',
  initialCurrency = '',
  showAmountInput = false,
  onAmountChange
}: LocationCurrencySelectorProps) {
  const [selectedLocation, setSelectedLocation] = useState(initialLocation)
  const [selectedCurrency, setSelectedCurrency] = useState(initialCurrency)
  const [amount, setAmount] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    if (initialLocation) {
      setSelectedLocation(initialLocation)
    }
    if (initialCurrency) {
      setSelectedCurrency(initialCurrency)
    }
  }, [initialLocation, initialCurrency])

  const handleLocationChange = (location: string) => {
    setSelectedLocation(location)
    onLocationChange?.(location)
    
    // Auto-select currency based on location
    const country = COUNTRIES_WITH_CURRENCIES.find(c => c.name === location)
    if (country) {
      setSelectedCurrency(country.currency)
      onCurrencyChange?.(country.currency)
    }
  }

  const handleAmountChange = (value: string) => {
    setAmount(value)
    const numAmount = parseFloat(value) || 0
    onAmountChange?.(numAmount)
  }

  const getCurrencySymbol = (currency: string) => {
    const country = COUNTRIES_WITH_CURRENCIES.find(c => c.currency === currency)
    return country ? country.symbol : currency
  }

  const getCurrencyName = (currency: string) => {
    const currencyNames: Record<string, string> = {
      'USD': 'US Dollar',
      'EUR': 'Euro',
      'GBP': 'British Pound',
      'JPY': 'Japanese Yen',
      'CAD': 'Canadian Dollar',
      'AUD': 'Australian Dollar',
      'INR': 'Indian Rupee',
      'CHF': 'Swiss Franc',
      'CNY': 'Chinese Yuan',
      'KRW': 'South Korean Won',
      'SGD': 'Singapore Dollar',
      'HKD': 'Hong Kong Dollar',
      'NZD': 'New Zealand Dollar',
      'MXN': 'Mexican Peso',
      'BRL': 'Brazilian Real',
      'RUB': 'Russian Ruble',
      'ZAR': 'South African Rand',
      'TRY': 'Turkish Lira',
      'SEK': 'Swedish Krona',
      'NOK': 'Norwegian Krone',
      'DKK': 'Danish Krone'
    }
    return currencyNames[currency] || currency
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
          <div className="space-y-2">
            <Label htmlFor="location">Company Location</Label>
            <Select value={selectedLocation} onValueChange={handleLocationChange}>
              <SelectTrigger id="location">
                <SelectValue placeholder="Select company location" />
              </SelectTrigger>
              <SelectContent>
                {COUNTRIES_WITH_CURRENCIES.map((country) => (
                  <SelectItem key={country.name} value={country.name}>
                    <div className="flex items-center gap-2">
                      <Globe className="h-4 w-4" />
                      <span>{country.name}</span>
                      <span className="text-sm text-muted-foreground">
                        ({country.currency})
                      </span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {selectedLocation && (
            <div className="space-y-2">
              <Label htmlFor="currency">Currency (Auto-selected)</Label>
              <div className="flex items-center gap-2 p-3 border rounded-lg bg-muted/50">
                <Currency className="h-4 w-4 text-muted-foreground" />
                <span className="font-medium">
                  {getCurrencySymbol(selectedCurrency)} {selectedCurrency}
                </span>
                <span className="text-sm text-muted-foreground">
                  - {getCurrencyName(selectedCurrency)}
                </span>
              </div>
            </div>
          )}

          {showAmountInput && (
            <div className="space-y-2">
              <Label htmlFor="amount">Amount</Label>
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">
                  {getCurrencySymbol(selectedCurrency)}
                </span>
                <input
                  id="amount"
                  type="number"
                  step="0.01"
                  value={amount}
                  onChange={(e) => handleAmountChange(e.target.value)}
                  placeholder="Enter amount"
                  className="flex-1 px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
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
