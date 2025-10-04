"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { 
  Eye, 
  FileText, 
  Loader2, 
  Download, 
  RefreshCw, 
  CheckCircle, 
  AlertCircle,
  Receipt,
  Calendar,
  DollarSign,
  ShoppingCart
} from "lucide-react"
import { ocrService, type ReceiptData, type OCRResult } from "@/lib/ocr-service"

interface ReceiptViewerProps {
  imageUrl: string
  onDataExtracted?: (data: ReceiptData) => void
  onClose?: () => void
}

export function ReceiptViewer({ imageUrl, onDataExtracted, onClose }: ReceiptViewerProps) {
  const [ocrResult, setOcrResult] = useState<OCRResult | null>(null)
  const [receiptData, setReceiptData] = useState<ReceiptData | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState("image")

  useEffect(() => {
    if (imageUrl) {
      processReceipt()
    }
  }, [imageUrl])

  const processReceipt = async () => {
    setIsLoading(true)
    setError(null)

    try {
      console.log('Starting OCR processing...')
      
      // Extract text using OCR
      const result = await ocrService.extractText(imageUrl)
      setOcrResult(result)
      
      // Parse receipt data
      const parsedData = await ocrService.parseReceipt(imageUrl)
      setReceiptData(parsedData)
      
      // Notify parent component
      onDataExtracted?.(parsedData)
      
      console.log('OCR processing completed successfully')
    } catch (err) {
      console.error('OCR processing failed:', err)
      setError(err instanceof Error ? err.message : 'Failed to process receipt')
    } finally {
      setIsLoading(false)
    }
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount)
  }

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 80) return "bg-green-500"
    if (confidence >= 60) return "bg-yellow-500"
    return "bg-red-500"
  }

  const getConfidenceText = (confidence: number) => {
    if (confidence >= 80) return "High"
    if (confidence >= 60) return "Medium"
    return "Low"
  }

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Receipt className="h-5 w-5" />
                Receipt Analysis
              </CardTitle>
              <CardDescription>
                OCR-powered receipt text extraction and data parsing
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              {isLoading && (
                <Badge variant="secondary" className="flex items-center gap-1">
                  <Loader2 className="h-3 w-3 animate-spin" />
                  Processing...
                </Badge>
              )}
              {ocrResult && (
                <Badge 
                  variant="outline" 
                  className={`flex items-center gap-1 ${getConfidenceColor(ocrResult.confidence)} text-white`}
                >
                  <CheckCircle className="h-3 w-3" />
                  {getConfidenceText(ocrResult.confidence)} Confidence
                </Badge>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {error && (
            <Alert variant="destructive" className="mb-4">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="image">Receipt Image</TabsTrigger>
              <TabsTrigger value="extracted">Extracted Data</TabsTrigger>
              <TabsTrigger value="raw">Raw Text</TabsTrigger>
            </TabsList>

            <TabsContent value="image" className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">Receipt Image</h3>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={processReceipt}
                  disabled={isLoading}
                >
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Reprocess
                </Button>
              </div>
              
              <div className="border rounded-lg overflow-hidden">
                <img
                  src={imageUrl}
                  alt="Receipt"
                  className="w-full h-auto max-h-96 object-contain"
                />
              </div>
            </TabsContent>

            <TabsContent value="extracted" className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">Extracted Receipt Data</h3>
                {receiptData && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      const dataStr = JSON.stringify(receiptData, null, 2)
                      const dataBlob = new Blob([dataStr], { type: 'application/json' })
                      const url = URL.createObjectURL(dataBlob)
                      const link = document.createElement('a')
                      link.href = url
                      link.download = 'receipt-data.json'
                      link.click()
                      URL.revokeObjectURL(url)
                    }}
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Export Data
                  </Button>
                )}
              </div>

              {receiptData ? (
                <div className="grid gap-4 md:grid-cols-2">
                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-base flex items-center gap-2">
                        <ShoppingCart className="h-4 w-4" />
                        Merchant Information
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      <div>
                        <p className="text-sm text-muted-foreground">Merchant</p>
                        <p className="font-medium">{receiptData.merchant || 'Not detected'}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Date</p>
                        <p className="font-medium">{receiptData.date || 'Not detected'}</p>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-base flex items-center gap-2">
                        <DollarSign className="h-4 w-4" />
                        Financial Summary
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      <div>
                        <p className="text-sm text-muted-foreground">Total Amount</p>
                        <p className="font-bold text-lg">{formatCurrency(receiptData.total)}</p>
                      </div>
                      {receiptData.tax > 0 && (
                        <div>
                          <p className="text-sm text-muted-foreground">Tax</p>
                          <p className="font-medium">{formatCurrency(receiptData.tax)}</p>
                        </div>
                      )}
                    </CardContent>
                  </Card>

                  {receiptData.items.length > 0 && (
                    <Card className="md:col-span-2">
                      <CardHeader className="pb-3">
                        <CardTitle className="text-base">Items</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-2">
                          {receiptData.items.map((item, index) => (
                            <div key={index} className="flex justify-between items-center py-2 border-b last:border-b-0">
                              <span className="text-sm">{item.name}</span>
                              <span className="font-medium">{formatCurrency(item.price)}</span>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  )}
                </div>
              ) : (
                <div className="text-center py-8">
                  <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">
                    {isLoading ? 'Processing receipt...' : 'No data extracted yet'}
                  </p>
                </div>
              )}
            </TabsContent>

            <TabsContent value="raw" className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">Raw OCR Text</h3>
                {ocrResult && (
                  <div className="flex items-center gap-2">
                    <Badge variant="outline">
                      {ocrResult.words.length} words
                    </Badge>
                    <Badge variant="outline">
                      {ocrResult.lines.length} lines
                    </Badge>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        const textBlob = new Blob([ocrResult.text], { type: 'text/plain' })
                        const url = URL.createObjectURL(textBlob)
                        const link = document.createElement('a')
                        link.href = url
                        link.download = 'receipt-text.txt'
                        link.click()
                        URL.revokeObjectURL(url)
                      }}
                    >
                      <Download className="h-4 w-4 mr-2" />
                      Export Text
                    </Button>
                  </div>
                )}
              </div>

              {ocrResult ? (
                <div className="space-y-4">
                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-base">Full Text</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <pre className="whitespace-pre-wrap text-sm bg-muted p-4 rounded-lg max-h-96 overflow-auto">
                        {ocrResult.text}
                      </pre>
                    </CardContent>
                  </Card>

                  {ocrResult.lines.length > 0 && (
                    <Card>
                      <CardHeader className="pb-3">
                        <CardTitle className="text-base">Lines with Confidence</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-2 max-h-96 overflow-auto">
                          {ocrResult.lines.map((line, index) => (
                            <div key={index} className="flex items-center justify-between p-2 border rounded">
                              <span className="text-sm font-mono">{line.text}</span>
                              <Badge 
                                variant="outline" 
                                className={getConfidenceColor(line.confidence)}
                              >
                                {Math.round(line.confidence)}%
                              </Badge>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  )}
                </div>
              ) : (
                <div className="text-center py-8">
                  <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">
                    {isLoading ? 'Extracting text...' : 'No text extracted yet'}
                  </p>
                </div>
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  )
}

