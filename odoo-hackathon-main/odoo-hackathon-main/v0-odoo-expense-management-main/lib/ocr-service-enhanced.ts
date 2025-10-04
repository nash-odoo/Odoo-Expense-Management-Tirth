/**
 * Enhanced OCR service for receipt scanning and auto-generation
 * Supports multiple line items and merchant detection
 */

import type { OCRResult, ExpenseLine } from "./types-enhanced"

/**
 * Enhanced OCR result with multiple line items
 */
export interface EnhancedOCRResult extends OCRResult {
  merchantName?: string
  merchantAddress?: string
  expenseLines: ExpenseLine[]
  totalAmount: number
  taxAmount?: number
  confidence: number
}

/**
 * Extract text and data from receipt image with enhanced features
 */
export async function scanReceiptEnhanced(imageFile: File): Promise<EnhancedOCRResult> {
  // Simulate OCR processing delay
  await new Promise((resolve) => setTimeout(resolve, 2000))

  // Mock enhanced OCR result with multiple line items
  const mockResult: EnhancedOCRResult = {
    amount: Math.random() * 500 + 50,
    currency: "USD",
    date: new Date().toISOString().split("T")[0],
    merchant: getRandomMerchant(),
    category: getRandomCategory(),
    confidence: 0.85 + Math.random() * 0.15,
    merchantName: getRandomMerchant(),
    merchantAddress: getRandomAddress(),
    expenseLines: generateExpenseLines(),
    totalAmount: 0,
    taxAmount: Math.random() * 20 + 5
  }

  // Calculate total from expense lines
  mockResult.totalAmount = mockResult.expenseLines.reduce((sum, line) => sum + line.amount, 0)
  mockResult.amount = mockResult.totalAmount

  return mockResult
}

/**
 * Generate multiple expense lines from OCR result
 */
function generateExpenseLines(): ExpenseLine[] {
  const lineCount = Math.floor(Math.random() * 3) + 1 // 1-3 lines
  const lines: ExpenseLine[] = []
  
  const lineItems = [
    { description: "Business Lunch", amount: 25.50, category: "Meals" },
    { description: "Taxi Fare", amount: 15.75, category: "Transportation" },
    { description: "Office Supplies", amount: 45.20, category: "Office Supplies" },
    { description: "Client Meeting", amount: 35.00, category: "Entertainment" },
    { description: "Parking", amount: 8.50, category: "Transportation" }
  ]
  
  for (let i = 0; i < lineCount; i++) {
    const item = lineItems[Math.floor(Math.random() * lineItems.length)]
    lines.push({
      id: `line_${Date.now()}_${i}`,
      expenseId: `temp_${Date.now()}`,
      description: item.description,
      amount: item.amount,
      categoryId: `cat_${item.category.toLowerCase().replace(' ', '_')}`,
      date: new Date().toISOString().split("T")[0]
    })
  }
  
  return lines
}

/**
 * Get random merchant name
 */
function getRandomMerchant(): string {
  const merchants = [
    "Starbucks Coffee",
    "McDonald's",
    "Subway",
    "Pizza Hut",
    "KFC",
    "Burger King",
    "Domino's Pizza",
    "Taco Bell",
    "Wendy's",
    "Chick-fil-A",
    "Dunkin' Donuts",
    "Panera Bread",
    "Chipotle",
    "Five Guys",
    "Shake Shack"
  ]
  return merchants[Math.floor(Math.random() * merchants.length)]
}

/**
 * Get random category
 */
function getRandomCategory(): string {
  const categories = [
    "Meals",
    "Transportation", 
    "Office Supplies",
    "Entertainment",
    "Travel",
    "Accommodation",
    "Training",
    "Equipment"
  ]
  return categories[Math.floor(Math.random() * categories.length)]
}

/**
 * Get random address
 */
function getRandomAddress(): string {
  const addresses = [
    "123 Main St, New York, NY 10001",
    "456 Oak Ave, Los Angeles, CA 90210",
    "789 Pine St, Chicago, IL 60601",
    "321 Elm St, Houston, TX 77001",
    "654 Maple Ave, Phoenix, AZ 85001"
  ]
  return addresses[Math.floor(Math.random() * addresses.length)]
}

/**
 * Validate receipt image file
 */
