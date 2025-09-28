"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import {
  Calculator,
  ArrowRight,
  CalendarIcon,
  Building2,
  TrendingUp,
  Download,
  Eye,
  Clock,
  Banknote,
} from "lucide-react"
import { format, startOfMonth, endOfMonth, eachMonthOfInterval, subMonths } from "date-fns"
import { ar } from "date-fns/locale"
import Link from "next/link"

interface TimeEntry {
  id: string
  instituteId: string
  instituteName: string
  date: string
  hours: number
  hourlyRate: number
  subject: string
}

interface PaymentSummary {
  instituteId: string
  instituteName: string
  totalHours: number
  hourlyRate: number
  totalAmount: number
  sessions: number
}

interface MonthlyReport {
  month: string
  year: number
  totalHours: number
  totalAmount: number
  instituteSummaries: PaymentSummary[]
}

export default function PaymentsPage() {
  // Mock time entries data
  const [timeEntries] = useState<TimeEntry[]>([
    {
      id: "1",
      instituteId: "1",
      instituteName: "معهد النور للتعليم",
      date: "2025-01-15",
      hours: 4,
      hourlyRate: 65,
      subject: "الرياضيات",
    },
    {
      id: "2",
      instituteId: "2",
      instituteName: "أكاديمية المستقبل",
      date: "2025-01-14",
      hours: 3,
      hourlyRate: 55,
      subject: "الفيزياء",
    },
    {
      id: "3",
      instituteId: "3",
      instituteName: "مركز التميز التعليمي",
      date: "2025-01-13",
      hours: 5,
      hourlyRate: 60,
      subject: "الكيمياء",
    },
    {
      id: "4",
      instituteId: "1",
      instituteName: "معهد النور للتعليم",
      date: "2025-01-12",
      hours: 3,
      hourlyRate: 65,
      subject: "الرياضيات",
    },
    {
      id: "5",
      instituteId: "2",
      instituteName: "أكاديمية المستقبل",
      date: "2025-01-11",
      hours: 4,
      hourlyRate: 55,
      subject: "الفيزياء",
    },
    // Previous month entries
    {
      id: "6",
      instituteId: "1",
      instituteName: "معهد النور للتعليم",
      date: "2024-12-20",
      hours: 6,
      hourlyRate: 65,
      subject: "الرياضيات",
    },
    {
      id: "7",
      instituteId: "2",
      instituteName: "أكاديمية المستقبل",
      date: "2024-12-18",
      hours: 4,
      hourlyRate: 55,
      subject: "الفيزياء",
    },
  ])

  const [selectedMonth, setSelectedMonth] = useState<Date>(new Date())
  const [selectedView, setSelectedView] = useState<"current" | "custom">("current")

  // Generate available months from time entries
  const availableMonths = eachMonthOfInterval({
    start: subMonths(new Date(), 12),
    end: new Date(),
  })

  const calculateMonthlyReport = (month: Date): MonthlyReport => {
    const monthStart = startOfMonth(month)
    const monthEnd = endOfMonth(month)

    const monthEntries = timeEntries.filter((entry) => {
      const entryDate = new Date(entry.date)
      return entryDate >= monthStart && entryDate <= monthEnd
    })

    const instituteSummaries: PaymentSummary[] = []
    const instituteMap = new Map<string, PaymentSummary>()

    monthEntries.forEach((entry) => {
      if (!instituteMap.has(entry.instituteId)) {
        instituteMap.set(entry.instituteId, {
          instituteId: entry.instituteId,
          instituteName: entry.instituteName,
          totalHours: 0,
          hourlyRate: entry.hourlyRate,
          totalAmount: 0,
          sessions: 0,
        })
      }

      const summary = instituteMap.get(entry.instituteId)!
      summary.totalHours += entry.hours
      summary.totalAmount += entry.hours * entry.hourlyRate
      summary.sessions += 1
    })

    instituteSummaries.push(...instituteMap.values())

    const totalHours = instituteSummaries.reduce((sum, inst) => sum + inst.totalHours, 0)
    const totalAmount = instituteSummaries.reduce((sum, inst) => sum + inst.totalAmount, 0)

    return {
      month: format(month, "MMMM", { locale: ar }),
      year: month.getFullYear(),
      totalHours,
      totalAmount,
      instituteSummaries: instituteSummaries.sort((a, b) => b.totalAmount - a.totalAmount),
    }
  }

  const currentReport = calculateMonthlyReport(selectedMonth)

  const handleExportReport = () => {
    const reportData = {
      month: currentReport.month,
      year: currentReport.year,
      totalHours: currentReport.totalHours,
      totalAmount: currentReport.totalAmount,
      institutes: currentReport.instituteSummaries,
      generatedAt: new Date().toISOString(),
    }

    const dataStr = JSON.stringify(reportData, null, 2)
    const dataBlob = new Blob([dataStr], { type: "application/json" })
    const url = URL.createObjectURL(dataBlob)
    const link = document.createElement("a")
    link.href = url
    link.download = `payment-report-${currentReport.year}-${format(selectedMonth, "MM")}.json`
    link.click()
    URL.revokeObjectURL(url)
  }

  const handlePrintReport = () => {
    window.print()
  }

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
                <Calculator className="w-5 h-5 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-foreground">حاسبة المدفوعات الشهرية</h1>
                <p className="text-sm text-muted-foreground">حساب الأرباح والمدفوعات المستحقة</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {/* Month Selection */}
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-bold text-foreground">تقرير المدفوعات</h2>
            <p className="text-muted-foreground">
              {currentReport.month} {currentReport.year}
            </p>
          </div>

          <div className="flex gap-3">
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" className="gap-2 bg-transparent">
                  <CalendarIcon className="w-4 h-4" />
                  اختيار الشهر
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={selectedMonth}
                  onSelect={(date) => {
                    if (date) {
                      setSelectedMonth(date)
                    }
                  }}
                  initialFocus
                />
              </PopoverContent>
            </Popover>

            <Button onClick={handleExportReport} variant="outline" className="gap-2 bg-transparent">
              <Download className="w-4 h-4" />
              تصدير
            </Button>

            <Button onClick={handlePrintReport} variant="outline" className="gap-2 bg-transparent">
              <Eye className="w-4 h-4" />
              طباعة
            </Button>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="border-0 shadow-sm bg-gradient-to-br from-primary/5 to-primary/10">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">إجمالي الساعات</p>
                  <p className="text-2xl font-bold text-foreground">{currentReport.totalHours}</p>
                </div>
                <Clock className="w-8 h-8 text-primary" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm bg-gradient-to-br from-accent/5 to-accent/10">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">إجمالي الأرباح</p>
                  <p className="text-2xl font-bold text-foreground">{currentReport.totalAmount.toLocaleString()}</p>
                </div>
                <Banknote className="w-8 h-8 text-accent" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm bg-gradient-to-br from-chart-2/5 to-chart-2/10">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">عدد المعاهد</p>
                  <p className="text-2xl font-bold text-foreground">{currentReport.instituteSummaries.length}</p>
                </div>
                <Building2 className="w-8 h-8 text-chart-2" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm bg-gradient-to-br from-chart-3/5 to-chart-3/10">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">متوسط الساعة</p>
                  <p className="text-2xl font-bold text-foreground">
                    {currentReport.totalHours > 0
                      ? Math.round(currentReport.totalAmount / currentReport.totalHours)
                      : 0}
                  </p>
                </div>
                <TrendingUp className="w-8 h-8 text-chart-3" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Institute Breakdown */}
        {currentReport.instituteSummaries.length > 0 ? (
          <div className="space-y-6">
            <h3 className="text-xl font-bold text-foreground">تفصيل المدفوعات حسب المعهد</h3>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {currentReport.instituteSummaries.map((summary) => (
                <Card key={summary.instituteId} className="border-0 shadow-sm hover:shadow-md transition-shadow">
                  <CardHeader className="pb-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="text-lg text-foreground">{summary.instituteName}</CardTitle>
                        <CardDescription className="mt-1">{summary.sessions} جلسة تدريس</CardDescription>
                      </div>
                      <Badge variant="secondary" className="bg-primary/10 text-primary">
                        {summary.hourlyRate} ريال/ساعة
                      </Badge>
                    </div>
                  </CardHeader>

                  <CardContent className="space-y-4">
                    {/* Hours and Amount */}
                    <div className="grid grid-cols-2 gap-4">
                      <div className="p-4 bg-muted/30 rounded-lg text-center">
                        <p className="text-2xl font-bold text-foreground">{summary.totalHours}</p>
                        <p className="text-sm text-muted-foreground">ساعة</p>
                      </div>
                      <div className="p-4 bg-primary/5 rounded-lg text-center">
                        <p className="text-2xl font-bold text-primary">{summary.totalAmount.toLocaleString()}</p>
                        <p className="text-sm text-muted-foreground">ريال</p>
                      </div>
                    </div>

                    {/* Percentage of total */}
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">نسبة من إجمالي الأرباح</span>
                        <span className="font-medium text-foreground">
                          {currentReport.totalAmount > 0
                            ? Math.round((summary.totalAmount / currentReport.totalAmount) * 100)
                            : 0}
                          %
                        </span>
                      </div>
                      <div className="w-full bg-muted rounded-full h-2">
                        <div
                          className="bg-primary h-2 rounded-full transition-all duration-300"
                          style={{
                            width: `${
                              currentReport.totalAmount > 0
                                ? (summary.totalAmount / currentReport.totalAmount) * 100
                                : 0
                            }%`,
                          }}
                        />
                      </div>
                    </div>

                    {/* Additional Stats */}
                    <div className="grid grid-cols-2 gap-4 pt-2 text-sm">
                      <div className="text-center">
                        <p className="font-medium text-foreground">
                          {summary.totalHours > 0 ? (summary.totalHours / summary.sessions).toFixed(1) : 0}
                        </p>
                        <p className="text-muted-foreground">متوسط الساعات/جلسة</p>
                      </div>
                      <div className="text-center">
                        <p className="font-medium text-foreground">
                          {summary.sessions > 0 ? (summary.totalAmount / summary.sessions).toLocaleString() : 0}
                        </p>
                        <p className="text-muted-foreground">متوسط الربح/جلسة</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Payment Summary Table */}
            <Card className="border-0 shadow-sm">
              <CardHeader>
                <CardTitle className="text-lg">ملخص المدفوعات</CardTitle>
                <CardDescription>جدول تفصيلي بالمدفوعات المستحقة من كل معهد</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b">
                        <th className="text-right py-3 px-4 font-medium text-muted-foreground">المعهد</th>
                        <th className="text-center py-3 px-4 font-medium text-muted-foreground">عدد الجلسات</th>
                        <th className="text-center py-3 px-4 font-medium text-muted-foreground">إجمالي الساعات</th>
                        <th className="text-center py-3 px-4 font-medium text-muted-foreground">السعر/ساعة</th>
                        <th className="text-center py-3 px-4 font-medium text-muted-foreground">المبلغ المستحق</th>
                      </tr>
                    </thead>
                    <tbody>
                      {currentReport.instituteSummaries.map((summary) => (
                        <tr key={summary.instituteId} className="border-b hover:bg-muted/20">
                          <td className="py-4 px-4">
                            <div className="font-medium text-foreground">{summary.instituteName}</div>
                          </td>
                          <td className="text-center py-4 px-4 text-foreground">{summary.sessions}</td>
                          <td className="text-center py-4 px-4 text-foreground">{summary.totalHours}</td>
                          <td className="text-center py-4 px-4 text-foreground">{summary.hourlyRate} ريال</td>
                          <td className="text-center py-4 px-4">
                            <span className="font-bold text-primary">{summary.totalAmount.toLocaleString()} ريال</span>
                          </td>
                        </tr>
                      ))}
                      <tr className="border-b-2 border-primary/20 bg-primary/5">
                        <td className="py-4 px-4 font-bold text-foreground">الإجمالي</td>
                        <td className="text-center py-4 px-4 font-bold text-foreground">
                          {currentReport.instituteSummaries.reduce((sum, inst) => sum + inst.sessions, 0)}
                        </td>
                        <td className="text-center py-4 px-4 font-bold text-foreground">{currentReport.totalHours}</td>
                        <td className="text-center py-4 px-4 text-muted-foreground">-</td>
                        <td className="text-center py-4 px-4">
                          <span className="font-bold text-primary text-lg">
                            {currentReport.totalAmount.toLocaleString()} ريال
                          </span>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </div>
        ) : (
          <Card className="border-0 shadow-sm">
            <CardContent className="p-12 text-center">
              <Calculator className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-foreground mb-2">لا توجد بيانات للشهر المحدد</h3>
              <p className="text-muted-foreground mb-6">
                لم يتم العثور على ساعات مسجلة في {currentReport.month} {currentReport.year}
              </p>
              <div className="flex gap-3 justify-center">
                <Link href="/time-tracking">
                  <Button className="gap-2">
                    <Clock className="w-4 h-4" />
                    تسجيل ساعات جديدة
                  </Button>
                </Link>
                <Button variant="outline" onClick={() => setSelectedMonth(new Date())} className="gap-2 bg-transparent">
                  <CalendarIcon className="w-4 h-4" />
                  العودة للشهر الحالي
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  )
}
