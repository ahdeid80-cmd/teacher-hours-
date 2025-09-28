"use client"

import type React from "react"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { Building2, Plus, Edit, Trash2, MapPin, Phone, Mail, ArrowRight } from "lucide-react"
import Link from "next/link"

interface Institute {
  id: string
  name: string
  hourlyRate: number
  contactPerson: string
  phone: string
  email: string
  address: string
  notes: string
  isActive: boolean
  createdAt: string
}

export default function InstitutesPage() {
  const [institutes, setInstitutes] = useState<Institute[]>([
    {
      id: "1",
      name: "معهد النور للتعليم",
      hourlyRate: 65,
      contactPerson: "أحمد محمد",
      phone: "0501234567",
      email: "info@alnoor.edu.sa",
      address: "الرياض، حي النرجس",
      notes: "معهد متميز، يفضل الحضور قبل 15 دقيقة",
      isActive: true,
      createdAt: "2024-01-15",
    },
    {
      id: "2",
      name: "أكاديمية المستقبل",
      hourlyRate: 55,
      contactPerson: "فاطمة العلي",
      phone: "0507654321",
      email: "contact@future-academy.com",
      address: "جدة، حي الزهراء",
      notes: "يتطلب تحضير مسبق للمواد",
      isActive: true,
      createdAt: "2024-02-01",
    },
    {
      id: "3",
      name: "مركز التميز التعليمي",
      hourlyRate: 60,
      contactPerson: "خالد السعد",
      phone: "0551122334",
      email: "admin@excellence-center.sa",
      address: "الدمام، حي الشاطئ",
      notes: "",
      isActive: false,
      createdAt: "2024-03-10",
    },
  ])

  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingInstitute, setEditingInstitute] = useState<Institute | null>(null)
  const [formData, setFormData] = useState({
    name: "",
    hourlyRate: "",
    contactPerson: "",
    phone: "",
    email: "",
    address: "",
    notes: "",
  })

  const resetForm = () => {
    setFormData({
      name: "",
      hourlyRate: "",
      contactPerson: "",
      phone: "",
      email: "",
      address: "",
      notes: "",
    })
    setEditingInstitute(null)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (editingInstitute) {
      // Update existing institute
      setInstitutes((prev) =>
        prev.map((inst) =>
          inst.id === editingInstitute.id ? { ...inst, ...formData, hourlyRate: Number(formData.hourlyRate) } : inst,
        ),
      )
    } else {
      // Add new institute
      const newInstitute: Institute = {
        id: Date.now().toString(),
        ...formData,
        hourlyRate: Number(formData.hourlyRate),
        isActive: true,
        createdAt: new Date().toISOString().split("T")[0],
      }
      setInstitutes((prev) => [...prev, newInstitute])
    }

    setIsDialogOpen(false)
    resetForm()
  }

  const handleEdit = (institute: Institute) => {
    setEditingInstitute(institute)
    setFormData({
      name: institute.name,
      hourlyRate: institute.hourlyRate.toString(),
      contactPerson: institute.contactPerson,
      phone: institute.phone,
      email: institute.email,
      address: institute.address,
      notes: institute.notes,
    })
    setIsDialogOpen(true)
  }

  const handleDelete = (id: string) => {
    setInstitutes((prev) => prev.filter((inst) => inst.id !== id))
  }

  const toggleStatus = (id: string) => {
    setInstitutes((prev) => prev.map((inst) => (inst.id === id ? { ...inst, isActive: !inst.isActive } : inst)))
  }

  const activeInstitutes = institutes.filter((inst) => inst.isActive)
  const inactiveInstitutes = institutes.filter((inst) => !inst.isActive)

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Link
                href="/"
                className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
              >
                <ArrowRight className="w-4 h-4" />
                العودة للرئيسية
              </Link>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center">
                <Building2 className="w-5 h-5 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-foreground">إدارة المعاهد</h1>
                <p className="text-sm text-muted-foreground">إضافة وتعديل معلومات المعاهد</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="border-0 shadow-sm bg-gradient-to-br from-primary/5 to-primary/10">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">إجمالي المعاهد</p>
                  <p className="text-2xl font-bold text-foreground">{institutes.length}</p>
                </div>
                <Building2 className="w-8 h-8 text-primary" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm bg-gradient-to-br from-accent/5 to-accent/10">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">المعاهد النشطة</p>
                  <p className="text-2xl font-bold text-foreground">{activeInstitutes.length}</p>
                </div>
                <div className="w-8 h-8 bg-accent rounded-full flex items-center justify-center">
                  <div className="w-3 h-3 bg-accent-foreground rounded-full"></div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm bg-gradient-to-br from-chart-2/5 to-chart-2/10">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">متوسط السعر</p>
                  <p className="text-2xl font-bold text-foreground">
                    {activeInstitutes.length > 0
                      ? Math.round(
                          activeInstitutes.reduce((sum, inst) => sum + inst.hourlyRate, 0) / activeInstitutes.length,
                        )
                      : 0}
                  </p>
                </div>
                <div className="text-chart-2 text-xs">ريال/ساعة</div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Add Institute Button */}
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-foreground">قائمة المعاهد</h2>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={resetForm} className="gap-2">
                <Plus className="w-4 h-4" />
                إضافة معهد جديد
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>{editingInstitute ? "تعديل معلومات المعهد" : "إضافة معهد جديد"}</DialogTitle>
                <DialogDescription>
                  {editingInstitute ? "قم بتعديل معلومات المعهد أدناه" : "أدخل معلومات المعهد الجديد أدناه"}
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">اسم المعهد *</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
                      placeholder="مثال: معهد النور للتعليم"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="hourlyRate">السعر بالساعة (ريال) *</Label>
                    <Input
                      id="hourlyRate"
                      type="number"
                      value={formData.hourlyRate}
                      onChange={(e) => setFormData((prev) => ({ ...prev, hourlyRate: e.target.value }))}
                      placeholder="60"
                      min="1"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="contactPerson">الشخص المسؤول</Label>
                    <Input
                      id="contactPerson"
                      value={formData.contactPerson}
                      onChange={(e) => setFormData((prev) => ({ ...prev, contactPerson: e.target.value }))}
                      placeholder="أحمد محمد"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">رقم الهاتف</Label>
                    <Input
                      id="phone"
                      value={formData.phone}
                      onChange={(e) => setFormData((prev) => ({ ...prev, phone: e.target.value }))}
                      placeholder="0501234567"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="email">البريد الإلكتروني</Label>
                    <Input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData((prev) => ({ ...prev, email: e.target.value }))}
                      placeholder="info@institute.com"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="address">العنوان</Label>
                    <Input
                      id="address"
                      value={formData.address}
                      onChange={(e) => setFormData((prev) => ({ ...prev, address: e.target.value }))}
                      placeholder="الرياض، حي النرجس"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="notes">ملاحظات</Label>
                  <Textarea
                    id="notes"
                    value={formData.notes}
                    onChange={(e) => setFormData((prev) => ({ ...prev, notes: e.target.value }))}
                    placeholder="أي ملاحظات إضافية..."
                    rows={3}
                  />
                </div>

                <div className="flex gap-3 pt-4">
                  <Button type="submit" className="flex-1">
                    {editingInstitute ? "حفظ التعديلات" : "إضافة المعهد"}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setIsDialogOpen(false)}
                    className="bg-transparent"
                  >
                    إلغاء
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Active Institutes */}
        {activeInstitutes.length > 0 && (
          <div className="mb-8">
            <h3 className="text-lg font-semibold text-foreground mb-4">المعاهد النشطة</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {activeInstitutes.map((institute) => (
                <Card key={institute.id} className="border-0 shadow-sm hover:shadow-md transition-shadow">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="text-lg text-foreground">{institute.name}</CardTitle>
                        <CardDescription className="mt-1">
                          {institute.contactPerson && <span className="text-sm">{institute.contactPerson}</span>}
                        </CardDescription>
                      </div>
                      <Badge variant="secondary" className="bg-accent/10 text-accent-foreground">
                        نشط
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex items-center justify-between p-3 bg-primary/5 rounded-lg">
                      <span className="text-sm font-medium text-foreground">السعر بالساعة</span>
                      <span className="text-lg font-bold text-primary">{institute.hourlyRate} ريال</span>
                    </div>

                    {institute.phone && (
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Phone className="w-4 h-4" />
                        <span>{institute.phone}</span>
                      </div>
                    )}

                    {institute.email && (
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Mail className="w-4 h-4" />
                        <span>{institute.email}</span>
                      </div>
                    )}

                    {institute.address && (
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <MapPin className="w-4 h-4" />
                        <span>{institute.address}</span>
                      </div>
                    )}

                    {institute.notes && (
                      <div className="p-3 bg-muted/30 rounded-lg">
                        <p className="text-sm text-muted-foreground">{institute.notes}</p>
                      </div>
                    )}

                    <div className="flex gap-2 pt-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEdit(institute)}
                        className="flex-1 gap-2 bg-transparent"
                      >
                        <Edit className="w-3 h-3" />
                        تعديل
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => toggleStatus(institute.id)}
                        className="bg-transparent"
                      >
                        إيقاف
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDelete(institute.id)}
                        className="text-destructive hover:text-destructive bg-transparent"
                      >
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Inactive Institutes */}
        {inactiveInstitutes.length > 0 && (
          <div>
            <h3 className="text-lg font-semibold text-foreground mb-4">المعاهد المتوقفة</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {inactiveInstitutes.map((institute) => (
                <Card key={institute.id} className="border-0 shadow-sm opacity-60">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="text-lg text-foreground">{institute.name}</CardTitle>
                        <CardDescription className="mt-1">
                          {institute.contactPerson && <span className="text-sm">{institute.contactPerson}</span>}
                        </CardDescription>
                      </div>
                      <Badge variant="secondary" className="bg-muted text-muted-foreground">
                        متوقف
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                      <span className="text-sm font-medium text-foreground">السعر بالساعة</span>
                      <span className="text-lg font-bold text-muted-foreground">{institute.hourlyRate} ريال</span>
                    </div>

                    <div className="flex gap-2 pt-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => toggleStatus(institute.id)}
                        className="flex-1 bg-transparent"
                      >
                        تفعيل
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDelete(institute.id)}
                        className="text-destructive hover:text-destructive bg-transparent"
                      >
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {institutes.length === 0 && (
          <Card className="border-0 shadow-sm">
            <CardContent className="p-12 text-center">
              <Building2 className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-foreground mb-2">لا توجد معاهد مضافة</h3>
              <p className="text-muted-foreground mb-6">ابدأ بإضافة معهدك الأول لتتبع ساعات التدريس</p>
              <Button onClick={() => setIsDialogOpen(true)} className="gap-2">
                <Plus className="w-4 h-4" />
                إضافة معهد جديد
              </Button>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  )
}
