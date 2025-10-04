const CACHE_DURATION = 3600000 // 1 hour in milliseconds

/**
 * Fetch exchange rates from API (mock implementation for demo)
 * In production, integrate with services like exchangerate-api.com or fixer.io
 */
export async function fetchExchangeRates(baseCurrency: string): Promise<Record<string, number>> {
  // Check cache first
  const cacheKey = `exchange_rates_${baseCurrency}`
  const cached = localStorage.getItem(cacheKey)

  if (cached) {
    const { rates, timestamp } = JSON.parse(cached)
    if (Date.now() - timestamp < CACHE_DURATION) {
      return rates
    }
  }

  // Mock exchange rates (in production, call real API)
  const mockRates: Record<string, number> = {
    USD: 1.0,
    EUR: 0.92,
    GBP: 0.79,
    JPY: 149.5,
    CNY: 7.24,
    INR: 83.12,
    AUD: 1.52,
    CAD: 1.36,
    CHF: 0.88,
    SEK: 10.87,
  }

  // Adjust rates based on base currency
  const baseRate = mockRates[baseCurrency] || 1
  const adjustedRates: Record<string, number> = {}

  for (const [currency, rate] of Object.entries(mockRates)) {
    adjustedRates[currency] = rate / baseRate
  }

  // Cache the results
  localStorage.setItem(
    cacheKey,
    JSON.stringify({
      rates: adjustedRates,
      timestamp: Date.now(),
    }),
  )

  return adjustedRates
}

/**
 * Convert amount from one currency to another
 */
export async function convertCurrency(amount: number, fromCurrency: string, toCurrency: string): Promise<number> {
  if (fromCurrency === toCurrency) return amount

  const rates = await fetchExchangeRates(fromCurrency)
  const rate = rates[toCurrency]

  if (!rate) {
    throw new Error(`Exchange rate not found for ${toCurrency}`)
  }

  return amount * rate
}

/**
 * Format currency with proper symbol and decimals
 */
export function formatCurrency(amount: number, currency: string): string {
  const symbols: Record<string, string> = {
    USD: "$",
    EUR: "€",
    GBP: "£",
    JPY: "¥",
    CNY: "¥",
    INR: "₹",
    AUD: "A$",
    CAD: "C$",
    CHF: "CHF",
    SEK: "kr",
  }

  const symbol = symbols[currency] || currency
  const formatted = amount.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })

  return `${symbol}${formatted}`
}
