"use client"

import type React from "react"

import { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Clock, Plus, Edit, Trash2, ArrowRight, CalendarIcon, Building2, Timer } from "lucide-react"
import { format } from "date-fns"
import { ar } from "date-fns/locale"
import Link from "next/link"

interface TimeEntry {
  id: string
  instituteId: string
  instituteName: string
  date: string
  startTime: string
  endTime: string
  hours: number
  hourlyRate: number
  subject: string
  notes: string
  createdAt: string
}

interface Institute {
  id: string
  name: string
  hourlyRate: number
  isActive: boolean
}

export default function TimeTrackingPage() {
  // Mock institutes data
  const [institutes] = useState<Institute[]>([
    { id: "1", name: "معهد النور للتعليم", hourlyRate: 65, isActive: true },
    { id: "2", name: "أكاديمية المستقبل", hourlyRate: 55, isActive: true },
    { id: "3", name: "مركز التميز التعليمي", hourlyRate: 60, isActive: true },
  ])

  const [timeEntries, setTimeEntries] = useState<TimeEntry[]>([
    {
      id: "1",
      instituteId: "1",
      instituteName: "معهد النور للتعليم",
      date: "2025-01-15",
      startTime: "09:00",
      endTime: "13:00",
      hours: 4,
      hourlyRate: 65,
      subject: "الرياضيات - الصف الثالث الثانوي",
      notes: "مراجعة الفصل الأول",
      createdAt: "2025-01-15T09:00:00",
    },
    {
      id: "2",
      instituteId: "2",
      instituteName: "أكاديمية المستقبل",
      date: "2025-01-14",
      startTime: "15:00",
      endTime: "18:00",
      hours: 3,
      hourlyRate: 55,
      subject: "الفيزياء - الصف الثاني الثانوي",
      notes: "شرح الحركة الدائرية",
      createdAt: "2025-01-14T15:00:00",
    },
    {
      id: "3",
      instituteId: "3",
      instituteName: "مركز التميز التعليمي",
      date: "2025-01-13",
      startTime: "10:00",
      endTime: "15:00",
      hours: 5,
      hourlyRate: 60,
      subject: "الكيمياء - الصف الأول الثانوي",
      notes: "تجارب عملية في المختبر",
      createdAt: "2025-01-13T10:00:00",
    },
  ])

  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingEntry, setEditingEntry] = useState<TimeEntry | null>(null)
  const [selectedDate, setSelectedDate] = useState<Date>(new Date())
  const [formData, setFormData] = useState({
    instituteId: "",
    date: format(new Date(), "yyyy-MM-dd"),
    startTime: "",
    endTime: "",
    subject: "",
    notes: "",
  })

  const resetForm = () => {
    setFormData({
      instituteId: "",
      date: format(new Date(), "yyyy-MM-dd"),
      startTime: "",
      endTime: "",
      subject: "",
      notes: "",
    })
    setEditingEntry(null)
    setSelectedDate(new Date())
  }

  const calculateHours = (startTime: string, endTime: string): number => {
    if (!startTime || !endTime) return 0
    const start = new Date(`2000-01-01T${startTime}:00`)
    const end = new Date(`2000-01-01T${endTime}:00`)
    const diffMs = end.getTime() - start.getTime()
    return Math.max(0, diffMs / (1000 * 60 * 60))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    const selectedInstitute = institutes.find((inst) => inst.id === formData.instituteId)
    if (!selectedInstitute) return

    const hours = calculateHours(formData.startTime, formData.endTime)
    if (hours <= 0) {
      alert("يرجى التأكد من أوقات البداية والنهاية")
      return
    }

    if (editingEntry) {
      // Update existing entry
      setTimeEntries((prev) =>
        prev.map((entry) =>
          entry.id === editingEntry.id
            ? {
                ...entry,
                ...formData,
                instituteName: selectedInstitute.name,
                hours,
                hourlyRate: selectedInstitute.hourlyRate,
              }
            : entry,
        ),
      )
    } else {
      // Add new entry
      const newEntry: TimeEntry = {
        id: Date.now().toString(),
        ...formData,
        instituteName: selectedInstitute.name,
        hours,
        hourlyRate: selectedInstitute.hourlyRate,
        createdAt: new Date().toISOString(),
      }
      setTimeEntries((prev) => [...prev, newEntry])
    }

    setIsDialogOpen(false)
    resetForm()
  }

  const handleEdit = (entry: TimeEntry) => {
    setEditingEntry(entry)
    setFormData({
      instituteId: entry.instituteId,
      date: entry.date,
      startTime: entry.startTime,
      endTime: entry.endTime,
      subject: entry.subject,
      notes: entry.notes,
    })
    setSelectedDate(new Date(entry.date))
    setIsDialogOpen(true)
  }

  const handleDelete = (id: string) => {
    setTimeEntries((prev) => prev.filter((entry) => entry.id !== id))
  }

  // Calculate today's stats
  const today = format(new Date(), "yyyy-MM-dd")
  const todayEntries = timeEntries.filter((entry) => entry.date === today)
  const todayHours = todayEntries.reduce((sum, entry) => sum + entry.hours, 0)
  const todayEarnings = todayEntries.reduce((sum, entry) => sum + entry.hours * entry.hourlyRate, 0)

  // Calculate this week's stats
  const thisWeekStart = new Date()
  thisWeekStart.setDate(thisWeekStart.getDate() - thisWeekStart.getDay())
  const thisWeekEntries = timeEntries.filter((entry) => {
    const entryDate = new Date(entry.date)
    return entryDate >= thisWeekStart
  })
  const thisWeekHours = thisWeekEntries.reduce((sum, entry) => sum + entry.hours, 0)

  // Sort entries by date (newest first)
  const sortedEntries = [...timeEntries].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())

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
                <Clock className="w-5 h-5 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-foreground">تتبع الساعات اليومية</h1>
                <p className="text-sm text-muted-foreground">تسجيل ساعات التدريس اليومية</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="border-0 shadow-sm bg-gradient-to-br from-primary/5 to-primary/10">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">ساعات اليوم</p>
                  <p className="text-2xl font-bold text-foreground">{todayHours}</p>
                </div>
                <Timer className="w-8 h-8 text-primary" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm bg-gradient-to-br from-accent/5 to-accent/10">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">أرباح اليوم</p>
                  <p className="text-2xl font-bold text-foreground">{todayEarnings}</p>
                </div>
                <div className="text-accent text-xs">ريال</div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm bg-gradient-to-br from-chart-2/5 to-chart-2/10">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">ساعات الأسبوع</p>
                  <p className="text-2xl font-bold text-foreground">{thisWeekHours}</p>
                </div>
                <Clock className="w-8 h-8 text-chart-2" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm bg-gradient-to-br from-chart-3/5 to-chart-3/10">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">إجمالي الجلسات</p>
                  <p className="text-2xl font-bold text-foreground">{timeEntries.length}</p>
                </div>
                <Building2 className="w-8 h-8 text-chart-3" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Add Time Entry Button */}
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-foreground">سجل الساعات</h2>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={resetForm} className="gap-2">
                <Plus className="w-4 h-4" />
                تسجيل ساعات جديدة
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>{editingEntry ? "تعديل تسجيل الساعات" : "تسجيل ساعات جديدة"}</DialogTitle>
                <DialogDescription>
                  {editingEntry ? "قم بتعديل معلومات الجلسة أدناه" : "أدخل معلومات جلسة التدريس أدناه"}
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="institute">المعهد *</Label>
                    <Select
                      value={formData.instituteId}
                      onValueChange={(value) => setFormData((prev) => ({ ...prev, instituteId: value }))}
                      required
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="اختر المعهد" />
                      </SelectTrigger>
                      <SelectContent>
                        {institutes
                          .filter((inst) => inst.isActive)
                          .map((institute) => (
                            <SelectItem key={institute.id} value={institute.id}>
                              <div className="flex items-center justify-between w-full">
                                <span>{institute.name}</span>
                                <span className="text-xs text-muted-foreground mr-2">
                                  {institute.hourlyRate} ريال/ساعة
                                </span>
                              </div>
                            </SelectItem>
                          ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>التاريخ *</Label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          className="w-full justify-start text-right font-normal bg-transparent"
                        >
                          <CalendarIcon className="ml-2 h-4 w-4" />
                          {selectedDate ? format(selectedDate, "PPP", { locale: ar }) : "اختر التاريخ"}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={selectedDate}
                          onSelect={(date) => {
                            if (date) {
                              setSelectedDate(date)
                              setFormData((prev) => ({ ...prev, date: format(date, "yyyy-MM-dd") }))
                            }
                          }}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="startTime">وقت البداية *</Label>
                    <Input
                      id="startTime"
                      type="time"
                      value={formData.startTime}
                      onChange={(e) => setFormData((prev) => ({ ...prev, startTime: e.target.value }))}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="endTime">وقت النهاية *</Label>
                    <Input
                      id="endTime"
                      type="time"
                      value={formData.endTime}
                      onChange={(e) => setFormData((prev) => ({ ...prev, endTime: e.target.value }))}
                      required
                    />
                  </div>
                </div>

                {formData.startTime && formData.endTime && (
                  <div className="p-3 bg-primary/5 rounded-lg">
                    <p className="text-sm text-foreground">
                      <span className="font-medium">إجمالي الساعات: </span>
                      {calculateHours(formData.startTime, formData.endTime)} ساعة
                    </p>
                    {formData.instituteId && (
                      <p className="text-sm text-muted-foreground mt-1">
                        <span className="font-medium">المبلغ المتوقع: </span>
                        {(
                          calculateHours(formData.startTime, formData.endTime) *
                          (institutes.find((inst) => inst.id === formData.instituteId)?.hourlyRate || 0)
                        ).toLocaleString()}{" "}
                        ريال
                      </p>
                    )}
                  </div>
                )}

                <div className="space-y-2">
                  <Label htmlFor="subject">المادة/الموضوع</Label>
                  <Input
                    id="subject"
                    value={formData.subject}
                    onChange={(e) => setFormData((prev) => ({ ...prev, subject: e.target.value }))}
                    placeholder="مثال: الرياضيات - الصف الثالث الثانوي"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="notes">ملاحظات</Label>
                  <Textarea
                    id="notes"
                    value={formData.notes}
                    onChange={(e) => setFormData((prev) => ({ ...prev, notes: e.target.value }))}
                    placeholder="أي ملاحظات حول الجلسة..."
                    rows={3}
                  />
                </div>

                <div className="flex gap-3 pt-4">
                  <Button type="submit" className="flex-1">
                    {editingEntry ? "حفظ التعديلات" : "تسجيل الساعات"}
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

        {/* Time Entries List */}
        {sortedEntries.length > 0 ? (
          <div className="space-y-4">
            {sortedEntries.map((entry) => (
              <Card key={entry.id} className="border-0 shadow-sm hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-lg font-semibold text-foreground">{entry.instituteName}</h3>
                        <Badge variant="secondary" className="bg-primary/10 text-primary">
                          {entry.hours} ساعة
                        </Badge>
                        <Badge variant="outline" className="bg-transparent">
                          {(entry.hours * entry.hourlyRate).toLocaleString()} ريال
                        </Badge>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-muted-foreground">
                        <div className="flex items-center gap-2">
                          <CalendarIcon className="w-4 h-4" />
                          <span>{new Date(entry.date).toLocaleDateString("ar-SA")}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Clock className="w-4 h-4" />
                          <span>
                            {entry.startTime} - {entry.endTime}
                          </span>
                        </div>
                      </div>

                      {entry.subject && (
                        <div className="mt-3 p-3 bg-muted/30 rounded-lg">
                          <p className="text-sm font-medium text-foreground">{entry.subject}</p>
                        </div>
                      )}

                      {entry.notes && (
                        <div className="mt-3 p-3 bg-accent/5 rounded-lg">
                          <p className="text-sm text-muted-foreground">{entry.notes}</p>
                        </div>
                      )}
                    </div>

                    <div className="flex gap-2 mr-4">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEdit(entry)}
                        className="gap-2 bg-transparent"
                      >
                        <Edit className="w-3 h-3" />
                        تعديل
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDelete(entry.id)}
                        className="text-destructive hover:text-destructive bg-transparent"
                      >
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="border-0 shadow-sm">
            <CardContent className="p-12 text-center">
              <Clock className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-foreground mb-2">لا توجد ساعات مسجلة</h3>
              <p className="text-muted-foreground mb-6">ابدأ بتسجيل ساعاتك اليومية لتتبع أرباحك</p>
              <Button onClick={() => setIsDialogOpen(true)} className="gap-2">
                <Plus className="w-4 h-4" />
                تسجيل ساعات جديدة
              </Button>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  )
}
