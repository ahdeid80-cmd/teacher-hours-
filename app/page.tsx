"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Clock, Building2, Calculator, Plus, BarChart3, Globe, Settings } from "lucide-react"

interface Institute {
  id: string
  name: string
  type: "government" | "private"
  hourlyRate: number
  currency: "LBP" | "USD"
}

interface TimeEntry {
  id: string
  date: string
  instituteId: string
  hours: number
  createdAt: string
}

export default function HomePage() {
  const [language, setLanguage] = useState<"ar" | "en">("ar")
  const [institutes, setInstitutes] = useState<Institute[]>([])
  const [timeEntries, setTimeEntries] = useState<TimeEntry[]>([])
  const [showLanguageSelector, setShowLanguageSelector] = useState(true)
  const [currentStep, setCurrentStep] = useState<
    "language" | "institutes" | "dashboard" | "timeTracking" | "privateReports" | "governmentReports"
  >("language")

  const exportData = () => {
    const data = {
      language,
      institutes,
      timeEntries,
      exportDate: new Date().toISOString(),
      version: "1.0",
    }

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `teacher-hours-backup-${new Date().toISOString().split("T")[0]}.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const importData = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target?.result as string)
        if (data.institutes && data.timeEntries) {
          setInstitutes(data.institutes)
          setTimeEntries(data.timeEntries)
          if (data.language) setLanguage(data.language)

          // Save to localStorage
          localStorage.setItem("teacherApp_language", data.language || "ar")
          localStorage.setItem("teacherApp_institutes", JSON.stringify(data.institutes))
          localStorage.setItem("teacherApp_timeEntries", JSON.stringify(data.timeEntries))

          alert(language === "ar" ? "تم استيراد البيانات بنجاح!" : "Data imported successfully!")
        }
      } catch (error) {
        alert(language === "ar" ? "خطأ في استيراد البيانات" : "Error importing data")
      }
    }
    reader.readAsText(file)
  }

  const clearAllData = () => {
    if (
      confirm(language === "ar" ? "هل أنت متأكد من حذف جميع البيانات؟" : "Are you sure you want to delete all data?")
    ) {
      localStorage.clear()
      setInstitutes([])
      setTimeEntries([])
      setCurrentStep("language")
      alert(language === "ar" ? "تم حذف جميع البيانات" : "All data cleared")
    }
  }

  // Load saved data
  useEffect(() => {
    const savedLanguage = localStorage.getItem("teacherApp_language") as "ar" | "en"
    const savedInstitutes = localStorage.getItem("teacherApp_institutes")
    const savedTimeEntries = localStorage.getItem("teacherApp_timeEntries")

    if (savedLanguage) {
      setLanguage(savedLanguage)
      setShowLanguageSelector(false)
      if (savedInstitutes && JSON.parse(savedInstitutes).length > 0) {
        setInstitutes(JSON.parse(savedInstitutes))
        setCurrentStep("dashboard")
      } else {
        setCurrentStep("institutes")
      }
    }

    if (savedTimeEntries) {
      setTimeEntries(JSON.parse(savedTimeEntries))
    }
  }, [])

  const handleLanguageSelect = (lang: "ar" | "en") => {
    setLanguage(lang)
    localStorage.setItem("teacherApp_language", lang)
    setShowLanguageSelector(false)
    setCurrentStep("institutes")
  }

  const addInstitute = (institute: Omit<Institute, "id">) => {
    const newInstitute = { ...institute, id: Date.now().toString() }
    const updatedInstitutes = [...institutes, newInstitute]
    setInstitutes(updatedInstitutes)
    localStorage.setItem("teacherApp_institutes", JSON.stringify(updatedInstitutes))
  }

  const removeInstitute = (id: string) => {
    const updatedInstitutes = institutes.filter((inst) => inst.id !== id)
    setInstitutes(updatedInstitutes)
    localStorage.setItem("teacherApp_institutes", JSON.stringify(updatedInstitutes))
  }

  const proceedToDashboard = () => {
    if (institutes.length > 0) {
      setCurrentStep("dashboard")
    }
  }

  const addTimeEntry = (entry: Omit<TimeEntry, "id" | "createdAt">) => {
    const newEntry = {
      ...entry,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
    }
    const updatedEntries = [...timeEntries, newEntry]
    setTimeEntries(updatedEntries)
    localStorage.setItem("teacherApp_timeEntries", JSON.stringify(updatedEntries))
  }

  const removeTimeEntry = (id: string) => {
    const updatedEntries = timeEntries.filter((entry) => entry.id !== id)
    setTimeEntries(updatedEntries)
    localStorage.setItem("teacherApp_timeEntries", JSON.stringify(updatedEntries))
  }

  const texts = {
    ar: {
      appName: "ساعاتي",
      appDescription: "تطبيق إدارة ساعات التدريس",
      selectLanguage: "اختر اللغة",
      arabic: "العربية",
      english: "English",
      setupInstitutes: "إعداد المعاهد",
      instituteName: "اسم المعهد",
      instituteType: "نوع المعهد",
      government: "رسمي",
      private: "خاص",
      hourlyRate: "أجر الساعة",
      currency: "العملة",
      addInstitute: "إضافة معهد",
      removeInstitute: "حذف",
      proceedToDashboard: "الانتقال للوحة التحكم",
      myInstitutes: "معاهدي",
      dashboard: "لوحة التحكم",
      timeTracking: "تسجيل الساعات",
      privateReports: "تقارير المعاهد الخاصة",
      governmentReports: "تقارير المعاهد الرسمية",
      settings: "الإعدادات",
      addTimeEntry: "إضافة ساعات جديدة",
      selectDate: "اختر التاريخ",
      selectInstitute: "اختر المعهد",
      hoursWorked: "عدد الساعات",
      addEntry: "إضافة السجل",
      todayEntries: "سجلات اليوم",
      totalHours: "إجمالي الساعات",
      totalEarnings: "إجمالي الأرباح",
      backToDashboard: "العودة للوحة التحكم",
      noEntries: "لا توجد سجلات لهذا اليوم",
      remove: "حذف",
      hour: "ساعة",
      hours: "ساعات",
      monthlyReports: "التقارير الشهرية",
      selectMonth: "اختر الشهر",
      privateInstitutes: "المعاهد الخاصة",
      monthlyTotal: "المجموع الشهري",
      convertToUSD: "تحويل إلى دولار",
      exchangeRate: "سعر الصرف",
      usdTotal: "المجموع بالدولار",
      noPrivateInstitutes: "لا توجد معاهد خاصة",
      noDataForMonth: "لا توجد بيانات لهذا الشهر",
      institute: "المعهد",
      totalHoursMonth: "إجمالي الساعات",
      totalEarningsMonth: "إجمالي الأرباح",
      averageHourly: "متوسط الساعة",
      governmentInstitutes: "المعاهد الرسمية",
      yearlyReports: "التقارير السنوية",
      selectYear: "اختر السنة",
      yearlyTotal: "المجموع السنوي",
      noGovernmentInstitutes: "لا توجد معاهد رسمية",
      noDataForYear: "لا توجد بيانات لهذه السنة",
      academicYear: "العام الدراسي",
      monthlyBreakdown: "التفصيل الشهري",
      totalHoursYear: "إجمالي الساعات السنوية",
      totalEarningsYear: "إجمالي الأرباح السنوية",
      averageMonthly: "متوسط شهري",
      workingMonths: "أشهر العمل",
      exportData: "تصدير البيانات",
      importData: "استيراد البيانات",
      clearData: "حذف جميع البيانات",
      dataManagement: "إدارة البيانات",
      backupRestore: "النسخ الاحتياطي والاستعادة",
      selectFile: "اختر ملف",
    },
    en: {
      appName: "My Hours",
      appDescription: "Teaching Hours Management App",
      selectLanguage: "Select Language",
      arabic: "العربية",
      english: "English",
      setupInstitutes: "Setup Institutes",
      instituteName: "Institute Name",
      instituteType: "Institute Type",
      government: "Government",
      private: "Private",
      hourlyRate: "Hourly Rate",
      currency: "Currency",
      addInstitute: "Add Institute",
      removeInstitute: "Remove",
      proceedToDashboard: "Go to Dashboard",
      myInstitutes: "My Institutes",
      dashboard: "Dashboard",
      timeTracking: "Time Tracking",
      privateReports: "Private Reports",
      governmentReports: "Government Reports",
      settings: "Settings",
      addTimeEntry: "Add New Time Entry",
      selectDate: "Select Date",
      selectInstitute: "Select Institute",
      hoursWorked: "Hours Worked",
      addEntry: "Add Entry",
      todayEntries: "Today's Entries",
      totalHours: "Total Hours",
      totalEarnings: "Total Earnings",
      backToDashboard: "Back to Dashboard",
      noEntries: "No entries for this day",
      remove: "Remove",
      hour: "hour",
      hours: "hours",
      monthlyReports: "Monthly Reports",
      selectMonth: "Select Month",
      privateInstitutes: "Private Institutes",
      monthlyTotal: "Monthly Total",
      convertToUSD: "Convert to USD",
      exchangeRate: "Exchange Rate",
      usdTotal: "USD Total",
      noPrivateInstitutes: "No private institutes",
      noDataForMonth: "No data for this month",
      institute: "Institute",
      totalHoursMonth: "Total Hours",
      totalEarningsMonth: "Total Earnings",
      averageHourly: "Average Hourly",
      governmentInstitutes: "Government Institutes",
      yearlyReports: "Yearly Reports",
      selectYear: "Select Year",
      yearlyTotal: "Yearly Total",
      noGovernmentInstitutes: "No government institutes",
      noDataForYear: "No data for this year",
      academicYear: "Academic Year",
      monthlyBreakdown: "Monthly Breakdown",
      totalHoursYear: "Total Yearly Hours",
      totalEarningsYear: "Total Yearly Earnings",
      averageMonthly: "Monthly Average",
      workingMonths: "Working Months",
      exportData: "Export Data",
      importData: "Import Data",
      clearData: "Clear All Data",
      dataManagement: "Data Management",
      backupRestore: "Backup & Restore",
      selectFile: "Select File",
    },
  }

  const t = texts[language]

  // Language Selection Screen
  if (currentStep === "language") {
    return (
      <div
        className={`min-h-screen bg-gradient-to-br from-background via-secondary/20 to-accent/10 flex items-center justify-center p-4 ${language === "ar" ? "font-sans" : "font-mono"}`}
        dir={language === "ar" ? "rtl" : "ltr"}
      >
        <Card className="w-full max-w-md border-0 shadow-2xl bg-card/80 backdrop-blur-sm">
          <CardHeader className="text-center pb-8">
            <div className="w-20 h-20 bg-gradient-to-br from-primary to-accent rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Clock className="w-10 h-10 text-primary-foreground" />
            </div>
            <CardTitle className="text-3xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              {t.appName}
            </CardTitle>
            <CardDescription className="text-lg text-muted-foreground">{t.appDescription}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <h3 className="text-xl font-semibold text-center text-foreground mb-6">{t.selectLanguage}</h3>
            <Button
              onClick={() => handleLanguageSelect("ar")}
              className="w-full h-14 text-lg bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70"
              size="lg"
            >
              <Globe className="w-5 h-5 mr-2" />
              {t.arabic}
            </Button>
            <Button
              onClick={() => handleLanguageSelect("en")}
              variant="outline"
              className="w-full h-14 text-lg border-2 hover:bg-secondary/50"
              size="lg"
            >
              <Globe className="w-5 h-5 mr-2" />
              {t.english}
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  // Institute Setup Screen
  if (currentStep === "institutes") {
    return (
      <InstituteSetup
        language={language}
        institutes={institutes}
        addInstitute={addInstitute}
        removeInstitute={removeInstitute}
        proceedToDashboard={proceedToDashboard}
        texts={t}
      />
    )
  }

  // Time Tracking Screen
  if (currentStep === "timeTracking") {
    return (
      <TimeTracking
        language={language}
        institutes={institutes}
        timeEntries={timeEntries}
        addTimeEntry={addTimeEntry}
        removeTimeEntry={removeTimeEntry}
        texts={t}
        setCurrentStep={setCurrentStep}
      />
    )
  }

  // Private Reports Screen
  if (currentStep === "privateReports") {
    return (
      <PrivateReports
        language={language}
        institutes={institutes}
        timeEntries={timeEntries}
        texts={t}
        setCurrentStep={setCurrentStep}
      />
    )
  }

  // Government Reports Screen
  if (currentStep === "governmentReports") {
    return (
      <GovernmentReports
        language={language}
        institutes={institutes}
        timeEntries={timeEntries}
        texts={t}
        setCurrentStep={setCurrentStep}
      />
    )
  }

  // Main Dashboard
  return (
    <Dashboard
      language={language}
      institutes={institutes}
      texts={t}
      setCurrentStep={setCurrentStep}
      exportData={exportData}
      importData={importData}
      clearAllData={clearAllData}
    />
  )
}

// Institute Setup Component
function InstituteSetup({
  language,
  institutes,
  addInstitute,
  removeInstitute,
  proceedToDashboard,
  texts,
}: {
  language: "ar" | "en"
  institutes: Institute[]
  addInstitute: (institute: Omit<Institute, "id">) => void
  removeInstitute: (id: string) => void
  proceedToDashboard: () => void
  texts: any
}) {
  const [formData, setFormData] = useState({
    name: "",
    type: "private" as "government" | "private",
    hourlyRate: "",
    currency: "LBP" as "LBP" | "USD",
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (formData.name && formData.hourlyRate) {
      addInstitute({
        name: formData.name,
        type: formData.type,
        hourlyRate: Number.parseFloat(formData.hourlyRate),
        currency: formData.currency,
      })
      setFormData({ name: "", type: "private", hourlyRate: "", currency: "LBP" })
    }
  }

  return (
    <div
      className={`min-h-screen bg-gradient-to-br from-background via-secondary/20 to-accent/10 p-4 ${language === "ar" ? "font-sans" : "font-mono"}`}
      dir={language === "ar" ? "rtl" : "ltr"}
    >
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-gradient-to-br from-primary to-accent rounded-xl flex items-center justify-center mx-auto mb-4">
            <Building2 className="w-8 h-8 text-primary-foreground" />
          </div>
          <h1 className="text-3xl font-bold text-foreground mb-2">{texts.setupInstitutes}</h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Add Institute Form */}
          <Card className="border-0 shadow-xl bg-card/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="text-xl">{texts.addInstitute}</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">{texts.instituteName}</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full p-3 border border-border rounded-lg bg-background text-foreground focus:ring-2 focus:ring-primary focus:border-transparent"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">{texts.instituteType}</label>
                  <div className="grid grid-cols-2 gap-2">
                    <Button
                      type="button"
                      variant={formData.type === "government" ? "default" : "outline"}
                      onClick={() => setFormData({ ...formData, type: "government" })}
                      className="h-12"
                    >
                      {texts.government}
                    </Button>
                    <Button
                      type="button"
                      variant={formData.type === "private" ? "default" : "outline"}
                      onClick={() => setFormData({ ...formData, type: "private" })}
                      className="h-12"
                    >
                      {texts.private}
                    </Button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">{texts.hourlyRate}</label>
                    <input
                      type="number"
                      value={formData.hourlyRate}
                      onChange={(e) => setFormData({ ...formData, hourlyRate: e.target.value })}
                      className="w-full p-3 border border-border rounded-lg bg-background text-foreground focus:ring-2 focus:ring-primary focus:border-transparent"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">{texts.currency}</label>
                    <select
                      value={formData.currency}
                      onChange={(e) => setFormData({ ...formData, currency: e.target.value as "LBP" | "USD" })}
                      className="w-full p-3 border border-border rounded-lg bg-background text-foreground focus:ring-2 focus:ring-primary focus:border-transparent"
                    >
                      <option value="LBP">LBP</option>
                      <option value="USD">USD</option>
                    </select>
                  </div>
                </div>

                <Button type="submit" className="w-full h-12 bg-gradient-to-r from-primary to-accent">
                  <Plus className="w-4 h-4 mr-2" />
                  {texts.addInstitute}
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Institutes List */}
          <Card className="border-0 shadow-xl bg-card/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="text-xl">{texts.myInstitutes}</CardTitle>
              <CardDescription>
                {institutes.length} {language === "ar" ? "معهد" : "institutes"}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 mb-6">
                {institutes.map((institute) => (
                  <div key={institute.id} className="p-4 border border-border rounded-lg bg-muted/30">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <h3 className="font-medium text-foreground">{institute.name}</h3>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant={institute.type === "government" ? "default" : "secondary"}>
                            {institute.type === "government" ? texts.government : texts.private}
                          </Badge>
                          <span className="text-sm text-muted-foreground">
                            {institute.hourlyRate} {institute.currency}
                          </span>
                        </div>
                      </div>
                      <Button variant="destructive" size="sm" onClick={() => removeInstitute(institute.id)}>
                        {texts.removeInstitute}
                      </Button>
                    </div>
                  </div>
                ))}
              </div>

              {institutes.length > 0 && (
                <Button onClick={proceedToDashboard} className="w-full h-12 bg-gradient-to-r from-accent to-primary">
                  <BarChart3 className="w-4 h-4 mr-2" />
                  {texts.proceedToDashboard}
                </Button>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

// Dashboard Component
function Dashboard({
  language,
  institutes,
  texts,
  setCurrentStep,
  exportData,
  importData,
  clearAllData,
}: {
  language: "ar" | "en"
  institutes: Institute[]
  texts: any
  setCurrentStep: (
    step: "language" | "institutes" | "dashboard" | "timeTracking" | "privateReports" | "governmentReports",
  ) => void
  exportData: () => void
  importData: (event: React.ChangeEvent<HTMLInputElement>) => void
  clearAllData: () => void
}) {
  return (
    <div
      className={`min-h-screen bg-gradient-to-br from-background via-secondary/20 to-accent/10 ${language === "ar" ? "font-sans" : "font-mono"}`}
      dir={language === "ar" ? "rtl" : "ltr"}
    >
      {/* Header */}
      <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-primary to-accent rounded-xl flex items-center justify-center">
                <Clock className="w-5 h-5 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-foreground">{texts.appName}</h1>
                <p className="text-sm text-muted-foreground">{texts.appDescription}</p>
              </div>
            </div>
            <Button variant="outline" size="sm" onClick={() => setCurrentStep("institutes")}>
              <Settings className="w-4 h-4 mr-2" />
              {texts.settings}
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card
            className="border-0 shadow-xl bg-gradient-to-br from-primary/10 to-primary/5 hover:shadow-2xl transition-all cursor-pointer"
            onClick={() => setCurrentStep("timeTracking")}
          >
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 bg-gradient-to-br from-primary to-primary/80 rounded-xl flex items-center justify-center mx-auto mb-4">
                <Plus className="w-6 h-6 text-primary-foreground" />
              </div>
              <h3 className="font-semibold text-foreground mb-2">{texts.timeTracking}</h3>
              <p className="text-sm text-muted-foreground">تسجيل ساعات اليوم</p>
            </CardContent>
          </Card>

          <Card
            className="border-0 shadow-xl bg-gradient-to-br from-accent/10 to-accent/5 hover:shadow-2xl transition-all cursor-pointer"
            onClick={() => setCurrentStep("privateReports")}
          >
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 bg-gradient-to-br from-accent to-accent/80 rounded-xl flex items-center justify-center mx-auto mb-4">
                <Calculator className="w-6 h-6 text-accent-foreground" />
              </div>
              <h3 className="font-semibold text-foreground mb-2">{texts.privateReports}</h3>
              <p className="text-sm text-muted-foreground">تقارير شهرية</p>
            </CardContent>
          </Card>

          <Card
            className="border-0 shadow-xl bg-gradient-to-br from-secondary/10 to-secondary/5 hover:shadow-2xl transition-all cursor-pointer"
            onClick={() => setCurrentStep("governmentReports")}
          >
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 bg-gradient-to-br from-secondary to-secondary/80 rounded-xl flex items-center justify-center mx-auto mb-4">
                <Building2 className="w-6 h-6 text-secondary-foreground" />
              </div>
              <h3 className="font-semibold text-foreground mb-2">{texts.governmentReports}</h3>
              <p className="text-sm text-muted-foreground">تقارير سنوية</p>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-xl bg-gradient-to-br from-chart-2/10 to-chart-2/5 hover:shadow-2xl transition-all cursor-pointer">
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 bg-gradient-to-br from-chart-2 to-chart-2/80 rounded-xl flex items-center justify-center mx-auto mb-4">
                <BarChart3 className="w-6 h-6 text-primary-foreground" />
              </div>
              <h3 className="font-semibold text-foreground mb-2">{texts.dashboard}</h3>
              <p className="text-sm text-muted-foreground">إحصائيات شاملة</p>
            </CardContent>
          </Card>
        </div>

        {/* Institutes Overview */}
        <Card className="border-0 shadow-xl bg-card/80 backdrop-blur-sm mt-8">
          <CardHeader>
            <CardTitle className="text-2xl">{texts.myInstitutes}</CardTitle>
            <CardDescription>
              {institutes.length} {language === "ar" ? "معهد مسجل" : "registered institutes"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {institutes.map((institute) => (
                <div
                  key={institute.id}
                  className="p-4 border border-border rounded-lg bg-gradient-to-br from-muted/30 to-muted/10"
                >
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-medium text-foreground">{institute.name}</h3>
                    <Badge variant={institute.type === "government" ? "default" : "secondary"}>
                      {institute.type === "government" ? texts.government : texts.private}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {institute.hourlyRate} {institute.currency} / {language === "ar" ? "ساعة" : "hour"}
                  </p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-xl bg-card/80 backdrop-blur-sm mt-8">
          <CardHeader>
            <CardTitle className="text-2xl">{texts.dataManagement}</CardTitle>
            <CardDescription>{texts.backupRestore}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Button
                onClick={exportData}
                className="h-12 bg-gradient-to-r from-green-600 to-green-500 hover:from-green-700 hover:to-green-600"
              >
                <Plus className="w-4 h-4 mr-2" />
                {texts.exportData}
              </Button>

              <div className="relative">
                <input
                  type="file"
                  accept=".json"
                  onChange={importData}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
                <Button variant="outline" className="w-full h-12 border-2 hover:bg-blue-50 bg-transparent">
                  <Building2 className="w-4 h-4 mr-2" />
                  {texts.importData}
                </Button>
              </div>

              <Button onClick={clearAllData} variant="destructive" className="h-12">
                <Settings className="w-4 h-4 mr-2" />
                {texts.clearData}
              </Button>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}

// Time Tracking Component
function TimeTracking({
  language,
  institutes,
  timeEntries,
  addTimeEntry,
  removeTimeEntry,
  texts,
  setCurrentStep,
}: {
  language: "ar" | "en"
  institutes: Institute[]
  timeEntries: TimeEntry[]
  addTimeEntry: (entry: Omit<TimeEntry, "id" | "createdAt">) => void
  removeTimeEntry: (id: string) => void
  texts: any
  setCurrentStep: (
    step: "language" | "institutes" | "dashboard" | "timeTracking" | "privateReports" | "governmentReports",
  ) => void
}) {
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split("T")[0],
    instituteId: "",
    hours: "",
  })

  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split("T")[0])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (formData.date && formData.instituteId && formData.hours) {
      addTimeEntry({
        date: formData.date,
        instituteId: formData.instituteId,
        hours: Number.parseFloat(formData.hours),
      })
      setFormData({ ...formData, hours: "" })
    }
  }

  // Filter entries for selected date
  const dayEntries = timeEntries.filter((entry) => entry.date === selectedDate)

  // Calculate totals for selected date
  const dayTotals = dayEntries.reduce(
    (acc, entry) => {
      const institute = institutes.find((inst) => inst.id === entry.instituteId)
      if (institute) {
        acc.hours += entry.hours
        acc.earnings += entry.hours * institute.hourlyRate
        if (institute.currency === "USD") {
          acc.usdEarnings += entry.hours * institute.hourlyRate
        } else {
          acc.lbpEarnings += entry.hours * institute.hourlyRate
        }
      }
      return acc
    },
    { hours: 0, earnings: 0, usdEarnings: 0, lbpEarnings: 0 },
  )

  return (
    <div
      className={`min-h-screen bg-gradient-to-br from-background via-secondary/20 to-accent/10 ${language === "ar" ? "font-sans" : "font-mono"}`}
      dir={language === "ar" ? "rtl" : "ltr"}
    >
      {/* Header */}
      <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-primary to-accent rounded-xl flex items-center justify-center">
                <Clock className="w-5 h-5 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-foreground">{texts.timeTracking}</h1>
                <p className="text-sm text-muted-foreground">{texts.addTimeEntry}</p>
              </div>
            </div>
            <Button variant="outline" size="sm" onClick={() => setCurrentStep("dashboard")}>
              <BarChart3 className="w-4 h-4 mr-2" />
              {texts.backToDashboard}
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Add Time Entry Form */}
          <Card className="border-0 shadow-xl bg-card/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="text-xl">{texts.addTimeEntry}</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">{texts.selectDate}</label>
                  <input
                    type="date"
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    className="w-full p-3 border border-border rounded-lg bg-background text-foreground focus:ring-2 focus:ring-primary focus:border-transparent"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">{texts.selectInstitute}</label>
                  <select
                    value={formData.instituteId}
                    onChange={(e) => setFormData({ ...formData, instituteId: e.target.value })}
                    className="w-full p-3 border border-border rounded-lg bg-background text-foreground focus:ring-2 focus:ring-primary focus:border-transparent"
                    required
                  >
                    <option value="">{texts.selectInstitute}</option>
                    {institutes.map((institute) => (
                      <option key={institute.id} value={institute.id}>
                        {institute.name} ({institute.hourlyRate} {institute.currency})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">{texts.hoursWorked}</label>
                  <input
                    type="number"
                    step="0.5"
                    min="0"
                    max="24"
                    value={formData.hours}
                    onChange={(e) => setFormData({ ...formData, hours: e.target.value })}
                    className="w-full p-3 border border-border rounded-lg bg-background text-foreground focus:ring-2 focus:ring-primary focus:border-transparent"
                    required
                  />
                </div>

                <Button type="submit" className="w-full h-12 bg-gradient-to-r from-primary to-accent">
                  <Plus className="w-4 h-4 mr-2" />
                  {texts.addEntry}
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Daily Summary */}
          <Card className="border-0 shadow-xl bg-card/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="text-xl">ملخص اليوم</CardTitle>
              <div className="flex items-center gap-2">
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="p-2 border border-border rounded-lg bg-background text-foreground text-sm"
                />
              </div>
            </CardHeader>
            <CardContent>
              {/* Daily Stats */}
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="p-4 bg-gradient-to-br from-primary/10 to-primary/5 rounded-lg">
                  <div className="text-2xl font-bold text-foreground">{dayTotals.hours}</div>
                  <div className="text-sm text-muted-foreground">{texts.totalHours}</div>
                </div>
                <div className="p-4 bg-gradient-to-br from-accent/10 to-accent/5 rounded-lg">
                  <div className="text-lg font-bold text-foreground">
                    {dayTotals.usdEarnings > 0 && `$${dayTotals.usdEarnings.toFixed(2)}`}
                    {dayTotals.lbpEarnings > 0 &&
                      (dayTotals.usdEarnings > 0
                        ? ` + ${dayTotals.lbpEarnings.toLocaleString()} ل.ل`
                        : `${dayTotals.lbpEarnings.toLocaleString()} ل.ل`)}
                  </div>
                  <div className="text-sm text-muted-foreground">{texts.totalEarnings}</div>
                </div>
              </div>

              {/* Daily Entries */}
              <div className="space-y-3">
                <h3 className="font-medium text-foreground">{texts.todayEntries}</h3>
                {dayEntries.length === 0 ? (
                  <p className="text-muted-foreground text-center py-4">{texts.noEntries}</p>
                ) : (
                  dayEntries.map((entry) => {
                    const institute = institutes.find((inst) => inst.id === entry.instituteId)
                    return (
                      <div key={entry.id} className="p-4 border border-border rounded-lg bg-muted/30">
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <h4 className="font-medium text-foreground">{institute?.name}</h4>
                            <div className="flex items-center gap-2 mt-1">
                              <Badge variant={institute?.type === "government" ? "default" : "secondary"}>
                                {institute?.type === "government" ? texts.government : texts.private}
                              </Badge>
                              <span className="text-sm text-muted-foreground">
                                {entry.hours} {entry.hours === 1 ? texts.hour : texts.hours}
                              </span>
                              <span className="text-sm font-medium text-foreground">
                                {institute && (entry.hours * institute.hourlyRate).toFixed(2)} {institute?.currency}
                              </span>
                            </div>
                          </div>
                          <Button variant="destructive" size="sm" onClick={() => removeTimeEntry(entry.id)}>
                            {texts.remove}
                          </Button>
                        </div>
                      </div>
                    )
                  })
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}

// Private Reports Component
function PrivateReports({
  language,
  institutes,
  timeEntries,
  texts,
  setCurrentStep,
}: {
  language: "ar" | "en"
  institutes: Institute[]
  timeEntries: TimeEntry[]
  texts: any
  setCurrentStep: (
    step: "language" | "institutes" | "dashboard" | "timeTracking" | "privateReports" | "governmentReports",
  ) => void
}) {
  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7))
  const [exchangeRate, setExchangeRate] = useState(89500) // Default LBP to USD rate

  // Filter private institutes
  const privateInstitutes = institutes.filter((inst) => inst.type === "private")

  // Filter entries for selected month and private institutes
  const monthEntries = timeEntries.filter((entry) => {
    const entryMonth = entry.date.slice(0, 7)
    const institute = institutes.find((inst) => inst.id === entry.instituteId)
    return entryMonth === selectedMonth && institute?.type === "private"
  })

  // Calculate monthly totals by institute
  const monthlyData = privateInstitutes
    .map((institute) => {
      const instituteEntries = monthEntries.filter((entry) => entry.instituteId === institute.id)
      const totalHours = instituteEntries.reduce((sum, entry) => sum + entry.hours, 0)
      const totalEarnings = totalHours * institute.hourlyRate

      return {
        institute,
        totalHours,
        totalEarnings,
        currency: institute.currency,
        entries: instituteEntries.length,
      }
    })
    .filter((data) => data.totalHours > 0)

  // Calculate grand totals
  const grandTotals = monthlyData.reduce(
    (acc, data) => {
      acc.totalHours += data.totalHours
      if (data.currency === "USD") {
        acc.usdEarnings += data.totalEarnings
      } else {
        acc.lbpEarnings += data.totalEarnings
      }
      return acc
    },
    { totalHours: 0, usdEarnings: 0, lbpEarnings: 0 },
  )

  // Convert LBP to USD
  const totalUSD = grandTotals.usdEarnings + grandTotals.lbpEarnings / exchangeRate

  return (
    <div
      className={`min-h-screen bg-gradient-to-br from-background via-secondary/20 to-accent/10 ${language === "ar" ? "font-sans" : "font-mono"}`}
      dir={language === "ar" ? "rtl" : "ltr"}
    >
      {/* Header */}
      <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-accent to-accent/80 rounded-xl flex items-center justify-center">
                <Calculator className="w-5 h-5 text-accent-foreground" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-foreground">{texts.privateReports}</h1>
                <p className="text-sm text-muted-foreground">{texts.monthlyReports}</p>
              </div>
            </div>
            <Button variant="outline" size="sm" onClick={() => setCurrentStep("dashboard")}>
              <BarChart3 className="w-4 h-4 mr-2" />
              {texts.backToDashboard}
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {/* Month Selector and Exchange Rate */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <Card className="border-0 shadow-xl bg-card/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="text-lg">{texts.selectMonth}</CardTitle>
            </CardHeader>
            <CardContent>
              <input
                type="month"
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="w-full p-3 border border-border rounded-lg bg-background text-foreground focus:ring-2 focus:ring-accent focus:border-transparent"
              />
            </CardContent>
          </Card>

          <Card className="border-0 shadow-xl bg-card/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="text-lg">{texts.exchangeRate}</CardTitle>
              <CardDescription>LBP to USD</CardDescription>
            </CardHeader>
            <CardContent>
              <input
                type="number"
                value={exchangeRate}
                onChange={(e) => setExchangeRate(Number(e.target.value))}
                className="w-full p-3 border border-border rounded-lg bg-background text-foreground focus:ring-2 focus:ring-accent focus:border-transparent"
                placeholder="89500"
              />
            </CardContent>
          </Card>
        </div>

        {/* Monthly Summary */}
        <Card className="border-0 shadow-xl bg-gradient-to-br from-accent/10 to-accent/5 mb-8">
          <CardHeader>
            <CardTitle className="text-2xl">{texts.monthlyTotal}</CardTitle>
            <CardDescription>
              {new Date(selectedMonth + "-01").toLocaleDateString(language === "ar" ? "ar-SA" : "en-US", {
                month: "long",
                year: "numeric",
              })}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="text-3xl font-bold text-foreground mb-2">{grandTotals.totalHours}</div>
                <div className="text-sm text-muted-foreground">{texts.totalHours}</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-foreground mb-2">
                  {grandTotals.usdEarnings > 0 && `$${grandTotals.usdEarnings.toFixed(2)}`}
                  {grandTotals.lbpEarnings > 0 &&
                    (grandTotals.usdEarnings > 0
                      ? ` + ${grandTotals.lbpEarnings.toLocaleString()} ل.ل`
                      : `${grandTotals.lbpEarnings.toLocaleString()} ل.ل`)}
                </div>
                <div className="text-sm text-muted-foreground">{texts.totalEarnings}</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-accent mb-2">${totalUSD.toFixed(2)}</div>
                <div className="text-sm text-muted-foreground">{texts.usdTotal}</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Institute Details */}
        {privateInstitutes.length === 0 ? (
          <Card className="border-0 shadow-xl bg-card/80 backdrop-blur-sm">
            <CardContent className="p-8 text-center">
              <Building2 className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-foreground mb-2">{texts.noPrivateInstitutes}</h3>
              <p className="text-muted-foreground">قم بإضافة معاهد خاصة لعرض التقارير</p>
            </CardContent>
          </Card>
        ) : monthlyData.length === 0 ? (
          <Card className="border-0 shadow-xl bg-card/80 backdrop-blur-sm">
            <CardContent className="p-8 text-center">
              <Calculator className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-foreground mb-2">{texts.noDataForMonth}</h3>
              <p className="text-muted-foreground">لا توجد ساعات مسجلة للمعاهد الخاصة في هذا الشهر</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {monthlyData.map((data) => (
              <Card key={data.institute.id} className="border-0 shadow-xl bg-card/80 backdrop-blur-sm">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">{data.institute.name}</CardTitle>
                    <Badge variant="secondary">{texts.private}</Badge>
                  </div>
                  <CardDescription>
                    {data.institute.hourlyRate} {data.institute.currency} / {language === "ar" ? "ساعة" : "hour"}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center p-3 bg-muted/30 rounded-lg">
                      <span className="text-sm font-medium text-foreground">{texts.totalHoursMonth}</span>
                      <span className="text-lg font-bold text-foreground">
                        {data.totalHours} {data.totalHours === 1 ? texts.hour : texts.hours}
                      </span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-muted/30 rounded-lg">
                      <span className="text-sm font-medium text-foreground">{texts.totalEarningsMonth}</span>
                      <span className="text-lg font-bold text-foreground">
                        {data.totalEarnings.toFixed(2)} {data.currency}
                      </span>
                    </div>
                    {data.currency === "LBP" && (
                      <div className="flex justify-between items-center p-3 bg-accent/10 rounded-lg">
                        <span className="text-sm font-medium text-foreground">{texts.usdTotal}</span>
                        <span className="text-lg font-bold text-accent">
                          ${(data.totalEarnings / exchangeRate).toFixed(2)}
                        </span>
                      </div>
                    )}
                    <div className="flex justify-between items-center p-3 bg-muted/30 rounded-lg">
                      <span className="text-sm font-medium text-foreground">{texts.averageHourly}</span>
                      <span className="text-sm font-medium text-foreground">
                        {data.institute.hourlyRate} {data.currency}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}

// Government Reports Component
function GovernmentReports({
  language,
  institutes,
  timeEntries,
  texts,
  setCurrentStep,
}: {
  language: "ar" | "en"
  institutes: Institute[]
  timeEntries: TimeEntry[]
  texts: any
  setCurrentStep: (
    step: "language" | "institutes" | "dashboard" | "timeTracking" | "privateReports" | "governmentReports",
  ) => void
}) {
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear().toString())

  // Filter government institutes
  const governmentInstitutes = institutes.filter((inst) => inst.type === "government")

  // Filter entries for selected year and government institutes
  const yearEntries = timeEntries.filter((entry) => {
    const entryYear = new Date(entry.date).getFullYear().toString()
    const institute = institutes.find((inst) => inst.id === entry.instituteId)
    return entryYear === selectedYear && institute?.type === "government"
  })

  // Calculate yearly data by institute
  const yearlyData = governmentInstitutes
    .map((institute) => {
      const instituteEntries = yearEntries.filter((entry) => entry.instituteId === institute.id)
      const totalHours = instituteEntries.reduce((sum, entry) => sum + entry.hours, 0)
      const totalEarnings = totalHours * institute.hourlyRate

      // Calculate monthly breakdown
      const monthlyBreakdown = Array.from({ length: 12 }, (_, monthIndex) => {
        const monthEntries = instituteEntries.filter((entry) => {
          const entryMonth = new Date(entry.date).getMonth()
          return entryMonth === monthIndex
        })
        const monthHours = monthEntries.reduce((sum, entry) => sum + entry.hours, 0)
        const monthEarnings = monthHours * institute.hourlyRate

        return {
          month: monthIndex + 1,
          monthName: new Date(2024, monthIndex, 1).toLocaleDateString(language === "ar" ? "ar-SA" : "en-US", {
            month: "long",
          }),
          hours: monthHours,
          earnings: monthEarnings,
          entries: monthEntries.length,
        }
      }).filter((month) => month.hours > 0)

      return {
        institute,
        totalHours,
        totalEarnings,
        currency: institute.currency,
        entries: instituteEntries.length,
        monthlyBreakdown,
        workingMonths: monthlyBreakdown.length,
      }
    })
    .filter((data) => data.totalHours > 0)

  // Calculate grand totals
  const grandTotals = yearlyData.reduce(
    (acc, data) => {
      acc.totalHours += data.totalHours
      if (data.currency === "USD") {
        acc.usdEarnings += data.totalEarnings
      } else {
        acc.lbpEarnings += data.totalEarnings
      }
      acc.totalInstitutes += 1
      acc.totalWorkingMonths += data.workingMonths
      return acc
    },
    { totalHours: 0, usdEarnings: 0, lbpEarnings: 0, totalInstitutes: 0, totalWorkingMonths: 0 },
  )

  // Generate year options (current year and previous 2 years)
  const yearOptions = Array.from({ length: 3 }, (_, i) => {
    const year = new Date().getFullYear() - i
    return year.toString()
  })

  return (
    <div
      className={`min-h-screen bg-gradient-to-br from-background via-secondary/20 to-accent/10 ${language === "ar" ? "font-sans" : "font-mono"}`}
      dir={language === "ar" ? "rtl" : "ltr"}
    >
      {/* Header */}
      <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-secondary to-secondary/80 rounded-xl flex items-center justify-center">
                <Building2 className="w-5 h-5 text-secondary-foreground" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-foreground">{texts.governmentReports}</h1>
                <p className="text-sm text-muted-foreground">{texts.yearlyReports}</p>
              </div>
            </div>
            <Button variant="outline" size="sm" onClick={() => setCurrentStep("dashboard")}>
              <BarChart3 className="w-4 h-4 mr-2" />
              {texts.backToDashboard}
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {/* Year Selector */}
        <Card className="border-0 shadow-xl bg-card/80 backdrop-blur-sm mb-8">
          <CardHeader>
            <CardTitle className="text-lg">{texts.selectYear}</CardTitle>
            <CardDescription>{texts.academicYear}</CardDescription>
          </CardHeader>
          <CardContent>
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              className="w-full md:w-auto p-3 border border-border rounded-lg bg-background text-foreground focus:ring-2 focus:ring-secondary focus:border-transparent"
            >
              {yearOptions.map((year) => (
                <option key={year} value={year}>
                  {year}
                </option>
              ))}
            </select>
          </CardContent>
        </Card>

        {/* Yearly Summary */}
        <Card className="border-0 shadow-xl bg-gradient-to-br from-secondary/10 to-secondary/5 mb-8">
          <CardHeader>
            <CardTitle className="text-2xl">{texts.yearlyTotal}</CardTitle>
            <CardDescription>
              {texts.academicYear} {selectedYear}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="text-center">
                <div className="text-3xl font-bold text-foreground mb-2">{grandTotals.totalHours}</div>
                <div className="text-sm text-muted-foreground">{texts.totalHoursYear}</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-foreground mb-2">
                  {grandTotals.usdEarnings > 0 && `$${grandTotals.usdEarnings.toFixed(2)}`}
                  {grandTotals.lbpEarnings > 0 &&
                    (grandTotals.usdEarnings > 0
                      ? ` + ${grandTotals.lbpEarnings.toLocaleString()} ل.ل`
                      : `${grandTotals.lbpEarnings.toLocaleString()} ل.ل`)}
                </div>
                <div className="text-sm text-muted-foreground">{texts.totalEarningsYear}</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-secondary mb-2">{grandTotals.totalInstitutes}</div>
                <div className="text-sm text-muted-foreground">{texts.governmentInstitutes}</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-chart-2 mb-2">
                  {grandTotals.totalInstitutes > 0
                    ? Math.round(grandTotals.totalWorkingMonths / grandTotals.totalInstitutes)
                    : 0}
                </div>
                <div className="text-sm text-muted-foreground">{texts.averageMonthly}</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Institute Details */}
        {governmentInstitutes.length === 0 ? (
          <Card className="border-0 shadow-xl bg-card/80 backdrop-blur-sm">
            <CardContent className="p-8 text-center">
              <Building2 className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-foreground mb-2">{texts.noGovernmentInstitutes}</h3>
              <p className="text-muted-foreground">قم بإضافة معاهد رسمية لعرض التقارير</p>
            </CardContent>
          </Card>
        ) : yearlyData.length === 0 ? (
          <Card className="border-0 shadow-xl bg-card/80 backdrop-blur-sm">
            <CardContent className="p-8 text-center">
              <Calculator className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-foreground mb-2">{texts.noDataForYear}</h3>
              <p className="text-muted-foreground">لا توجد ساعات مسجلة للمعاهد الرسمية في هذه السنة</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-8">
            {yearlyData.map((data) => (
              <Card key={data.institute.id} className="border-0 shadow-xl bg-card/80 backdrop-blur-sm">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-xl">{data.institute.name}</CardTitle>
                    <Badge variant="default">{texts.government}</Badge>
                  </div>
                  <CardDescription>
                    {data.institute.hourlyRate} {data.institute.currency} / {language === "ar" ? "ساعة" : "hour"}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {/* Yearly Summary for Institute */}
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                    <div className="p-4 bg-gradient-to-br from-secondary/10 to-secondary/5 rounded-lg text-center">
                      <div className="text-2xl font-bold text-foreground">{data.totalHours}</div>
                      <div className="text-sm text-muted-foreground">{texts.totalHours}</div>
                    </div>
                    <div className="p-4 bg-gradient-to-br from-secondary/10 to-secondary/5 rounded-lg text-center">
                      <div className="text-xl font-bold text-foreground">
                        {data.totalEarnings.toFixed(2)} {data.currency}
                      </div>
                      <div className="text-sm text-muted-foreground">{texts.totalEarnings}</div>
                    </div>
                    <div className="p-4 bg-gradient-to-br from-secondary/10 to-secondary/5 rounded-lg text-center">
                      <div className="text-2xl font-bold text-foreground">{data.workingMonths}</div>
                      <div className="text-sm text-muted-foreground">{texts.workingMonths}</div>
                    </div>
                    <div className="p-4 bg-gradient-to-br from-secondary/10 to-secondary/5 rounded-lg text-center">
                      <div className="text-xl font-bold text-foreground">
                        {data.workingMonths > 0 ? (data.totalHours / data.workingMonths).toFixed(1) : 0}
                      </div>
                      <div className="text-sm text-muted-foreground">{texts.averageMonthly}</div>
                    </div>
                  </div>

                  {/* Monthly Breakdown */}
                  <div>
                    <h4 className="text-lg font-semibold text-foreground mb-4">{texts.monthlyBreakdown}</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {data.monthlyBreakdown.map((month) => (
                        <div key={month.month} className="p-4 border border-border rounded-lg bg-muted/20">
                          <div className="flex justify-between items-center mb-2">
                            <h5 className="font-medium text-foreground">{month.monthName}</h5>
                            <Badge variant="outline" className="text-xs">
                              {month.entries} {language === "ar" ? "سجل" : "entries"}
                            </Badge>
                          </div>
                          <div className="space-y-1">
                            <div className="flex justify-between text-sm">
                              <span className="text-muted-foreground">{texts.hours}:</span>
                              <span className="font-medium text-foreground">{month.hours}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                              <span className="text-muted-foreground">{texts.totalEarnings}:</span>
                              <span className="font-medium text-foreground">
                                {month.earnings.toFixed(2)} {data.currency}
                              </span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
