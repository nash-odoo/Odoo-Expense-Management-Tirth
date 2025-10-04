"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/lib/auth-context-supabase"
import { ProtectedRoute } from "@/components/protected-route"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { ArrowLeft, Upload, X, Sparkles, Plus, Trash2, Calendar, MapPin } from "lucide-react"
import Link from "next/link"
import type { ExpenseCategory, Department, Expense, ExpenseLine } from "@/lib/types-enhanced"
import { AppLayout } from "@/components/app-layout"
import { sanitizeInput, validateAmount, validateCurrency } from "@/lib/validation"
import { scanReceiptEnhanced, validateReceiptFile, processOCRResult } from "@/lib/ocr-service-enhanced"
import { getCountriesWithCurrencies, convertCurrency, formatCurrency } from "@/lib/currency-service-enhanced"
import { ExpenseLocationCurrencySelector } from "@/components/location-currency-selector"
import { EnhancedApprovalEngine } from "@/lib/approval-engine-enhanced"

export default function EnhancedNewExpensePage() {
  const router = useRouter()
  const { user, company } = useAuth()
  const [categories, setCategories] = useState<ExpenseCategory[]>([])
  const [departments, setDepartments] = useState<Department[]>([])
  const [countries, setCountries] = useState<any[]>([])
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    amount: "",
    currency: company?.currency || "USD",
    categoryId: "",
    departmentId: "",
    expenseDate: new Date().toISOString().split('T')[0],
    merchantName: "",
  })
  const [expenseLines, setExpenseLines] = useState<ExpenseLine[]>([])
  const [receiptFile, setReceiptFile] = useState<File | null>(null)
  const [receiptPreview, setReceiptPreview] = useState<string | null>(null)
  const [error, setError] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [isScanning, setIsScanning] = useState(false)
  const [ocrSuccess, setOcrSuccess] = useState(false)
  const [showExpenseLines, setShowExpenseLines] = useState(false)

  useEffect(() => {
    loadData()
  }, [company])

  const loadData = async () => {
    // Load categories
    const categoriesData = localStorage.getItem("categories")
    const allCategories: ExpenseCategory[] = categoriesData ? JSON.parse(categoriesData) : []
    setCategories(allCategories.filter((c) => c.companyId === company?.id))

    // Load departments
    const departmentsData = localStorage.getItem("departments")
    const allDepartments: Department[] = departmentsData ? JSON.parse(departmentsData) : []
    setDepartments(allDepartments.filter((d) => d.companyId === company?.id))

    // Load countries
    try {
      const countriesData = await getCountriesWithCurrencies()
      setCountries(countriesData)
    } catch (error) {
      console.error('Error loading countries:', error)
    }
  }

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    // Validate file
    const validation = validateReceiptFile(file)
    if (!validation.valid) {
      setError(validation.message)
      return
    }

    setReceiptFile(file)
    const reader = new FileReader()
    reader.onloadend = () => {
      setReceiptPreview(reader.result as string)
    }
    reader.readAsDataURL(file)

    // Perform enhanced OCR scan
    setIsScanning(true)
    setError("")
    try {
      const ocrResult = await scanReceiptEnhanced(file)

      // Auto-fill form with enhanced OCR data
      if (ocrResult.confidence > 0.8) {
        const processedData = processOCRResult(ocrResult, categories, departments)
        
        setFormData(prev => ({
          ...prev,
          title: processedData.title,
          description: processedData.description,
          amount: processedData.amount,
          currency: processedData.currency,
          expenseDate: processedData.expenseDate,
          merchantName: processedData.merchantName,
          categoryId: processedData.categoryId,
        }))

        // Set expense lines if available
        if (processedData.expenseLines && processedData.expenseLines.length > 0) {
          setExpenseLines(processedData.expenseLines)
          setShowExpenseLines(true)
        }

        setOcrSuccess(true)
        setTimeout(() => setOcrSuccess(false), 3000)
      }
    } catch (err) {
      console.error("[Enhanced] OCR scan failed:", err)
    } finally {
      setIsScanning(false)
    }
  }

  const handleRemoveFile = () => {
    setReceiptFile(null)
    setReceiptPreview(null)
  }

  const addExpenseLine = () => {
    const newLine: ExpenseLine = {
      id: `line_${Date.now()}`,
      expenseId: `temp_${Date.now()}`,
      description: "",
      amount: 0,
      categoryId: formData.categoryId,
      date: formData.expenseDate,
    }
    setExpenseLines([...expenseLines, newLine])
  }

  const removeExpenseLine = (lineId: string) => {
    setExpenseLines(expenseLines.filter(line => line.id !== lineId))
  }

  const updateExpenseLine = (lineId: string, field: keyof ExpenseLine, value: any) => {
    setExpenseLines(expenseLines.map(line => 
      line.id === lineId ? { ...line, [field]: value } : line
    ))
  }

  const handleSubmit = async (e: React.FormEvent, isDraft: boolean) => {
    e.preventDefault()
    setError("")
    setIsLoading(true)

    // Sanitize inputs
    const sanitizedTitle = sanitizeInput(formData.title)
    const sanitizedDescription = sanitizeInput(formData.description)

    if (!sanitizedTitle || !formData.amount || !formData.categoryId) {
      setError("Please fill in all required fields")
      setIsLoading(false)
      return
    }

    const amount = Number.parseFloat(formData.amount)

    // Validate amount
    if (!validateAmount(amount)) {
      setError("Please enter a valid amount between 0 and 1,000,000")
      setIsLoading(false)
      return
    }

    // Validate currency
    if (!validateCurrency(formData.currency)) {
      setError("Invalid currency selected")
      setIsLoading(false)
      return
    }

    const expenseId = `exp_${Date.now()}`
    const newExpense: Expense = {
      id: expenseId,
      userId: user!.id,
      companyId: company!.id,
      title: sanitizedTitle,
      description: sanitizedDescription,
      amount,
      currency: formData.currency,
      categoryId: formData.categoryId,
      departmentId: formData.departmentId || undefined,
      receiptUrl: receiptPreview || undefined,
      status: isDraft ? "draft" : "pending",
      submittedAt: isDraft ? undefined : new Date().toISOString(),
      createdAt: new Date().toISOString(),
      approvals: [],
      expenseDate: formData.expenseDate,
      merchantName: formData.merchantName,
      expenseLines: expenseLines.length > 0 ? expenseLines : undefined,
    }

    // Validate expense using enhanced approval engine
    const validation = EnhancedApprovalEngine.validateExpense(newExpense)
    if (!validation.valid) {
      setError(validation.errors.join(", "))
      setIsLoading(false)
      return
    }

    // Save expense
    const expensesData = localStorage.getItem("expenses")
    const expenses: Expense[] = expensesData ? JSON.parse(expensesData) : []
    expenses.push(newExpense)
    localStorage.setItem("expenses", JSON.stringify(expenses))

    // Save expense lines if any
    if (expenseLines.length > 0) {
      const linesData = localStorage.getItem("expenseLines")
      const lines: ExpenseLine[] = linesData ? JSON.parse(linesData) : []
      const expenseLinesWithId = expenseLines.map(line => ({
        ...line,
        expenseId: expenseId
      }))
      lines.push(...expenseLinesWithId)
      localStorage.setItem("expenseLines", JSON.stringify(lines))
    }

    // Create audit log
    const auditLog = {
      id: `audit_${Date.now()}`,
      entityType: "expense" as const,
      entityId: expenseId,
      action: isDraft ? "created_draft" : "submitted",
      userId: user!.id,
      timestamp: new Date().toISOString(),
      details: { 
        title: sanitizedTitle, 
        amount, 
        currency: formData.currency,
        expenseLines: expenseLines.length,
        merchantName: formData.merchantName
      },
    }

    const auditLogsData = localStorage.getItem("auditLogs")
    const auditLogs = auditLogsData ? JSON.parse(auditLogsData) : []
    auditLogs.push(auditLog)
    localStorage.setItem("auditLogs", JSON.stringify(auditLogs))

    router.push("/expenses")
  }

  const getCategoryName = (categoryId: string) => {
    return categories.find((c) => c.id === categoryId)?.name || "Unknown"
  }

  return (
    <ProtectedRoute>
      <AppLayout>
        <div className="max-w-4xl mx-auto space-y-6">
          <div className="flex items-center gap-4">
            <Link href="/expenses" aria-label="Back to expenses">
              <Button variant="ghost" size="icon">
                <ArrowLeft className="h-4 w-4" />
                <span className="sr-only">Back to expenses</span>
              </Button>
            </Link>
            <div>
              <h1 className="text-3xl font-bold">New Expense</h1>
              <p className="text-muted-foreground">Submit a new expense request with enhanced features</p>
            </div>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Expense Details</CardTitle>
              <CardDescription>Fill in the information about your expense</CardDescription>
            </CardHeader>
            <CardContent>
              <form className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="title">
                    Title{" "}
                    <span className="text-destructive" aria-label="required">
                      *
                    </span>
                  </Label>
                  <Input
                    id="title"
                    placeholder="e.g., Client Dinner, Flight to NYC"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    required
                    aria-required="true"
                    maxLength={200}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    placeholder="Provide additional details about this expense"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    rows={3}
                    maxLength={1000}
                  />
                </div>

                {/* Location-based Currency Selection */}
                <ExpenseLocationCurrencySelector
                  onLocationChange={(location) => {
                    // Auto-update currency based on location
                    console.log('Location changed:', location)
                  }}
                  onCurrencyChange={(currency) => {
                    setFormData({ ...formData, currency })
                  }}
                  onAmountChange={(amount) => {
                    setFormData({ ...formData, amount: amount.toString() })
                  }}
                  initialLocation={company?.country || ''}
                  initialCurrency={formData.currency}
                  initialAmount={parseFloat(formData.amount) || 0}
                />

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="expenseDate">
                      Expense Date{" "}
                      <span className="text-destructive" aria-label="required">
                        *
                      </span>
                    </Label>
                    <div className="relative">
                      <Calendar className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="expenseDate"
                        type="date"
                        value={formData.expenseDate}
                        onChange={(e) => setFormData({ ...formData, expenseDate: e.target.value })}
                        className="pl-10"
                        required
                        aria-required="true"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="merchantName">Merchant Name</Label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="merchantName"
                        placeholder="e.g., Starbucks, Uber, Hotel"
                        value={formData.merchantName}
                        onChange={(e) => setFormData({ ...formData, merchantName: e.target.value })}
                        className="pl-10"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="category">
                      Category{" "}
                      <span className="text-destructive" aria-label="required">
                        *
                      </span>
                    </Label>
                    <Select
                      value={formData.categoryId}
                      onValueChange={(value) => setFormData({ ...formData, categoryId: value })}
                    >
                      <SelectTrigger id="category" aria-label="Select category">
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        {categories.map((cat) => (
                          <SelectItem key={cat.id} value={cat.id}>
                            {cat.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="department">Department</Label>
                    <Select
                      value={formData.departmentId}
                      onValueChange={(value) => setFormData({ ...formData, departmentId: value })}
                    >
                      <SelectTrigger id="department" aria-label="Select department">
                        <SelectValue placeholder="Select department" />
                      </SelectTrigger>
                      <SelectContent>
                        {departments.map((dept) => (
                          <SelectItem key={dept.id} value={dept.id}>
                            {dept.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Expense Lines Section */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Label className="text-base font-medium">Expense Lines (Optional)</Label>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={addExpenseLine}
                      className="gap-2"
                    >
                      <Plus className="h-4 w-4" />
                      Add Line
                    </Button>
                  </div>
                  
                  {expenseLines.length > 0 && (
                    <div className="space-y-3">
                      {expenseLines.map((line, index) => (
                        <div key={line.id} className="flex gap-3 p-3 border rounded-lg">
                          <div className="flex-1">
                            <Input
                              placeholder="Description"
                              value={line.description}
                              onChange={(e) => updateExpenseLine(line.id, 'description', e.target.value)}
                            />
                          </div>
                          <div className="w-32">
                            <Input
                              type="number"
                              step="0.01"
                              placeholder="Amount"
                              value={line.amount}
                              onChange={(e) => updateExpenseLine(line.id, 'amount', parseFloat(e.target.value) || 0)}
                            />
                          </div>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() => removeExpenseLine(line.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Receipt Upload Section */}
                <div className="space-y-2">
                  <Label htmlFor="receipt">Receipt (Enhanced OCR)</Label>
                  {!receiptPreview ? (
                    <div className="border-2 border-dashed border-border rounded-lg p-8 text-center hover:border-primary/50 transition-colors">
                      <Upload className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                      <p className="text-sm text-muted-foreground mb-2">
                        Upload receipt image (Max 10MB, JPEG/PNG/WebP/TIFF)
                      </p>
                      <Input
                        id="receipt"
                        type="file"
                        accept="image/jpeg,image/jpg,image/png,image/webp,image/tiff"
                        onChange={handleFileChange}
                        className="max-w-xs mx-auto"
                        aria-label="Upload receipt"
                      />
                      {isScanning && (
                        <div className="mt-4 flex items-center justify-center gap-2 text-sm text-primary">
                          <Sparkles className="h-4 w-4 animate-pulse" />
                          <span>Scanning receipt with enhanced OCR...</span>
                        </div>
                      )}
                      {ocrSuccess && (
                        <Alert className="mt-4 bg-accent/10 border-accent">
                          <AlertDescription className="text-sm">
                            <Sparkles className="h-4 w-4 inline mr-2" />
                            Receipt scanned! Form auto-filled with detected data and expense lines.
                          </AlertDescription>
                        </Alert>
                      )}
                    </div>
                  ) : (
                    <div className="relative border rounded-lg p-4">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="absolute top-2 right-2"
                        onClick={handleRemoveFile}
                        aria-label="Remove receipt"
                      >
                        <X className="h-4 w-4" />
                      </Button>
                      <img
                        src={receiptPreview || "/placeholder.svg"}
                        alt="Receipt preview"
                        className="max-h-64 mx-auto rounded"
                      />
                    </div>
                  )}
                </div>

                {error && (
                  <Alert variant="destructive" role="alert">
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}

                <div className="flex gap-3">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={(e) => handleSubmit(e, true)}
                    disabled={isLoading || isScanning}
                    className="flex-1"
                  >
                    Save as Draft
                  </Button>
                  <Button
                    type="button"
                    onClick={(e) => handleSubmit(e, false)}
                    disabled={isLoading || isScanning}
                    className="flex-1"
                  >
                    {isLoading ? "Submitting..." : "Submit for Approval"}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </AppLayout>
    </ProtectedRoute>
  )
}
