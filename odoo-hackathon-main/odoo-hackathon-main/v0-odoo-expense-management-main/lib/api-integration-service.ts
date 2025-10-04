/**
 * API Integration Service
 * Combines RestCountries and ExchangeRate APIs for enhanced currency support
 */

import type { Country, CurrencyRate, RestCountriesResponse, ExchangeRateResponse } from "./types-enhanced"

/**
 * Enhanced API integration with both RestCountries and ExchangeRate APIs
 */
export class APIIntegrationService {
  private static readonly REST_COUNTRIES_URL = 'https://restcountries.com/v3.1/all?fields=name,currencies'
  private static readonly EXCHANGE_RATE_URL = 'https://v6.exchangerate-api.com/v6/0ac2865f4dc7c4fc3059584f/latest'
  private static readonly CACHE_DURATION = 60 * 60 * 1000 // 1 hour in milliseconds

  /**
   * Get all countries with their currencies from RestCountries API
   */
  static async getCountriesWithCurrencies(): Promise<Country[]> {
    try {
      // Check cache first
      const cached = this.getCachedCountries()
      if (cached) {
        return cached
      }

      const response = await fetch(this.REST_COUNTRIES_URL)
      
      if (!response.ok) {
        throw new Error(`RestCountries API error: ${response.status}`)
      }
      
      const data: RestCountriesResponse[] = await response.json()
      
      const countries: Country[] = data.map(country => ({
        name: country.name.common,
        currencies: country.currencies || {}
      }))

      // Cache the results
      this.cacheCountries(countries)
      
      return countries
    } catch (error) {
      console.error('Error fetching countries from RestCountries API:', error)
      return this.getFallbackCountries()
    }
  }

  /**
   * Get exchange rates for a base currency from ExchangeRate API
   */
  static async getExchangeRates(baseCurrency: string): Promise<CurrencyRate[]> {
    try {
      // Check cache first
      const cached = this.getCachedExchangeRates(baseCurrency)
      if (cached) {
        return cached
      }

      const response = await fetch(`${this.EXCHANGE_RATE_URL}/${baseCurrency}`)
      
      if (!response.ok) {
        throw new Error(`ExchangeRate API error: ${response.status}`)
      }
      
      const data: ExchangeRateResponse = await response.json()
      
      const rates: CurrencyRate[] = Object.entries(data.rates).map(([currency, rate]) => ({
        from: baseCurrency,
        to: currency,
        rate: rate,
        lastUpdated: data.date
      }))

      // Cache the results
      this.cacheExchangeRates(baseCurrency, rates)
      
      return rates
    } catch (error) {
      console.error('Error fetching exchange rates:', error)
      return this.getFallbackExchangeRates(baseCurrency)
    }
  }

