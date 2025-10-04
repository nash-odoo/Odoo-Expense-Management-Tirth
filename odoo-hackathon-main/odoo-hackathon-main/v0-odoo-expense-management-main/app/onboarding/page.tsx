"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/lib/auth-context-supabase"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { CheckCircle2 } from "lucide-react"

const CURRENCIES = [
  { code: "USD", name: "US Dollar" },
  { code: "EUR", name: "Euro" },
  { code: "GBP", name: "British Pound" },
  { code: "JPY", name: "Japanese Yen" },
  { code: "CAD", name: "Canadian Dollar" },
  { code: "AUD", name: "Australian Dollar" },
  { code: "INR", name: "Indian Rupee" },
]

export default function OnboardingPage() {
  const router = useRouter()
  const { company } = useAuth()
  const [step, setStep] = useState(1)
  const [currency, setCurrency] = useState("USD")
  const [departments, setDepartments] = useState([""])
  const [categories, setCategories] = useState([""])

  const handleAddDepartment = () => {
    setDepartments([...departments, ""])
  }

  const handleAddCategory = () => {
    setCategories([...categories, ""])
  }

  const handleDepartmentChange = (index: number, value: string) => {
    const newDepartments = [...departments]
    newDepartments[index] = value
    setDepartments(newDepartments)
  }

  const handleCategoryChange = (index: number, value: string) => {
    const newCategories = [...categories]
    newCategories[index] = value
    setCategories(newCategories)
  }

  const handleNext = () => {
    if (step === 1) {
      // Save currency
      const companiesData = localStorage.getItem("companies")
      const companies = companiesData ? JSON.parse(companiesData) : []
      const companyIndex = companies.findIndex((c: any) => c.id === company?.id)
      if (companyIndex !== -1) {
        companies[companyIndex].currency = currency
        localStorage.setItem("companies", JSON.stringify(companies))
      }
      setStep(2)
    } else if (step === 2) {
      // Save departments
      const validDepartments = departments.filter((d) => d.trim())
      const departmentObjects = validDepartments.map((name, index) => ({
        id: `dept_${Date.now()}_${index}`,
        name,
        companyId: company?.id,
      }))
      localStorage.setItem("departments", JSON.stringify(departmentObjects))
      setStep(3)
    } else if (step === 3) {
      // Save categories
      const validCategories = categories.filter((c) => c.trim())
      const categoryObjects = validCategories.map((name, index) => ({
        id: `cat_${Date.now()}_${index}`,
        name,
        companyId: company?.id,
      }))
      localStorage.setItem("categories", JSON.stringify(categoryObjects))
      setStep(4)
    }
  }

  const handleFinish = () => {
    router.push("/dashboard")
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-secondary/30 p-4">
      <Card className="w-full max-w-2xl">
        <CardHeader>
          <CardTitle className="text-2xl">Welcome to {company?.name}</CardTitle>
          <CardDescription>Let's set up your expense management system</CardDescription>
          <div className="flex gap-2 mt-4">
            {[1, 2, 3, 4].map((s) => (
              <div key={s} className={`h-2 flex-1 rounded-full ${s <= step ? "bg-primary" : "bg-muted"}`} />
            ))}
          </div>
        </CardHeader>
        <CardContent>
          {step === 1 && (
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-semibold mb-4">Company Currency</h3>
                <p className="text-sm text-muted-foreground mb-4">Select your primary currency for expense reporting</p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="currency">Default Currency</Label>
                <Select value={currency} onValueChange={setCurrency}>
                  <SelectTrigger id="currency">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {CURRENCIES.map((curr) => (
                      <SelectItem key={curr.code} value={curr.code}>
                        {curr.code} - {curr.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Button onClick={handleNext} className="w-full mt-6">
                Continue
              </Button>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-semibold mb-4">Departments</h3>
                <p className="text-sm text-muted-foreground mb-4">Add departments to organize your team</p>
              </div>
              {departments.map((dept, index) => (
                <div key={index} className="space-y-2">
                  <Label htmlFor={`dept-${index}`}>Department {index + 1}</Label>
                  <Input
                    id={`dept-${index}`}
                    placeholder="e.g., Engineering, Sales, Marketing"
                    value={dept}
                    onChange={(e) => handleDepartmentChange(index, e.target.value)}
                  />
                </div>
              ))}
              <Button type="button" variant="outline" onClick={handleAddDepartment} className="w-full bg-transparent">
                Add Another Department
              </Button>
              <div className="flex gap-2 mt-6">
                <Button variant="outline" onClick={() => setStep(1)} className="flex-1">
                  Back
                </Button>
                <Button onClick={handleNext} className="flex-1">
                  Continue
                </Button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-semibold mb-4">Expense Categories</h3>
                <p className="text-sm text-muted-foreground mb-4">Define categories for expense classification</p>
              </div>
              {categories.map((cat, index) => (
                <div key={index} className="space-y-2">
                  <Label htmlFor={`cat-${index}`}>Category {index + 1}</Label>
                  <Input
                    id={`cat-${index}`}
                    placeholder="e.g., Travel, Meals, Office Supplies"
                    value={cat}
                    onChange={(e) => handleCategoryChange(index, e.target.value)}
                  />
                </div>
              ))}
              <Button type="button" variant="outline" onClick={handleAddCategory} className="w-full bg-transparent">
                Add Another Category
              </Button>
              <div className="flex gap-2 mt-6">
                <Button variant="outline" onClick={() => setStep(2)} className="flex-1">
                  Back
                </Button>
                <Button onClick={handleNext} className="flex-1">
                  Continue
                </Button>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-6 text-center py-8">
              <div className="flex justify-center">
                <CheckCircle2 className="h-16 w-16 text-accent" />
              </div>
              <div>
                <h3 className="text-2xl font-bold mb-2">All Set!</h3>
                <p className="text-muted-foreground">Your expense management system is ready to use</p>
              </div>
              <div className="bg-secondary/50 rounded-lg p-4 space-y-2 text-left">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-accent" />
                  <span className="text-sm">Company currency configured</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-accent" />
                  <span className="text-sm">Departments created</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-accent" />
                  <span className="text-sm">Expense categories defined</span>
                </div>
              </div>
              <Button onClick={handleFinish} className="w-full" size="lg">
                Go to Dashboard
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
