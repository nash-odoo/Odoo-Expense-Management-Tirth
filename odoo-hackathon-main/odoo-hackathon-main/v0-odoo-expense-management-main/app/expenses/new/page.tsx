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
import { ArrowLeft, Upload, X, Sparkles, Eye, FileText } from "lucide-react"
import { ReceiptModal } from "@/components/receipt-modal"
import type { ReceiptData } from "@/lib/ocr-service"
import Link from "next/link"
import type { ExpenseCategory, Department, Expense } from "@/lib/types"
import { AppLayout } from "@/components/app-layout"
import { sanitizeInput, validateAmount, validateCurrency } from "@/lib/validation"
import { scanReceipt, validateReceiptFile } from "@/lib/ocr-service"
import { ApprovalEngine } from "@/lib/approval-engine"

const CURRENCIES = [
  { code: "USD", symbol: "$" },
  { code: "EUR", symbol: "€" },
  { code: "GBP", symbol: "£" },
  { code: "JPY", symbol: "¥" },
  { code: "CAD", symbol: "C$" },
  { code: "AUD", symbol: "A$" },
  { code: "INR", symbol: "₹" },
]

export default function NewExpensePage() {
  const router = useRouter()
  const { user, company } = useAuth()
  const [categories, setCategories] = useState<ExpenseCategory[]>([])
  const [departments, setDepartments] = useState<Department[]>([])
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    amount: "",
    currency: company?.currency || "USD",
    categoryId: "",
    departmentId: "",
  })
  const [receiptFile, setReceiptFile] = useState<File | null>(null)
  const [receiptPreview, setReceiptPreview] = useState<string | null>(null)
  const [error, setError] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [isScanning, setIsScanning] = useState(false)
  const [ocrSuccess, setOcrSuccess] = useState(false)
  const [showReceiptModal, setShowReceiptModal] = useState(false)
  const [receiptData, setReceiptData] = useState<ReceiptData | null>(null)
  const [isLoadingData, setIsLoadingData] = useState(true)

  // Load categories and departments - this runs every time the component mounts
  useEffect(() => {
    const loadData = () => {
      // Check if we're on the client side
      if (typeof window === 'undefined') return

      console.log('🔄 Loading categories and departments for company:', company?.id)
      setIsLoadingData(true)
      
      // Load categories from localStorage (fallback) or create default ones
      const categoriesData = localStorage.getItem("categories")
      let allCategories: ExpenseCategory[] = []
      
      try {
        allCategories = categoriesData ? JSON.parse(categoriesData) : []
      } catch (error) {
        console.error('Error parsing categories from localStorage:', error)
        allCategories = []
      }
      
      // If no categories exist, create default ones
      if (allCategories.length === 0) {
        console.log('📝 Creating default categories')
        const defaultCategories: ExpenseCategory[] = [
          { id: "cat_1", name: "Meals", companyId: company?.id || "default", createdAt: new Date().toISOString() },
          { id: "cat_2", name: "Transportation", companyId: company?.id || "default", createdAt: new Date().toISOString() },
          { id: "cat_3", name: "Accommodation", companyId: company?.id || "default", createdAt: new Date().toISOString() },
          { id: "cat_4", name: "Office Supplies", companyId: company?.id || "default", createdAt: new Date().toISOString() },
          { id: "cat_5", name: "Travel", companyId: company?.id || "default", createdAt: new Date().toISOString() },
          { id: "cat_6", name: "Entertainment", companyId: company?.id || "default", createdAt: new Date().toISOString() },
          { id: "cat_7", name: "Training", companyId: company?.id || "default", createdAt: new Date().toISOString() },
          { id: "cat_8", name: "Equipment", companyId: company?.id || "default", createdAt: new Date().toISOString() }
        ]
        allCategories = defaultCategories
        localStorage.setItem("categories", JSON.stringify(defaultCategories))
        console.log('✅ Default categories created and saved to localStorage')
      }
      
      const filteredCategories = allCategories.filter((c) => c.companyId === company?.id || c.companyId === "default")
      setCategories(filteredCategories)
      console.log('📊 Categories loaded:', filteredCategories.length, 'items')

      // Load departments from localStorage (fallback) or create default ones
      const departmentsData = localStorage.getItem("departments")
      let allDepartments: Department[] = []
      
      try {
        allDepartments = departmentsData ? JSON.parse(departmentsData) : []
      } catch (error) {
        console.error('Error parsing departments from localStorage:', error)
        allDepartments = []
      }
      
      // If no departments exist, create default ones
      if (allDepartments.length === 0) {
        console.log('📝 Creating default departments')
        const defaultDepartments: Department[] = [
          { id: "dept_1", name: "Engineering", companyId: company?.id || "default", createdAt: new Date().toISOString() },
          { id: "dept_2", name: "Sales", companyId: company?.id || "default", createdAt: new Date().toISOString() },
          { id: "dept_3", name: "Marketing", companyId: company?.id || "default", createdAt: new Date().toISOString() },
          { id: "dept_4", name: "HR", companyId: company?.id || "default", createdAt: new Date().toISOString() },
          { id: "dept_5", name: "Finance", companyId: company?.id || "default", createdAt: new Date().toISOString() },
          { id: "dept_6", name: "Operations", companyId: company?.id || "default", createdAt: new Date().toISOString() },
          { id: "dept_7", name: "Customer Support", companyId: company?.id || "default", createdAt: new Date().toISOString() }
        ]
        allDepartments = defaultDepartments
        localStorage.setItem("departments", JSON.stringify(defaultDepartments))
        console.log('✅ Default departments created and saved to localStorage')
      }
      
      const filteredDepartments = allDepartments.filter((d) => d.companyId === company?.id || d.companyId === "default")
      setDepartments(filteredDepartments)
      console.log('📊 Departments loaded:', filteredDepartments.length, 'items')
      
      setIsLoadingData(false)
    }

    // Load data immediately
    loadData()
    
    // Also load data when company changes
    if (company?.id) {
      loadData()
    }
  }, [company])

  // Additional useEffect to ensure data loads on component mount
  useEffect(() => {
    const timer = setTimeout(() => {
      if (categories.length === 0 || departments.length === 0) {
        console.log('🔄 Retrying to load categories and departments...')
        const categoriesData = localStorage.getItem("categories")
        const departmentsData = localStorage.getItem("departments")
        
        if (categoriesData) {
          try {
            const allCategories = JSON.parse(categoriesData)
            const filteredCategories = allCategories.filter((c) => c.companyId === company?.id || c.companyId === "default")
            setCategories(filteredCategories)
            console.log('🔄 Categories reloaded:', filteredCategories.length, 'items')
          } catch (error) {
            console.error('Error reloading categories:', error)
          }
        }
        
        if (departmentsData) {
          try {
            const allDepartments = JSON.parse(departmentsData)
            const filteredDepartments = allDepartments.filter((d) => d.companyId === company?.id || d.companyId === "default")
            setDepartments(filteredDepartments)
            console.log('🔄 Departments reloaded:', filteredDepartments.length, 'items')
          } catch (error) {
            console.error('Error reloading departments:', error)
          }
        }
      }
    }, 1000)

    return () => clearTimeout(timer)
  }, [company?.id])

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

    // Perform OCR scan
    setIsScanning(true)
    setError("")
    try {
      const ocrResult = await scanReceipt(file)

      // Auto-fill form with OCR data if confidence is high
      if (ocrResult.confidence > 0.8) {
        if (ocrResult.amount) {
          setFormData((prev) => ({ ...prev, amount: ocrResult.amount!.toFixed(2) }))
        }
        if (ocrResult.merchant && !formData.title) {
          setFormData((prev) => ({ ...prev, title: `Expense at ${ocrResult.merchant}` }))
        }
        if (ocrResult.category) {
          const matchingCategory = categories.find((c) => c.name.toLowerCase() === ocrResult.category?.toLowerCase())
          if (matchingCategory) {
            setFormData((prev) => ({ ...prev, categoryId: matchingCategory.id }))
          }
        }
        setOcrSuccess(true)
        setTimeout(() => setOcrSuccess(false), 3000)
      }
    } catch (err) {
      console.error("[v0] OCR scan failed:", err)
    } finally {
      setIsScanning(false)
    }
  }

  const handleRemoveFile = () => {
    setReceiptFile(null)
    setReceiptPreview(null)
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
    }

    // Validate expense using approval engine
    const validation = ApprovalEngine.validateExpense(newExpense)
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
    
    console.log('Expense saved:', newExpense)
    console.log('All expenses:', expenses)

    // Create audit log
    const auditLog = {
      id: `audit_${Date.now()}`,
      entityType: "expense" as const,
      entityId: expenseId,
      action: isDraft ? "created_draft" : "submitted",
      userId: user!.id,
      timestamp: new Date().toISOString(),
      details: { title: sanitizedTitle, amount },
    }

    const auditLogsData = localStorage.getItem("auditLogs")
    const auditLogs = auditLogsData ? JSON.parse(auditLogsData) : []
    auditLogs.push(auditLog)
    localStorage.setItem("auditLogs", JSON.stringify(auditLogs))

    router.push("/expenses")
  }

  const handleReceiptDataExtracted = (data: ReceiptData) => {
    setReceiptData(data)
    
    // Auto-fill form with extracted data
    if (data.merchant) {
      setFormData(prev => ({ ...prev, title: data.merchant }))
    }
    if (data.total > 0) {
      setFormData(prev => ({ ...prev, amount: data.total }))
    }
    if (data.date) {
      // You could add a date field to the form if needed
      console.log('Receipt date:', data.date)
    }
  }

  return (
    <ProtectedRoute>
      <AppLayout>
        <div className="max-w-3xl mx-auto space-y-6">
          <div className="flex items-center gap-4">
            <Link href="/expenses" aria-label="Back to expenses">
              <Button variant="ghost" size="icon">
                <ArrowLeft className="h-4 w-4" />
                <span className="sr-only">Back to expenses</span>
              </Button>
            </Link>
            <div>
              <h1 className="text-3xl font-bold">New Expense</h1>
              <p className="text-muted-foreground">Submit a new expense request</p>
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

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="amount">
                      Amount{" "}
                      <span className="text-destructive" aria-label="required">
                        *
                      </span>
                    </Label>
                    <Input
                      id="amount"
                      type="number"
                      step="0.01"
                      min="0"
                      max="1000000"
                      placeholder="0.00"
                      value={formData.amount}
                      onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                      required
                      aria-required="true"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="currency">Currency</Label>
                    <Select
                      value={formData.currency}
                      onValueChange={(value) => setFormData({ ...formData, currency: value })}
                    >
                      <SelectTrigger id="currency" aria-label="Select currency">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {CURRENCIES.map((curr) => (
                          <SelectItem key={curr.code} value={curr.code}>
                            {curr.code} ({curr.symbol})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="category">
                        Category{" "}
                        <span className="text-destructive" aria-label="required">
                          *
                        </span>
                      </Label>
                      {categories.length === 0 && (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            console.log('🔄 Force refreshing categories and departments...')
                            setIsLoadingData(true)
                            // Force reload data
                            const categoriesData = localStorage.getItem("categories")
                            const departmentsData = localStorage.getItem("departments")
                            
                            if (categoriesData) {
                              try {
                                const allCategories = JSON.parse(categoriesData)
                                const filteredCategories = allCategories.filter((c) => c.companyId === company?.id || c.companyId === "default")
                                setCategories(filteredCategories)
                                console.log('🔄 Categories force reloaded:', filteredCategories.length, 'items')
                              } catch (error) {
                                console.error('Error force reloading categories:', error)
                              }
                            }
                            
                            if (departmentsData) {
                              try {
                                const allDepartments = JSON.parse(departmentsData)
                                const filteredDepartments = allDepartments.filter((d) => d.companyId === company?.id || d.companyId === "default")
                                setDepartments(filteredDepartments)
                                console.log('🔄 Departments force reloaded:', filteredDepartments.length, 'items')
                              } catch (error) {
                                console.error('Error force reloading departments:', error)
                              }
                            }
                            
                            setIsLoadingData(false)
                          }}
                          className="text-xs"
                        >
                          🔄 Refresh
                        </Button>
                      )}
                    </div>
                    <Select
                      value={formData.categoryId}
                      onValueChange={(value) => setFormData({ ...formData, categoryId: value })}
                    >
                      <SelectTrigger id="category" aria-label="Select category">
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        {isLoadingData ? (
                          <SelectItem value="loading" disabled>
                            <div className="flex items-center gap-2">
                              <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                              Loading categories...
                            </div>
                          </SelectItem>
                        ) : categories.length === 0 ? (
                          <SelectItem value="no-categories" disabled>
                            No categories available
                          </SelectItem>
                        ) : (
                          categories.map((cat) => (
                            <SelectItem key={cat.id} value={cat.id}>
                              {cat.name}
                            </SelectItem>
                          ))
                        )}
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
                        {isLoadingData ? (
                          <SelectItem value="loading" disabled>
                            <div className="flex items-center gap-2">
                              <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                              Loading departments...
                            </div>
                          </SelectItem>
                        ) : departments.length === 0 ? (
                          <SelectItem value="no-departments" disabled>
                            No departments available
                          </SelectItem>
                        ) : (
                          departments.map((dept) => (
                            <SelectItem key={dept.id} value={dept.id}>
                              {dept.name}
                            </SelectItem>
                          ))
                        )}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="receipt">Receipt</Label>
                  {!receiptPreview ? (
                    <div className="border-2 border-dashed border-border rounded-lg p-8 text-center hover:border-primary/50 transition-colors">
                      <Upload className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                      <p className="text-sm text-muted-foreground mb-2">
                        Upload receipt image (Max 5MB, JPEG/PNG/WebP)
                      </p>
                      <Input
                        id="receipt"
                        type="file"
                        accept="image/jpeg,image/jpg,image/png,image/webp"
                        onChange={handleFileChange}
                        className="max-w-xs mx-auto"
                        aria-label="Upload receipt"
                      />
                      {isScanning && (
                        <div className="mt-4 flex items-center justify-center gap-2 text-sm text-primary">
                          <Sparkles className="h-4 w-4 animate-pulse" />
                          <span>Scanning receipt with OCR...</span>
                        </div>
                      )}
                      {ocrSuccess && (
                        <Alert className="mt-4 bg-accent/10 border-accent">
                          <AlertDescription className="text-sm">
                            <Sparkles className="h-4 w-4 inline mr-2" />
                            Receipt scanned! Form auto-filled with detected data.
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
                      <div className="mt-4 flex justify-center gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => setShowReceiptModal(true)}
                          className="flex items-center gap-2"
                        >
                          <Eye className="h-4 w-4" />
                          View with OCR
                        </Button>
                        {receiptData && (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => setShowReceiptModal(true)}
                            className="flex items-center gap-2"
                          >
                            <FileText className="h-4 w-4" />
                            Extracted Data
                          </Button>
                        )}
                      </div>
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

      {/* Receipt OCR Modal */}
      {receiptPreview && (
        <ReceiptModal
          isOpen={showReceiptModal}
          onClose={() => setShowReceiptModal(false)}
          imageUrl={receiptPreview}
          onDataExtracted={handleReceiptDataExtracted}
          title="Receipt OCR Analysis"
          description="Extract text and data from your receipt using OCR technology"
        />
      )}
    </ProtectedRoute>
  )
}