export function validateReceiptFile(file: File): { valid: boolean; message: string } {
  const maxSize = 10 * 1024 * 1024 // 10MB
  const allowedTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp", "image/tiff"]
  
  if (!allowedTypes.includes(file.type)) {
    return { 
      valid: false, 
      message: "Only JPEG, PNG, WebP, and TIFF images are allowed" 
    }
  }
  
  if (file.size > maxSize) {
    return { 
      valid: false, 
      message: "File size must be less than 10MB" 
    }
  }
  
  return { valid: true, message: "File is valid" }
}

/**
 * Process OCR result and auto-fill expense form
 */
export function processOCRResult(ocrResult: EnhancedOCRResult, categories: any[], departments: any[]) {
  const processedData = {
    title: `${ocrResult.merchantName} - ${ocrResult.date}`,
    description: `Receipt from ${ocrResult.merchantName}${ocrResult.merchantAddress ? ` at ${ocrResult.merchantAddress}` : ''}`,
    amount: ocrResult.totalAmount.toFixed(2),
    currency: ocrResult.currency,
    expenseDate: ocrResult.date,
    merchantName: ocrResult.merchantName,
    categoryId: findMatchingCategory(ocrResult.category, categories),
    departmentId: null, // Let user select
    expenseLines: ocrResult.expenseLines,
    receiptUrl: null, // Will be set after upload
    confidence: ocrResult.confidence
  }
  
  return processedData
}

/**
 * Find matching category from OCR result
 */
function findMatchingCategory(ocrCategory: string, categories: any[]): string {
  const normalizedOCR = ocrCategory.toLowerCase()
  
  for (const category of categories) {
    const normalizedCategory = category.name.toLowerCase()
    if (normalizedCategory.includes(normalizedOCR) || normalizedOCR.includes(normalizedCategory)) {
      return category.id
    }
  }
  
  // Return first category as fallback
  return categories[0]?.id || ''
}

/**
 * Extract expense data from receipt text (mock implementation)
 */
export function extractExpenseData(receiptText: string): Partial<OCRResult> {
  // This would be replaced with actual OCR text processing
  const mockData: Partial<OCRResult> = {
    amount: extractAmount(receiptText),
    currency: extractCurrency(receiptText),
    date: extractDate(receiptText),
    merchant: extractMerchant(receiptText),
    category: extractCategory(receiptText),
    confidence: 0.9
  }
  
  return mockData
}

/**
 * Extract amount from receipt text
 */
function extractAmount(text: string): number {
  const amountRegex = /(\$|USD|€|EUR|£|GBP)\s*(\d+\.?\d*)/g
  const matches = text.match(amountRegex)
  
  if (matches && matches.length > 0) {
    const amount = parseFloat(matches[matches.length - 1].replace(/[^\d.]/g, ''))
    return isNaN(amount) ? 0 : amount
  }
  
  return 0
}

/**
 * Extract currency from receipt text
 */
function extractCurrency(text: string): string {
  if (text.includes('$') || text.includes('USD')) return 'USD'
  if (text.includes('€') || text.includes('EUR')) return 'EUR'
  if (text.includes('£') || text.includes('GBP')) return 'GBP'
  return 'USD' // Default
}

/**
 * Extract date from receipt text
 */
function extractDate(text: string): string {
  const dateRegex = /(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4})|(\d{4}[\/\-]\d{1,2}[\/\-]\d{1,2})/g
  const matches = text.match(dateRegex)
  
  if (matches && matches.length > 0) {
    return new Date(matches[0]).toISOString().split('T')[0]
  }
  
  return new Date().toISOString().split('T')[0]
}

/**
 * Extract merchant name from receipt text
 */
function extractMerchant(text: string): string {
  const lines = text.split('\n')
  // Usually merchant name is in the first few lines
  for (let i = 0; i < Math.min(3, lines.length); i++) {
    const line = lines[i].trim()
    if (line.length > 3 && line.length < 50) {
      return line
    }
  }
  
  return 'Unknown Merchant'
}

/**
 * Extract category from receipt text
 */
function extractCategory(text: string): string {
  const textLower = text.toLowerCase()
  
  if (textLower.includes('restaurant') || textLower.includes('food') || textLower.includes('lunch')) {
    return 'Meals'
  }
  if (textLower.includes('taxi') || textLower.includes('uber') || textLower.includes('transport')) {
    return 'Transportation'
  }
  if (textLower.includes('office') || textLower.includes('supplies') || textLower.includes('stationery')) {
    return 'Office Supplies'
  }
  if (textLower.includes('hotel') || textLower.includes('accommodation')) {
    return 'Accommodation'
  }
  
  return 'Other'
}
