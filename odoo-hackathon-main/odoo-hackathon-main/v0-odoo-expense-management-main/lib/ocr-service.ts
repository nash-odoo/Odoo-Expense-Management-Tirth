/**
 * OCR Service for Receipt Text Extraction
 * Uses Tesseract.js for client-side OCR processing
 */

import Tesseract from 'tesseract.js'

export interface OCRResult {
  text: string
  confidence: number
  words: Array<{
    text: string
    confidence: number
    bbox: {
      x0: number
      y0: number
      x1: number
      y1: number
    }
  }>
  lines: Array<{
    text: string
    confidence: number
    bbox: {
      x0: number
      y0: number
      x1: number
      y1: number
    }
  }>
}

export interface ReceiptData {
  merchant: string
  date: string
  total: number
  items: Array<{
    name: string
    price: number
  }>
  tax: number
  rawText: string
}

class OCRService {
  private worker: Tesseract.Worker | null = null
  private isInitialized = false

  async initialize() {
    if (this.isInitialized) return

    try {
      this.worker = await Tesseract.createWorker({
        logger: (m) => {
          if (m.status === 'recognizing text') {
            console.log(`OCR Progress: ${Math.round(m.progress * 100)}%`)
          }
        },
      })

      await this.worker.load()
      await this.worker.loadLanguage('eng')
      await this.worker.initialize('eng')
      
      this.isInitialized = true
      console.log('OCR Service initialized successfully')
    } catch (error) {
      console.error('Failed to initialize OCR service:', error)
      throw error
    }
  }

  async extractText(imageUrl: string): Promise<OCRResult> {
    if (!this.worker) {
      await this.initialize()
    }

    if (!this.worker) {
      throw new Error('OCR service not initialized')
    }

    try {
      const { data } = await this.worker.recognize(imageUrl)
      
      return {
        text: data.text,
        confidence: data.confidence,
        words: data.words.map(word => ({
          text: word.text,
          confidence: word.confidence,
          bbox: word.bbox
        })),
        lines: data.lines.map(line => ({
          text: line.text,
          confidence: line.confidence,
          bbox: line.bbox
        }))
      }
    } catch (error) {
      console.error('OCR extraction failed:', error)
      throw error
    }
  }

  async parseReceipt(imageUrl: string): Promise<ReceiptData> {
    const ocrResult = await this.extractText(imageUrl)
    return this.parseReceiptData(ocrResult.text)
  }

  private parseReceiptData(text: string): ReceiptData {
    const lines = text.split('\n').map(line => line.trim()).filter(line => line.length > 0)
    
    let merchant = ''
    let date = ''
    let total = 0
    let tax = 0
    const items: Array<{ name: string; price: number }> = []

    // Extract merchant name (usually first line or line with common business words)
    const merchantKeywords = ['store', 'shop', 'restaurant', 'cafe', 'market', 'mart', 'inc', 'ltd', 'corp']
    for (const line of lines) {
      if (merchantKeywords.some(keyword => line.toLowerCase().includes(keyword))) {
        merchant = line
        break
      }
    }
    if (!merchant && lines.length > 0) {
      merchant = lines[0]
    }

    // Extract date (look for date patterns)
    const datePatterns = [
      /\d{1,2}\/\d{1,2}\/\d{2,4}/,
      /\d{1,2}-\d{1,2}-\d{2,4}/,
      /\d{4}-\d{1,2}-\d{1,2}/,
      /\d{1,2}\s+\w+\s+\d{2,4}/,
    ]
    
    for (const line of lines) {
      for (const pattern of datePatterns) {
        const match = line.match(pattern)
        if (match) {
          date = match[0]
          break
        }
      }
      if (date) break
    }

    // Extract total amount (look for patterns like "Total:", "Amount:", "Sum:")
    const totalPatterns = [
      /total[:\s]*\$?(\d+\.?\d*)/i,
      /amount[:\s]*\$?(\d+\.?\d*)/i,
      /sum[:\s]*\$?(\d+\.?\d*)/i,
      /grand\s+total[:\s]*\$?(\d+\.?\d*)/i,
    ]

    for (const line of lines) {
      for (const pattern of totalPatterns) {
        const match = line.match(pattern)
        if (match) {
          total = parseFloat(match[1])
          break
        }
      }
      if (total > 0) break
    }

    // If no total found, look for the largest number
    if (total === 0) {
      const numbers = lines
        .join(' ')
        .match(/\$?(\d+\.?\d*)/g)
        ?.map(match => parseFloat(match.replace('$', '')))
        .filter(num => !isNaN(num)) || []
      
      if (numbers.length > 0) {
        total = Math.max(...numbers)
      }
    }

    // Extract tax (look for "Tax:", "VAT:", "GST:")
    const taxPatterns = [
      /tax[:\s]*\$?(\d+\.?\d*)/i,
      /vat[:\s]*\$?(\d+\.?\d*)/i,
      /gst[:\s]*\$?(\d+\.?\d*)/i,
    ]

    for (const line of lines) {
      for (const pattern of taxPatterns) {
        const match = line.match(pattern)
        if (match) {
          tax = parseFloat(match[1])
          break
        }
      }
      if (tax > 0) break
    }

    // Extract items (lines that look like item descriptions with prices)
    for (const line of lines) {
      const priceMatch = line.match(/\$?(\d+\.?\d*)$/)
      if (priceMatch && !line.toLowerCase().includes('total') && !line.toLowerCase().includes('tax')) {
        const price = parseFloat(priceMatch[1])
        const itemName = line.replace(priceMatch[0], '').trim()
        if (itemName && price > 0 && price < total) {
          items.push({ name: itemName, price })
        }
      }
    }

    return {
      merchant,
      date,
      total,
      items,
      tax,
      rawText: text
    }
  }

  async terminate() {
    if (this.worker) {
      await this.worker.terminate()
      this.worker = null
      this.isInitialized = false
    }
  }
}

// Export singleton instance
export const ocrService = new OCRService()

// Export types
export type { OCRResult, ReceiptData }