  /**
   * Convert amount from one currency to another
   */
  static async convertCurrency(
    amount: number, 
    fromCurrency: string, 
    toCurrency: string
  ): Promise<number> {
    if (fromCurrency === toCurrency) {
      return amount
    }
    
    try {
      const rates = await this.getExchangeRates(fromCurrency)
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
  static getCurrencySymbol(currencyCode: string): string {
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
  static formatCurrency(amount: number, currency: string, locale: string = 'en-US'): string {
    const symbol = this.getCurrencySymbol(currency)
    
    // Determine decimal places based on currency
    const decimalPlaces = this.getDecimalPlaces(currency)
    
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: decimalPlaces,
      maximumFractionDigits: decimalPlaces
    }).format(amount)
  }

  /**
   * Get popular currencies for quick selection
   */
  static getPopularCurrencies(): Array<{code: string, name: string, symbol: string}> {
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

  /**
   * Get countries grouped by region for better organization
   */
  static async getCountriesByRegion(): Promise<Record<string, Country[]>> {
    const countries = await this.getCountriesWithCurrencies()
    
    // Group countries by region (simplified grouping)
    const regions: Record<string, Country[]> = {
      'North America': [],
      'Europe': [],
      'Asia': [],
      'South America': [],
      'Africa': [],
      'Oceania': [],
      'Other': []
    }
    
    countries.forEach(country => {
      const name = country.name.toLowerCase()
      
      if (name.includes('united states') || name.includes('canada') || name.includes('mexico')) {
        regions['North America'].push(country)
      } else if (name.includes('germany') || name.includes('france') || name.includes('italy') || 
                 name.includes('spain') || name.includes('united kingdom') || name.includes('netherlands')) {
        regions['Europe'].push(country)
      } else if (name.includes('china') || name.includes('japan') || name.includes('india') || 
                 name.includes('korea') || name.includes('singapore') || name.includes('thailand')) {
        regions['Asia'].push(country)
      } else if (name.includes('brazil') || name.includes('argentina') || name.includes('chile')) {
        regions['South America'].push(country)
      } else if (name.includes('south africa') || name.includes('nigeria') || name.includes('egypt')) {
        regions['Africa'].push(country)
      } else if (name.includes('australia') || name.includes('new zealand')) {
        regions['Oceania'].push(country)
      } else {
        regions['Other'].push(country)
      }
    })
    
    return regions
  }

  /**
   * Get exchange rates with caching
   */
  static async getExchangeRatesWithCache(baseCurrency: string): Promise<CurrencyRate[]> {
    // Try to get from cache first
    const cached = this.getCachedExchangeRates(baseCurrency)
    if (cached && cached.length > 0) {
      return cached
    }
    
    // Fetch fresh data
    const rates = await this.getExchangeRates(baseCurrency)
    
    // Cache the results
    this.cacheExchangeRates(baseCurrency, rates)
    
    return rates
  }

  // Private helper methods

  private static getDecimalPlaces(currency: string): number {
    const zeroDecimalCurrencies = ['JPY', 'KRW', 'VND', 'IDR']
    return zeroDecimalCurrencies.includes(currency) ? 0 : 2
  }

  private static getCachedCountries(): Country[] | null {
    try {
      const cached = localStorage.getItem('api_countries')
      if (!cached) return null
      
      const cacheData = JSON.parse(cached)
      const cacheTime = new Date(cacheData.timestamp)
      const now = new Date()
      
      // Cache expires after 1 hour
      if (now.getTime() - cacheTime.getTime() > this.CACHE_DURATION) {
        localStorage.removeItem('api_countries')
        return null
      }
      
      return cacheData.countries
    } catch (error) {
      console.error('Error getting cached countries:', error)
      return null
    }
  }

  private static cacheCountries(countries: Country[]): void {
    try {
      const cacheData = {
        countries: countries,
        timestamp: new Date().toISOString()
      }
      localStorage.setItem('api_countries', JSON.stringify(cacheData))
    } catch (error) {
      console.error('Error caching countries:', error)
    }
  }

  private static getCachedExchangeRates(baseCurrency: string): CurrencyRate[] | null {
    try {
      const cached = localStorage.getItem(`api_exchange_rates_${baseCurrency}`)
      if (!cached) return null
      
      const cacheData = JSON.parse(cached)
      const cacheTime = new Date(cacheData.timestamp)
      const now = new Date()
      
      // Cache expires after 1 hour
      if (now.getTime() - cacheTime.getTime() > this.CACHE_DURATION) {
        localStorage.removeItem(`api_exchange_rates_${baseCurrency}`)
        return null
      }
      
      return cacheData.rates
    } catch (error) {
      console.error('Error getting cached exchange rates:', error)
      return null
    }
  }

  private static cacheExchangeRates(baseCurrency: string, rates: CurrencyRate[]): void {
    try {
      const cacheData = {
        rates: rates,
        timestamp: new Date().toISOString()
      }
      localStorage.setItem(`api_exchange_rates_${baseCurrency}`, JSON.stringify(cacheData))
    } catch (error) {
      console.error('Error caching exchange rates:', error)
    }
  }

  private static getFallbackCountries(): Country[] {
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

  private static getFallbackExchangeRates(baseCurrency: string): CurrencyRate[] {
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
}

// Export individual functions for backward compatibility
export const getCountriesWithCurrencies = APIIntegrationService.getCountriesWithCurrencies
export const getExchangeRates = APIIntegrationService.getExchangeRates
export const convertCurrency = APIIntegrationService.convertCurrency
export const formatCurrency = APIIntegrationService.formatCurrency
export const getCurrencySymbol = APIIntegrationService.getCurrencySymbol
export const getPopularCurrencies = APIIntegrationService.getPopularCurrencies
export const getCountriesByRegion = APIIntegrationService.getCountriesByRegion
export const getExchangeRatesWithCache = APIIntegrationService.getExchangeRatesWithCache
