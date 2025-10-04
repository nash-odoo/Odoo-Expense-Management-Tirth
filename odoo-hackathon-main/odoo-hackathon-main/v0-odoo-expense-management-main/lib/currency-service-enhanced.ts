/**
 * Enhanced Currency Service with Country and Exchange Rate APIs
 * Integrates with RestCountries and ExchangeRate APIs
 */

import type { Country, CurrencyRate, RestCountriesResponse, ExchangeRateResponse } from "./types-enhanced"

/**
 * Get all countries with their currencies
 */
export async function getCountriesWithCurrencies(): Promise<Country[]> {
  try {
    const response = await fetch('https://restcountries.com/v3.1/all?fields=name,currencies')
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }
    
    const data: RestCountriesResponse[] = await response.json()
    
    return data.map(country => ({
      name: country.name.common,
      currencies: country.currencies || {}
    }))
  } catch (error) {
    console.error('Error fetching countries:', error)
    // Return fallback data
    return getFallbackCountries()
  }
}

/**
 * Get exchange rates for a base currency using the provided API
 */
export async function getExchangeRates(baseCurrency: string): Promise<CurrencyRate[]> {
  try {
    const response = await fetch(`https://v6.exchangerate-api.com/v6/0ac2865f4dc7c4fc3059584f/latest/${baseCurrency}`)
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }
    
    const data: ExchangeRateResponse = await response.json()
    
    return Object.entries(data.rates).map(([currency, rate]) => ({
      from: baseCurrency,
      to: currency,
      rate: rate,
      lastUpdated: data.date
    }))
  } catch (error) {
    console.error('Error fetching exchange rates:', error)
    // Return fallback rates
    return getFallbackExchangeRates(baseCurrency)
  }
}

/**
 * Convert amount from one currency to another
 */
export async function convertCurrency(
  amount: number, 
  fromCurrency: string, 
  toCurrency: string
): Promise<number> {
  if (fromCurrency === toCurrency) {
    return amount
  }
  
  try {
    const rates = await getExchangeRates(fromCurrency)
    const rate = rates.find(r => r.to === toCurrency)
    
    if (!rate) {
      throw new Error(`Exchange rate not found for ${fromCurrency} to ${toCurrency}`)
    }
    
    return amount * rate.rate
  } catch (error) {
    console.error('Error converting currency:', error)
    return amount // Return original amount if conversion fails
  }
}

/**
 * Get currency symbol for a currency code
 */
export function getCurrencySymbol(currencyCode: string): string {
  const symbols: Record<string, string> = {
    'USD': '$',
    'EUR': '€',
    'GBP': '£',
    'JPY': '¥',
    'CAD': 'C$',
    'AUD': 'A$',
    'INR': '₹',
    'CHF': 'CHF',
    'CNY': '¥',
    'KRW': '₩',
    'SGD': 'S$',
    'HKD': 'HK$',
    'NZD': 'NZ$',
    'MXN': '$',
    'BRL': 'R$',
    'RUB': '₽',
    'ZAR': 'R',
    'TRY': '₺',
    'SEK': 'kr',
    'NOK': 'kr',
    'DKK': 'kr'
  }
  
  return symbols[currencyCode] || currencyCode
}

/**
 * Format currency amount with proper symbol and decimals
 */
export function formatCurrency(amount: number, currency: string, locale: string = 'en-US'): string {
  const symbol = getCurrencySymbol(currency)
  
  // Determine decimal places based on currency
  const decimalPlaces = getDecimalPlaces(currency)
  
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: decimalPlaces,
    maximumFractionDigits: decimalPlaces
  }).format(amount)
}

/**
 * Get decimal places for a currency
 */
function getDecimalPlaces(currency: string): number {
  // Most currencies use 2 decimal places, but some use 0
  const zeroDecimalCurrencies = ['JPY', 'KRW', 'VND', 'IDR']
  return zeroDecimalCurrencies.includes(currency) ? 0 : 2
}

/**
 * Get fallback countries data
 */
function getFallbackCountries(): Country[] {
  return [
    {
      name: 'United States',
      currencies: {
        'USD': {
          name: 'US Dollar',
          symbol: '$'
        }
      }
    },
    {
      name: 'United Kingdom',
      currencies: {
        'GBP': {
          name: 'British Pound',
          symbol: '£'
        }
      }
    },
    {
      name: 'Germany',
      currencies: {
        'EUR': {
          name: 'Euro',
          symbol: '€'
        }
      }
    },
    {
      name: 'Japan',
      currencies: {
        'JPY': {
          name: 'Japanese Yen',
          symbol: '¥'
        }
      }
    },
    {
      name: 'Canada',
      currencies: {
        'CAD': {
          name: 'Canadian Dollar',
          symbol: 'C$'
        }
      }
    },
    {
      name: 'Australia',
      currencies: {
        'AUD': {
          name: 'Australian Dollar',
          symbol: 'A$'
        }
      }
    },
    {
      name: 'India',
      currencies: {
        'INR': {
          name: 'Indian Rupee',
          symbol: '₹'
        }
      }
    }
  ]
}

