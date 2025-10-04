"use client"

import { useEffect, useState } from "react"
import { useAuth } from "@/lib/auth-context-supabase"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import { Plus, Pencil, Trash2 } from "lucide-react"
import type { Department } from "@/lib/types"
import { Alert, AlertDescription } from "@/components/ui/alert"

export function DepartmentsTab() {
  const { company } = useAuth()
  const [departments, setDepartments] = useState<Department[]>([])
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingDepartment, setEditingDepartment] = useState<Department | null>(null)
  const [formData, setFormData] = useState({
    name: "",
    description: "",
  })
  const [error, setError] = useState("")

  useEffect(() => {
    loadDepartments()
  }, [company])

  const loadDepartments = () => {
    const departmentsData = localStorage.getItem("departments")
    const allDepartments: Department[] = departmentsData ? JSON.parse(departmentsData) : []
    setDepartments(allDepartments.filter((d) => d.companyId === company?.id))
  }

  const handleOpenDialog = (department?: Department) => {
    if (department) {
      setEditingDepartment(department)
      setFormData({
        name: department.name,
        description: department.description || "",
      })
    } else {
      setEditingDepartment(null)
      setFormData({
        name: "",
        description: "",
      })
    }
    setError("")
    setIsDialogOpen(true)
  }

  const handleSubmit = () => {
    if (!formData.name) {
      setError("Please enter a department name")
      return
    }

    const departmentsData = localStorage.getItem("departments")
    const allDepartments: Department[] = departmentsData ? JSON.parse(departmentsData) : []

    if (editingDepartment) {
      // Update existing department
      const departmentIndex = allDepartments.findIndex((d) => d.id === editingDepartment.id)
      if (departmentIndex !== -1) {
        allDepartments[departmentIndex] = {
          ...allDepartments[departmentIndex],
          name: formData.name,
          description: formData.description,
        }
      }
    } else {
      // Create new department
      const newDepartment: Department = {
        id: `dept_${Date.now()}`,
        companyId: company!.id,
        name: formData.name,
        description: formData.description,
        createdAt: new Date().toISOString(),
      }
      allDepartments.push(newDepartment)
    }

    localStorage.setItem("departments", JSON.stringify(allDepartments))
    setIsDialogOpen(false)
    loadDepartments()
  }

  const handleDelete = (departmentId: string) => {
    if (!confirm("Are you sure you want to delete this department?")) return

    const departmentsData = localStorage.getItem("departments")
    const allDepartments: Department[] = departmentsData ? JSON.parse(departmentsData) : []
    const filteredDepartments = allDepartments.filter((d) => d.id !== departmentId)
    localStorage.setItem("departments", JSON.stringify(filteredDepartments))
    loadDepartments()
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Departments</CardTitle>
            <CardDescription>Manage company departments</CardDescription>
          </div>
          <Button onClick={() => handleOpenDialog()}>
            <Plus className="h-4 w-4 mr-2" />
            Add Department
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid gap-4 md:grid-cols-2">
          {departments.map((department) => (
            <div key={department.id} className="p-4 border rounded-lg">
              <div className="flex items-start justify-between mb-2">
                <h3 className="font-semibold">{department.name}</h3>
                <div className="flex gap-2">
                  <Button variant="ghost" size="icon" onClick={() => handleOpenDialog(department)}>
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => handleDelete(department.id)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              {department.description && <p className="text-sm text-muted-foreground">{department.description}</p>}
            </div>
          ))}
        </div>
      </CardContent>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingDepartment ? "Edit Department" : "Add New Department"}</DialogTitle>
            <DialogDescription>
              {editingDepartment ? "Update department information" : "Create a new department"}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Name</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Engineering, Sales, Marketing..."
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Optional description"
                rows={3}
              />
            </div>

            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSubmit}>{editingDepartment ? "Update" : "Create"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  )
}
