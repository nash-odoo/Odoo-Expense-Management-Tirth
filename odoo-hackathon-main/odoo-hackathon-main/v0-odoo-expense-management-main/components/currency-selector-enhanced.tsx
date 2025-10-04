"use client"

import React, { useState, useEffect } from 'react'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Loader2, RefreshCw, Calculator, Globe, TrendingUp } from "lucide-react"
import { 
  APIIntegrationService,
  type Country,
  type CurrencyRate 
} from "@/lib/api-integration-service"

interface CurrencySelectorProps {
  onCurrencyChange?: (currency: string) => void
  onAmountChange?: (amount: number) => void
  initialCurrency?: string
  initialAmount?: number
}

export function CurrencySelectorEnhanced({ 
  onCurrencyChange, 
  onAmountChange, 
  initialCurrency = 'USD',
  initialAmount = 0
}: CurrencySelectorProps) {
  const [countries, setCountries] = useState<Country[]>([])
  const [exchangeRates, setExchangeRates] = useState<CurrencyRate[]>([])
  const [selectedCurrency, setSelectedCurrency] = useState(initialCurrency)
  const [amount, setAmount] = useState(initialAmount.toString())
  const [convertedAmount, setConvertedAmount] = useState<number>(0)
  const [targetCurrency, setTargetCurrency] = useState('EUR')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [lastUpdated, setLastUpdated] = useState<string | null>(null)

  useEffect(() => {
    loadCountries()
    loadExchangeRates(selectedCurrency)
  }, [])

  const loadCountries = async () => {
    try {
      setIsLoading(true)
      setError(null)
      const countriesData = await APIIntegrationService.getCountriesWithCurrencies()
      setCountries(countriesData)
    } catch (err) {
      setError('Failed to load countries. Using fallback data.')
      console.error('Error loading countries:', err)
    } finally {
      setIsLoading(false)
    }
  }

  const loadExchangeRates = async (currency: string) => {
    try {
      setIsLoading(true)
      setError(null)
      const rates = await APIIntegrationService.getExchangeRatesWithCache(currency)
      setExchangeRates(rates)
      setLastUpdated(new Date().toLocaleString())
    } catch (err) {
      setError('Failed to load exchange rates. Using fallback data.')
      console.error('Error loading exchange rates:', err)
    } finally {
      setIsLoading(false)
    }
  }

  const handleCurrencyChange = (currency: string) => {
    setSelectedCurrency(currency)
    onCurrencyChange?.(currency)
    loadExchangeRates(currency)
  }

  const handleAmountChange = (value: string) => {
    setAmount(value)
    const numAmount = parseFloat(value) || 0
    onAmountChange?.(numAmount)
    convertAmount(numAmount, selectedCurrency, targetCurrency)
  }

  const convertAmount = async (amount: number, from: string, to: string) => {
    if (amount <= 0 || from === to) {
      setConvertedAmount(amount)
      return
    }

    try {
      const converted = await APIIntegrationService.convertCurrency(amount, from, to)
      setConvertedAmount(converted)
    } catch (err) {
      console.error('Error converting currency:', err)
      setConvertedAmount(amount)
    }
  }

  const handleTargetCurrencyChange = (currency: string) => {
    setTargetCurrency(currency)
    convertAmount(parseFloat(amount) || 0, selectedCurrency, currency)
  }

  const refreshRates = () => {
    loadExchangeRates(selectedCurrency)
  }

  const getPopularCurrencies = () => {
    return APIIntegrationService.getPopularCurrencies()
  }

  const formatCurrency = (amount: number, currency: string) => {
    return APIIntegrationService.formatCurrency(amount, currency)
  }

  const getCurrencySymbol = (currency: string) => {
    return APIIntegrationService.getCurrencySymbol(currency)
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Globe className="h-5 w-5" />
            Currency & Exchange Rates
          </CardTitle>
          <CardDescription>
            Real-time currency data from RestCountries and ExchangeRate APIs
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="base-currency">Base Currency</Label>
              <Select value={selectedCurrency} onValueChange={handleCurrencyChange}>
                <SelectTrigger id="base-currency">
                  <SelectValue placeholder="Select currency" />
                </SelectTrigger>
                <SelectContent>
                  {getPopularCurrencies().map((currency) => (
                    <SelectItem key={currency.code} value={currency.code}>
                      {currency.symbol} {currency.code} - {currency.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="amount">Amount</Label>
              <Input
                id="amount"
                type="number"
                step="0.01"
                value={amount}
                onChange={(e) => handleAmountChange(e.target.value)}
                placeholder="Enter amount"
              />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              onClick={refreshRates}
              disabled={isLoading}
              variant="outline"
              size="sm"
            >
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <RefreshCw className="h-4 w-4" />
              )}
              Refresh Rates
            </Button>
            {lastUpdated && (
              <span className="text-sm text-muted-foreground">
                Last updated: {lastUpdated}
              </span>
            )}
          </div>

          {amount && parseFloat(amount) > 0 && (
            <div className="space-y-2">
              <Label htmlFor="target-currency">Convert to</Label>
              <Select value={targetCurrency} onValueChange={handleTargetCurrencyChange}>
                <SelectTrigger id="target-currency">
                  <SelectValue placeholder="Select target currency" />
                </SelectTrigger>
                <SelectContent>
                  {getPopularCurrencies()
                    .filter(currency => currency.code !== selectedCurrency)
                    .map((currency) => (
                      <SelectItem key={currency.code} value={currency.code}>
                        {currency.symbol} {currency.code} - {currency.name}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>
          )}
        </CardContent>
      </Card>

      {amount && parseFloat(amount) > 0 && convertedAmount > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calculator className="h-5 w-5" />
              Currency Conversion
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center space-y-2">
              <div className="text-2xl font-bold">
                {formatCurrency(parseFloat(amount), selectedCurrency)}
              </div>
              <div className="text-muted-foreground">equals</div>
              <div className="text-3xl font-bold text-primary">
                {formatCurrency(convertedAmount, targetCurrency)}
              </div>
              <div className="text-sm text-muted-foreground">
                {getCurrencySymbol(selectedCurrency)}1 = {getCurrencySymbol(targetCurrency)}{(convertedAmount / parseFloat(amount)).toFixed(4)}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {exchangeRates.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Exchange Rates ({selectedCurrency})
            </CardTitle>
            <CardDescription>
              Current exchange rates for {selectedCurrency}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
              {exchangeRates.slice(0, 12).map((rate) => (
                <div key={rate.to} className="flex justify-between items-center p-2 border rounded">
                  <span className="font-medium">{rate.to}</span>
                  <span className="text-sm text-muted-foreground">
                    {rate.rate.toFixed(4)}
                  </span>
                </div>
              ))}
            </div>
            {exchangeRates.length > 12 && (
              <div className="text-sm text-muted-foreground mt-2">
                Showing 12 of {exchangeRates.length} currencies
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {countries.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Available Countries & Currencies</CardTitle>
            <CardDescription>
              {countries.length} countries with currency information
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 max-h-64 overflow-y-auto">
              {countries.slice(0, 20).map((country, index) => (
                <div key={index} className="flex justify-between items-center p-2 border rounded">
                  <span className="font-medium">{country.name}</span>
                  <span className="text-sm text-muted-foreground">
                    {Object.keys(country.currencies).join(', ')}
                  </span>
                </div>
              ))}
            </div>
            {countries.length > 20 && (
              <div className="text-sm text-muted-foreground mt-2">
                Showing 20 of {countries.length} countries
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}