/**
 * Get fallback exchange rates
 */
function getFallbackExchangeRates(baseCurrency: string): CurrencyRate[] {
  const fallbackRates: Record<string, Record<string, number>> = {
    'USD': {
      'EUR': 0.85,
      'GBP': 0.73,
      'JPY': 110.0,
      'CAD': 1.25,
      'AUD': 1.35,
      'INR': 75.0,
      'CHF': 0.92,
      'CNY': 6.45,
      'KRW': 1200.0,
      'SGD': 1.35,
      'HKD': 7.80
    },
    'EUR': {
      'USD': 1.18,
      'GBP': 0.86,
      'JPY': 130.0,
      'CAD': 1.47,
      'AUD': 1.59,
      'INR': 88.0
    },
    'GBP': {
      'USD': 1.37,
      'EUR': 1.16,
      'JPY': 150.0,
      'CAD': 1.71,
      'AUD': 1.85,
      'INR': 102.0
    }
  }
  
  const rates = fallbackRates[baseCurrency] || {}
  const today = new Date().toISOString().split('T')[0]
  
  return Object.entries(rates).map(([currency, rate]) => ({
    from: baseCurrency,
    to: currency,
    rate: rate,
    lastUpdated: today
  }))
}

/**
 * Cache exchange rates in localStorage
 */
export function cacheExchangeRates(rates: CurrencyRate[]): void {
  try {
    const cacheData = {
      rates: rates,
      timestamp: new Date().toISOString()
    }
    localStorage.setItem('exchange_rates', JSON.stringify(cacheData))
  } catch (error) {
    console.error('Error caching exchange rates:', error)
  }
}

/**
 * Get cached exchange rates
 */
export function getCachedExchangeRates(): CurrencyRate[] | null {
  try {
    const cached = localStorage.getItem('exchange_rates')
    if (!cached) return null
    
    const cacheData = JSON.parse(cached)
    const cacheTime = new Date(cacheData.timestamp)
    const now = new Date()
    
    // Cache expires after 1 hour
    if (now.getTime() - cacheTime.getTime() > 60 * 60 * 1000) {
      localStorage.removeItem('exchange_rates')
      return null
    }
    
    return cacheData.rates
  } catch (error) {
    console.error('Error getting cached exchange rates:', error)
    return null
  }
}

/**
 * Get exchange rates with caching
 */
export async function getExchangeRatesWithCache(baseCurrency: string): Promise<CurrencyRate[]> {
  // Try to get from cache first
  const cached = getCachedExchangeRates()
  if (cached && cached.length > 0) {
    return cached
  }
  
  // Fetch fresh data
  const rates = await getExchangeRates(baseCurrency)
  
  // Cache the results
  cacheExchangeRates(rates)
  
  return rates
}

/**
 * Validate currency code
 */
export function isValidCurrencyCode(currency: string): boolean {
  const validCurrencies = [
    'USD', 'EUR', 'GBP', 'JPY', 'CAD', 'AUD', 'INR', 'CHF', 'CNY', 'KRW',
    'SGD', 'HKD', 'NZD', 'MXN', 'BRL', 'RUB', 'ZAR', 'TRY', 'SEK', 'NOK', 'DKK'
  ]
  
  return validCurrencies.includes(currency.toUpperCase())
}

/**
 * Get popular currencies for quick selection
 */
export function getPopularCurrencies(): Array<{code: string, name: string, symbol: string}> {
  return [
    { code: 'USD', name: 'US Dollar', symbol: '$' },
    { code: 'EUR', name: 'Euro', symbol: '€' },
    { code: 'GBP', name: 'British Pound', symbol: '£' },
    { code: 'JPY', name: 'Japanese Yen', symbol: '¥' },
    { code: 'CAD', name: 'Canadian Dollar', symbol: 'C$' },
    { code: 'AUD', name: 'Australian Dollar', symbol: 'A$' },
    { code: 'INR', name: 'Indian Rupee', symbol: '₹' },
    { code: 'CHF', name: 'Swiss Franc', symbol: 'CHF' },
    { code: 'CNY', name: 'Chinese Yuan', symbol: '¥' },
    { code: 'SGD', name: 'Singapore Dollar', symbol: 'S$' }
  ]
}
