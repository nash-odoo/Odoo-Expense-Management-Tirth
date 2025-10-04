"use client"

import { useEffect, useState } from "react"
import { useAuth } from "@/lib/auth-context-supabase"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Save } from "lucide-react"
import type { Company } from "@/lib/types"

const CURRENCIES = [
  { code: "USD", symbol: "$" },
  { code: "EUR", symbol: "€" },
  { code: "GBP", symbol: "£" },
  { code: "JPY", symbol: "¥" },
  { code: "CAD", symbol: "C$" },
  { code: "AUD", symbol: "A$" },
  { code: "INR", symbol: "₹" },
]

export function SettingsTab() {
  const { company, setCompany } = useAuth()
  const [formData, setFormData] = useState({
    name: "",
    currency: "USD",
  })
  const [success, setSuccess] = useState(false)

  useEffect(() => {
    if (company) {
      setFormData({
        name: company.name,
        currency: company.currency,
      })
    }
  }, [company])

  const handleSubmit = () => {
    if (!company) return

    const companiesData = localStorage.getItem("companies")
    const allCompanies: Company[] = companiesData ? JSON.parse(companiesData) : []
    const companyIndex = allCompanies.findIndex((c) => c.id === company.id)

    if (companyIndex !== -1) {
      allCompanies[companyIndex] = {
        ...allCompanies[companyIndex],
        name: formData.name,
        currency: formData.currency,
      }
      localStorage.setItem("companies", JSON.stringify(allCompanies))
      setCompany(allCompanies[companyIndex])
      setSuccess(true)
      setTimeout(() => setSuccess(false), 3000)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Company Settings</CardTitle>
        <CardDescription>Manage your company information and preferences</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="company-name">Company Name</Label>
            <Input
              id="company-name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="Acme Corporation"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="currency">Default Currency</Label>
            <Select value={formData.currency} onValueChange={(value) => setFormData({ ...formData, currency: value })}>
              <SelectTrigger id="currency">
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

          {success && (
            <Alert>
              <AlertDescription>Settings saved successfully!</AlertDescription>
            </Alert>
          )}

          <Button onClick={handleSubmit}>
            <Save className="h-4 w-4 mr-2" />
            Save Settings
          </Button>
        </div>

        <div className="pt-6 border-t">
          <h3 className="font-semibold mb-2">Approval Workflow Rules</h3>
          <div className="space-y-2 text-sm text-muted-foreground">
            <p>• Expenses up to $1,000: Manager approval required</p>
            <p>• Expenses $1,001 - $5,000: Manager + Finance approval required</p>
            <p>• Expenses $5,001 - $10,000: Manager + Finance + Director approval required</p>
            <p>• Expenses over $10,000: All approval roles required</p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
