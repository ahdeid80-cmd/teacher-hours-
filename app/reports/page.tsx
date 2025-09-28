"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Area,
  AreaChart,
} from "recharts"
import {
  BarChart3,
  ArrowRight,
  TrendingUp,
  TrendingDown,
  Clock,
  Building2,
  Target,
  Award,
  Activity,
} from "lucide-react"
import { format, subMonths, startOfMonth, endOfMonth, eachMonthOfInterval } from "date-fns"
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

interface MonthlyData {
  month: string
  hours: number
  earnings: number
  sessions: number
}

interface InstituteData {
  name: string
  hours: number
  earnings: number
  sessions: number
  color: string
}

export default function ReportsPage() {
  // Mock time entries data
  const [timeEntries] = useState<TimeEntry[]>([
    // Current month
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
    {
      id: "6",
      instituteId: "1",
      instituteName: "معهد النور للتعليم",
      date: "2025-01-10",
      hours: 6,
      hourlyRate: 65,
      subject: "الرياضيات",
    },
    {
      id: "7",
      instituteId: "3",
      instituteName: "مركز التميز التعليمي",
      date: "2025-01-09",
      hours: 4,
      hourlyRate: 60,
      subject: "الكيمياء",
    },
    {
      id: "8",
      instituteId: "2",
      instituteName: "أكاديمية المستقبل",
      date: "2025-01-08",
      hours: 5,
      hourlyRate: 55,
      subject: "الفيزياء",
    },

    // Previous months
    {
      id: "9",
      instituteId: "1",
      instituteName: "معهد النور للتعليم",
      date: "2024-12-20",
      hours: 6,
      hourlyRate: 65,
      subject: "الرياضيات",
    },
    {
      id: "10",
      instituteId: "2",
      instituteName: "أكاديمية المستقبل",
      date: "2024-12-18",
      hours: 4,
      hourlyRate: 55,
      subject: "الفيزياء",
    },
    {
      id: "11",
      instituteId: "3",
      instituteName: "مركز التميز التعليمي",
      date: "2024-12-15",
      hours: 7,
      hourlyRate: 60,
      subject: "الكيمياء",
    },
    {
      id: "12",
      instituteId: "1",
      instituteName: "معهد النور للتعليم",
      date: "2024-12-12",
      hours: 5,
      hourlyRate: 65,
      subject: "الرياضيات",
    },
    {
      id: "13",
      instituteId: "2",
      instituteName: "أكاديمية المستقبل",
      date: "2024-12-10",
      hours: 3,
      hourlyRate: 55,
      subject: "الفيزياء",
    },

    {
      id: "14",
      instituteId: "1",
      instituteName: "معهد النور للتعليم",
      date: "2024-11-25",
      hours: 8,
      hourlyRate: 65,
      subject: "الرياضيات",
    },
    {
      id: "15",
      instituteId: "2",
      instituteName: "أكاديمية المستقبل",
      date: "2024-11-22",
      hours: 6,
      hourlyRate: 55,
      subject: "الفيزياء",
    },
    {
      id: "16",
      instituteId: "3",
      instituteName: "مركز التميز التعليمي",
      date: "2024-11-20",
      hours: 4,
      hourlyRate: 60,
      subject: "الكيمياء",
    },
    {
      id: "17",
      instituteId: "1",
      instituteName: "معهد النور للتعليم",
      date: "2024-11-18",
      hours: 5,
      hourlyRate: 65,
      subject: "الرياضيات",
    },

    {
      id: "18",
      instituteId: "1",
      instituteName: "معهد النور للتعليم",
      date: "2024-10-28",
      hours: 7,
      hourlyRate: 65,
      subject: "الرياضيات",
    },
    {
      id: "19",
      instituteId: "2",
      instituteName: "أكاديمية المستقبل",
      date: "2024-10-25",
      hours: 5,
      hourlyRate: 55,
      subject: "الفيزياء",
    },
    {
      id: "20",
      instituteId: "3",
      instituteName: "مركز التميز التعليمي",
      date: "2024-10-22",
      hours: 6,
      hourlyRate: 60,
      subject: "الكيمياء",
    },
  ])

  const [selectedPeriod, setSelectedPeriod] = useState<"3months" | "6months" | "12months">("6months")

  // Generate monthly data for charts
  const generateMonthlyData = (): MonthlyData[] => {
    const months = selectedPeriod === "3months" ? 3 : selectedPeriod === "6months" ? 6 : 12
    const monthsInterval = eachMonthOfInterval({
      start: subMonths(new Date(), months - 1),
      end: new Date(),
    })

    return monthsInterval.map((month) => {
      const monthStart = startOfMonth(month)
      const monthEnd = endOfMonth(month)

      const monthEntries = timeEntries.filter((entry) => {
        const entryDate = new Date(entry.date)
        return entryDate >= monthStart && entryDate <= monthEnd
      })

      const hours = monthEntries.reduce((sum, entry) => sum + entry.hours, 0)
      const earnings = monthEntries.reduce((sum, entry) => sum + entry.hours * entry.hourlyRate, 0)
      const sessions = monthEntries.length

      return {
        month: format(month, "MMM", { locale: ar }),
        hours,
        earnings,
        sessions,
      }
    })
  }

  // Generate institute data for pie chart
  const generateInstituteData = (): InstituteData[] => {
    const instituteMap = new Map<string, InstituteData>()
    const colors = ["hsl(var(--primary))", "hsl(var(--accent))", "hsl(var(--chart-2))", "hsl(var(--chart-3))"]

    timeEntries.forEach((entry, index) => {
      if (!instituteMap.has(entry.instituteId)) {
        instituteMap.set(entry.instituteId, {
          name: entry.instituteName,
          hours: 0,
          earnings: 0,
          sessions: 0,
          color: colors[index % colors.length],
        })
      }

      const data = instituteMap.get(entry.instituteId)!
      data.hours += entry.hours
      data.earnings += entry.hours * entry.hourlyRate
      data.sessions += 1
    })

    return Array.from(instituteMap.values()).sort((a, b) => b.earnings - a.earnings)
  }

  const monthlyData = generateMonthlyData()
  const instituteData = generateInstituteData()

  // Calculate statistics
  const totalHours = timeEntries.reduce((sum, entry) => sum + entry.hours, 0)
  const totalEarnings = timeEntries.reduce((sum, entry) => sum + entry.hours * entry.hourlyRate, 0)
  const totalSessions = timeEntries.length
  const averageHourlyRate = totalHours > 0 ? totalEarnings / totalHours : 0

  // Calculate trends
  const currentMonth = monthlyData[monthlyData.length - 1]
  const previousMonth = monthlyData[monthlyData.length - 2]
  const hoursGrowth = previousMonth ? ((currentMonth.hours - previousMonth.hours) / previousMonth.hours) * 100 : 0
  const earningsGrowth = previousMonth
    ? ((currentMonth.earnings - previousMonth.earnings) / previousMonth.earnings) * 100
    : 0

  // Best performing institute
  const bestInstitute = instituteData[0]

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
                <BarChart3 className="w-5 h-5 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-foreground">التقارير والإحصائيات</h1>
                <p className="text-sm text-muted-foreground">تحليل شامل لأداء التدريس</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {/* Period Selection */}
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-bold text-foreground">لوحة التحليلات</h2>
            <p className="text-muted-foreground">نظرة شاملة على أداء التدريس والأرباح</p>
          </div>

          <Select value={selectedPeriod} onValueChange={(value: any) => setSelectedPeriod(value)}>
            <SelectTrigger className="w-48">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="3months">آخر 3 أشهر</SelectItem>
              <SelectItem value="6months">آخر 6 أشهر</SelectItem>
              <SelectItem value="12months">آخر 12 شهر</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="border-0 shadow-sm bg-gradient-to-br from-primary/5 to-primary/10">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">إجمالي الساعات</p>
                  <p className="text-2xl font-bold text-foreground">{totalHours}</p>
                  <div className="flex items-center gap-1 mt-1">
                    {hoursGrowth >= 0 ? (
                      <TrendingUp className="w-3 h-3 text-green-500" />
                    ) : (
                      <TrendingDown className="w-3 h-3 text-red-500" />
                    )}
                    <span className={`text-xs ${hoursGrowth >= 0 ? "text-green-500" : "text-red-500"}`}>
                      {Math.abs(hoursGrowth).toFixed(1)}%
                    </span>
                  </div>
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
                  <p className="text-2xl font-bold text-foreground">{totalEarnings.toLocaleString()}</p>
                  <div className="flex items-center gap-1 mt-1">
                    {earningsGrowth >= 0 ? (
                      <TrendingUp className="w-3 h-3 text-green-500" />
                    ) : (
                      <TrendingDown className="w-3 h-3 text-red-500" />
                    )}
                    <span className={`text-xs ${earningsGrowth >= 0 ? "text-green-500" : "text-red-500"}`}>
                      {Math.abs(earningsGrowth).toFixed(1)}%
                    </span>
                  </div>
                </div>
                <Target className="w-8 h-8 text-accent" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm bg-gradient-to-br from-chart-2/5 to-chart-2/10">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">عدد الجلسات</p>
                  <p className="text-2xl font-bold text-foreground">{totalSessions}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {totalSessions > 0 ? (totalHours / totalSessions).toFixed(1) : 0} ساعة/جلسة
                  </p>
                </div>
                <Activity className="w-8 h-8 text-chart-2" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm bg-gradient-to-br from-chart-3/5 to-chart-3/10">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">متوسط السعر</p>
                  <p className="text-2xl font-bold text-foreground">{Math.round(averageHourlyRate)}</p>
                  <p className="text-xs text-muted-foreground mt-1">ريال/ساعة</p>
                </div>
                <Award className="w-8 h-8 text-chart-3" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Monthly Earnings Chart */}
          <Card className="border-0 shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg">تطور الأرباح الشهرية</CardTitle>
              <CardDescription>مقارنة الأرباح والساعات عبر الأشهر</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                  <XAxis dataKey="month" className="text-xs" />
                  <YAxis className="text-xs" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "8px",
                    }}
                    formatter={(value: any, name: string) => [
                      name === "earnings" ? `${value.toLocaleString()} ريال` : `${value} ساعة`,
                      name === "earnings" ? "الأرباح" : "الساعات",
                    ]}
                  />
                  <Area
                    type="monotone"
                    dataKey="earnings"
                    stroke="hsl(var(--primary))"
                    fill="hsl(var(--primary))"
                    fillOpacity={0.1}
                  />
                  <Area
                    type="monotone"
                    dataKey="hours"
                    stroke="hsl(var(--accent))"
                    fill="hsl(var(--accent))"
                    fillOpacity={0.1}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Institute Distribution */}
          <Card className="border-0 shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg">توزيع الأرباح حسب المعهد</CardTitle>
              <CardDescription>نسبة مساهمة كل معهد في الأرباح الإجمالية</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={instituteData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={120}
                    paddingAngle={5}
                    dataKey="earnings"
                  >
                    {instituteData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "8px",
                    }}
                    formatter={(value: any) => [`${value.toLocaleString()} ريال`, "الأرباح"]}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="mt-4 space-y-2">
                {instituteData.map((institute, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: institute.color }} />
                      <span className="text-sm text-foreground">{institute.name}</span>
                    </div>
                    <span className="text-sm font-medium text-foreground">
                      {institute.earnings.toLocaleString()} ريال
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sessions Chart */}
        <Card className="border-0 shadow-sm mb-8">
          <CardHeader>
            <CardTitle className="text-lg">عدد الجلسات الشهرية</CardTitle>
            <CardDescription>تتبع نشاط التدريس عبر الأشهر</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                <XAxis dataKey="month" className="text-xs" />
                <YAxis className="text-xs" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "8px",
                  }}
                  formatter={(value: any) => [`${value} جلسة`, "عدد الجلسات"]}
                />
                <Bar dataKey="sessions" fill="hsl(var(--chart-2))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Performance Insights */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="border-0 shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg">أفضل أداء</CardTitle>
              <CardDescription>المعهد الأكثر ربحية</CardDescription>
            </CardHeader>
            <CardContent>
              {bestInstitute && (
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center">
                      <Building2 className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-foreground">{bestInstitute.name}</h3>
                      <p className="text-sm text-muted-foreground">المعهد الأكثر ربحية</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-4 text-center">
                    <div className="p-3 bg-muted/30 rounded-lg">
                      <p className="text-lg font-bold text-foreground">{bestInstitute.hours}</p>
                      <p className="text-xs text-muted-foreground">ساعة</p>
                    </div>
                    <div className="p-3 bg-primary/5 rounded-lg">
                      <p className="text-lg font-bold text-primary">{bestInstitute.earnings.toLocaleString()}</p>
                      <p className="text-xs text-muted-foreground">ريال</p>
                    </div>
                    <div className="p-3 bg-accent/5 rounded-lg">
                      <p className="text-lg font-bold text-accent">{bestInstitute.sessions}</p>
                      <p className="text-xs text-muted-foreground">جلسة</p>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg">إحصائيات سريعة</CardTitle>
              <CardDescription>معلومات مفيدة عن أدائك</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                  <span className="text-sm text-muted-foreground">أطول جلسة</span>
                  <span className="font-medium text-foreground">
                    {Math.max(...timeEntries.map((e) => e.hours))} ساعات
                  </span>
                </div>

                <div className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                  <span className="text-sm text-muted-foreground">أقصر جلسة</span>
                  <span className="font-medium text-foreground">
                    {Math.min(...timeEntries.map((e) => e.hours))} ساعات
                  </span>
                </div>

                <div className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                  <span className="text-sm text-muted-foreground">أعلى سعر/ساعة</span>
                  <span className="font-medium text-foreground">
                    {Math.max(...timeEntries.map((e) => e.hourlyRate))} ريال
                  </span>
                </div>

                <div className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                  <span className="text-sm text-muted-foreground">متوسط الجلسة</span>
                  <span className="font-medium text-foreground">{(totalHours / totalSessions).toFixed(1)} ساعة</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
