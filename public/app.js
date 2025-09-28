// App State Management
class TeacherApp {
  constructor() {
    this.currentPage = "dashboard"
    this.currentLang = localStorage.getItem("app-language") || "ar"
    this.currentTheme = localStorage.getItem("app-theme") || "light"
    this.data = this.loadData()
    this.currentEditingInstitute = null
    this.currentEditingHours = null

    this.init()
  }

  init() {
    this.setupServiceWorker()
    this.setupEventListeners()
    this.applyTheme()
    this.applyLanguage()
    this.showSplashScreen()
  }

  setupServiceWorker() {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("/sw.js")
        .then((registration) => console.log("SW registered"))
        .catch((error) => console.log("SW registration failed"))
    }
  }

  setupEventListeners() {
    // Theme toggle
    document.getElementById("theme-toggle").addEventListener("click", () => {
      this.toggleTheme()
    })

    // Language toggle
    document.getElementById("language-toggle").addEventListener("click", () => {
      this.toggleLanguage()
    })

    // Navigation
    document.querySelectorAll(".nav-item").forEach((item) => {
      item.addEventListener("click", (e) => {
        const page = e.currentTarget.dataset.page
        this.navigateTo(page)
      })
    })

    // Form submission for adding/editing institutes
    document.getElementById("institute-form").addEventListener("submit", (e) => {
      e.preventDefault()
      this.saveInstitute()
    })

    // Form submission for adding/editing hours
    document.getElementById("hours-form").addEventListener("submit", (e) => {
      e.preventDefault()
      this.saveHours()
    })
  }

  showSplashScreen() {
    setTimeout(() => {
      document.getElementById("splash-screen").classList.add("hidden")
      document.getElementById("app").classList.remove("hidden")
      this.navigateTo("dashboard")
    }, 2000)
  }

  toggleTheme() {
    this.currentTheme = this.currentTheme === "light" ? "dark" : "light"
    this.applyTheme()
    localStorage.setItem("app-theme", this.currentTheme)
  }

  applyTheme() {
    document.documentElement.setAttribute("data-theme", this.currentTheme)
    const themeIcon = document.querySelector(".theme-icon")
    themeIcon.textContent = this.currentTheme === "light" ? "🌙" : "☀️"
  }

  toggleLanguage() {
    this.currentLang = this.currentLang === "ar" ? "en" : "ar"
    this.applyLanguage()
    localStorage.setItem("app-language", this.currentLang)
  }

  applyLanguage() {
    document.documentElement.setAttribute("lang", this.currentLang)
    document.documentElement.setAttribute("dir", this.currentLang === "ar" ? "rtl" : "ltr")
    document.documentElement.setAttribute("data-lang", this.currentLang)

    const langText = document.querySelector(".lang-text")
    langText.textContent = this.currentLang === "ar" ? "EN" : "ع"

    this.updateLanguageTexts()
  }

  updateLanguageTexts() {
    const texts = {
      ar: {
        appTitle: "ساعاتي",
        dashboard: "الرئيسية",
        institutes: "المعاهد",
        hours: "الساعات",
        reports: "التقارير",
        settings: "الإعدادات",
        addInstitute: "إضافة معهد",
        editInstitute: "تعديل المعهد",
        deleteInstitute: "حذف المعهد",
        addHours: "إضافة ساعات",
        editHours: "تعديل الساعات",
        deleteHours: "حذف الساعات",
      },
      en: {
        appTitle: "My Hours",
        dashboard: "Dashboard",
        institutes: "Institutes",
        hours: "Hours",
        reports: "Reports",
        settings: "Settings",
        addInstitute: "Add Institute",
        editInstitute: "Edit Institute",
        deleteInstitute: "Delete Institute",
        addHours: "Add Hours",
        editHours: "Edit Hours",
        deleteHours: "Delete Hours",
      },
    }

    const currentTexts = texts[this.currentLang]

    document.querySelector(".header-title").textContent = currentTexts.appTitle

    const navLabels = document.querySelectorAll(".nav-label")
    navLabels[0].textContent = currentTexts.dashboard
    navLabels[1].textContent = currentTexts.institutes
    navLabels[2].textContent = currentTexts.hours
    navLabels[3].textContent = currentTexts.reports
    navLabels[4].textContent = currentTexts.settings
  }

  navigateTo(page) {
    // Update active nav item
    document.querySelectorAll(".nav-item").forEach((item) => {
      item.classList.remove("active")
    })
    document.querySelector(`[data-page="${page}"]`).classList.add("active")

    this.currentPage = page
    this.renderPage(page)
  }

  renderPage(page) {
    const mainContent = document.getElementById("main-content")

    switch (page) {
      case "dashboard":
        mainContent.innerHTML = this.renderDashboard()
        break
      case "institutes":
        mainContent.innerHTML = this.renderInstitutes()
        break
      case "hours":
        mainContent.innerHTML = this.renderHours()
        break
      case "reports":
        mainContent.innerHTML = this.renderReports()
        break
      case "settings":
        mainContent.innerHTML = this.renderSettings()
        break
    }
  }

  renderDashboard() {
    const stats = this.calculateMonthlyStats()

    return `
            <div class="dashboard">
                <div class="welcome-section">
                    <h2>${this.currentLang === "ar" ? "مرحباً بك" : "Welcome"}</h2>
                    <p>${this.currentLang === "ar" ? "ملخص الشهر الحالي" : "Current Month Summary"}</p>
                </div>
                
                <div class="stats-grid">
                    <div class="stat-card card">
                        <div class="stat-icon">⏱️</div>
                        <div class="stat-info">
                            <h3>${stats.totalHours}</h3>
                            <p>${this.currentLang === "ar" ? "إجمالي الساعات" : "Total Hours"}</p>
                        </div>
                    </div>
                    
                    <div class="stat-card card">
                        <div class="stat-icon">💰</div>
                        <div class="stat-info">
                            <h3>${stats.totalAmount.toLocaleString()}</h3>
                            <p>${this.currentLang === "ar" ? "المبلغ الإجمالي" : "Total Amount"}</p>
                        </div>
                    </div>
                    
                    <div class="stat-card card">
                        <div class="stat-icon">🏫</div>
                        <div class="stat-info">
                            <h3>${stats.activeInstitutes}</h3>
                            <p>${this.currentLang === "ar" ? "المعاهد النشطة" : "Active Institutes"}</p>
                        </div>
                    </div>
                </div>
                
                <div class="quick-actions">
                    <h3>${this.currentLang === "ar" ? "إجراءات سريعة" : "Quick Actions"}</h3>
                    <div class="action-buttons">
                        <button class="btn" onclick="app.navigateTo('institutes')">
                            ➕ ${this.currentLang === "ar" ? "إضافة معهد" : "Add Institute"}
                        </button>
                        <button class="btn" onclick="app.showAddHoursModal()">
                            ⏱️ ${this.currentLang === "ar" ? "إضافة ساعات" : "Add Hours"}
                        </button>
                        <button class="btn" onclick="app.navigateTo('reports')">
                            📊 ${this.currentLang === "ar" ? "عرض التقارير" : "View Reports"}
                        </button>
                    </div>
                </div>
            </div>
        `
  }

  renderInstitutes() {
    const institutes = this.data.institutes || []
    const officialInstitutes = institutes.filter((inst) => inst.type === "official")
    const privateInstitutes = institutes.filter((inst) => inst.type === "private")

    return `
      <div class="institutes-page">
        <div class="page-header">
          <h2>${this.currentLang === "ar" ? "إدارة المعاهد" : "Manage Institutes"}</h2>
          <button class="btn" onclick="app.showAddInstituteModal()">
            ➕ ${this.currentLang === "ar" ? "إضافة معهد" : "Add Institute"}
          </button>
        </div>

        <div class="institute-section">
          <h3 class="section-title">
            🏛️ ${this.currentLang === "ar" ? "المعاهد الرسمية" : "Official Institutes"}
            <span class="count">(${officialInstitutes.length})</span>
          </h3>
          <div class="institutes-grid">
            ${officialInstitutes.map((institute) => this.renderInstituteCard(institute)).join("")}
            ${
              officialInstitutes.length === 0
                ? `
              <div class="empty-state">
                <p>${this.currentLang === "ar" ? "لا توجد معاهد رسمية مضافة" : "No official institutes added"}</p>
              </div>
            `
                : ""
            }
          </div>
        </div>

        <div class="institute-section">
          <h3 class="section-title">
            🏫 ${this.currentLang === "ar" ? "المعاهد الخاصة" : "Private Institutes"}
            <span class="count">(${privateInstitutes.length})</span>
          </h3>
          <div class="institutes-grid">
            ${privateInstitutes.map((institute) => this.renderInstituteCard(institute)).join("")}
            ${
              privateInstitutes.length === 0
                ? `
              <div class="empty-state">
                <p>${this.currentLang === "ar" ? "لا توجد معاهد خاصة مضافة" : "No private institutes added"}</p>
              </div>
            `
                : ""
            }
          </div>
        </div>

        <div id="institute-modal" class="modal hidden">
          <div class="modal-content">
            <div class="modal-header">
              <h3 id="modal-title">${this.currentLang === "ar" ? "إضافة معهد جديد" : "Add New Institute"}</h3>
              <button class="close-btn" onclick="app.hideInstituteModal()">✕</button>
            </div>
            <form id="institute-form" class="modal-body">
              <div class="form-group">
                <label>${this.currentLang === "ar" ? "اسم المعهد" : "Institute Name"}</label>
                <input type="text" id="institute-name" required>
              </div>
              
              <div class="form-group">
                <label>${this.currentLang === "ar" ? "نوع المعهد" : "Institute Type"}</label>
                <select id="institute-type" required>
                  <option value="">${this.currentLang === "ar" ? "اختر النوع" : "Select Type"}</option>
                  <option value="official">${this.currentLang === "ar" ? "رسمي" : "Official"}</option>
                  <option value="private">${this.currentLang === "ar" ? "خاص" : "Private"}</option>
                </select>
              </div>
              
              <div class="form-group">
                <label>${this.currentLang === "ar" ? "أجر الساعة" : "Hourly Rate"}</label>
                <div class="input-group">
                  <input type="number" id="hourly-rate" required min="0" step="1000">
                  <span class="input-suffix">${this.data.settings?.currency || "SYP"}</span>
                </div>
              </div>
              
              <div class="form-group">
                <label>${this.currentLang === "ar" ? "معلومات الاتصال" : "Contact Info"}</label>
                <input type="text" id="contact-info" placeholder="${this.currentLang === "ar" ? "رقم الهاتف أو العنوان" : "Phone or Address"}">
              </div>
              
              <div class="form-group">
                <label>${this.currentLang === "ar" ? "ملاحظات" : "Notes"}</label>
                <textarea id="institute-notes" rows="3" placeholder="${this.currentLang === "ar" ? "ملاحظات إضافية" : "Additional notes"}"></textarea>
              </div>
              
              <div class="form-actions">
                <button type="button" class="btn btn-secondary" onclick="app.hideInstituteModal()">
                  ${this.currentLang === "ar" ? "إلغاء" : "Cancel"}
                </button>
                <button type="submit" class="btn">
                  ${this.currentLang === "ar" ? "حفظ" : "Save"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    `
  }

  renderInstituteCard(institute) {
    const stats = this.calculateInstituteStats(institute.id)
    const typeIcon = institute.type === "official" ? "🏛️" : "🏫"
    const typeLabel =
      institute.type === "official"
        ? this.currentLang === "ar"
          ? "رسمي"
          : "Official"
        : this.currentLang === "ar"
          ? "خاص"
          : "Private"

    return `
      <div class="institute-card card">
        <div class="institute-header">
          <div class="institute-info">
            <h4 class="institute-name">${typeIcon} ${institute.name}</h4>
            <span class="institute-type ${institute.type}">${typeLabel}</span>
          </div>
          <div class="institute-actions">
            <button class="action-btn" onclick="app.editInstitute('${institute.id}')" title="${this.currentLang === "ar" ? "تعديل" : "Edit"}">
              ✏️
            </button>
            <button class="action-btn delete" onclick="app.deleteInstitute('${institute.id}')" title="${this.currentLang === "ar" ? "حذف" : "Delete"}">
              🗑️
            </button>
          </div>
        </div>
        
        <div class="institute-stats">
          <div class="stat-item">
            <span class="stat-label">${this.currentLang === "ar" ? "أجر الساعة" : "Hourly Rate"}</span>
            <span class="stat-value">${institute.hourlyRate.toLocaleString()} ${this.data.settings?.currency || "SYP"}</span>
          </div>
          
          <div class="stat-item">
            <span class="stat-label">${this.currentLang === "ar" ? "الساعات هذا الشهر" : "Hours This Month"}</span>
            <span class="stat-value">${stats.monthlyHours}</span>
          </div>
          
          <div class="stat-item">
            <span class="stat-label">${this.currentLang === "ar" ? "المبلغ المستحق" : "Amount Due"}</span>
            <span class="stat-value highlight">${stats.monthlyAmount.toLocaleString()} ${this.data.settings?.currency || "SYP"}</span>
          </div>
        </div>
        
        ${
          institute.contactInfo
            ? `
          <div class="institute-contact">
            <small>📞 ${institute.contactInfo}</small>
          </div>
        `
            : ""
        }
      </div>
    `
  }

  showAddInstituteModal() {
    this.currentEditingInstitute = null
    document.getElementById("modal-title").textContent =
      this.currentLang === "ar" ? "إضافة معهد جديد" : "Add New Institute"
    document.getElementById("institute-form").reset()
    document.getElementById("institute-modal").classList.remove("hidden")
  }

  editInstitute(instituteId) {
    const institute = this.data.institutes.find((inst) => inst.id === instituteId)
    if (!institute) return

    this.currentEditingInstitute = instituteId
    document.getElementById("modal-title").textContent = this.currentLang === "ar" ? "تعديل المعهد" : "Edit Institute"

    document.getElementById("institute-name").value = institute.name
    document.getElementById("institute-type").value = institute.type
    document.getElementById("hourly-rate").value = institute.hourlyRate
    document.getElementById("contact-info").value = institute.contactInfo || ""
    document.getElementById("institute-notes").value = institute.notes || ""

    document.getElementById("institute-modal").classList.remove("hidden")
  }

  saveInstitute() {
    const formData = {
      name: document.getElementById("institute-name").value.trim(),
      type: document.getElementById("institute-type").value,
      hourlyRate: Number.parseInt(document.getElementById("hourly-rate").value),
      contactInfo: document.getElementById("contact-info").value.trim(),
      notes: document.getElementById("institute-notes").value.trim(),
    }

    if (!formData.name || !formData.type || !formData.hourlyRate) {
      alert(this.currentLang === "ar" ? "يرجى ملء جميع الحقول المطلوبة" : "Please fill all required fields")
      return
    }

    if (this.currentEditingInstitute) {
      const index = this.data.institutes.findIndex((inst) => inst.id === this.currentEditingInstitute)
      if (index !== -1) {
        this.data.institutes[index] = {
          ...this.data.institutes[index],
          ...formData,
          updatedAt: new Date().toISOString(),
        }
      }
    } else {
      const newInstitute = {
        id: Date.now().toString(),
        ...formData,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }
      this.data.institutes.push(newInstitute)
    }

    this.saveData()
    this.hideInstituteModal()
    this.navigateTo("institutes")
  }

  deleteInstitute(instituteId) {
    const institute = this.data.institutes.find((inst) => inst.id === instituteId)
    if (!institute) return

    const confirmMessage =
      this.currentLang === "ar"
        ? `هل أنت متأكد من حذف معهد "${institute.name}"؟`
        : `Are you sure you want to delete "${institute.name}"?`

    if (confirm(confirmMessage)) {
      this.data.institutes = this.data.institutes.filter((inst) => inst.id !== instituteId)
      this.data.hours = this.data.hours.filter((hour) => hour.instituteId !== instituteId)

      this.saveData()
      this.navigateTo("institutes")
    }
  }

  hideInstituteModal() {
    document.getElementById("institute-modal").classList.add("hidden")
    this.currentEditingInstitute = null
  }

  calculateInstituteStats(instituteId) {
    const currentMonth = new Date().toISOString().slice(0, 7)
    const instituteHours = this.data.hours.filter(
      (hour) => hour.instituteId === instituteId && hour.date.startsWith(currentMonth),
    )

    const monthlyHours = instituteHours.reduce((total, hour) => total + hour.hours, 0)
    const institute = this.data.institutes.find((inst) => inst.id === instituteId)
    const monthlyAmount = institute ? monthlyHours * institute.hourlyRate : 0

    return {
      monthlyHours,
      monthlyAmount,
    }
  }

  renderHours() {
    const institutes = this.data.institutes || []
    const hours = this.data.hours || []

    // Get current month's hours
    const currentMonth = new Date().toISOString().slice(0, 7)
    const currentMonthHours = hours.filter((hour) => hour.date.startsWith(currentMonth))

    // Sort hours by date (newest first)
    const sortedHours = currentMonthHours.sort((a, b) => new Date(b.date) - new Date(a.date))

    return `
      <div class="hours-page">
        <div class="page-header">
          <h2>${this.currentLang === "ar" ? "تتبع الساعات" : "Track Hours"}</h2>
          <button class="btn" onclick="app.showAddHoursModal()">
            ➕ ${this.currentLang === "ar" ? "إضافة ساعات" : "Add Hours"}
          </button>
        </div>

        ${
          institutes.length === 0
            ? `
          <div class="empty-state">
            <h3>${this.currentLang === "ar" ? "لا توجد معاهد مضافة" : "No Institutes Added"}</h3>
            <p>${this.currentLang === "ar" ? "يجب إضافة معهد واحد على الأقل قبل تسجيل الساعات" : "You need to add at least one institute before tracking hours"}</p>
            <button class="btn" onclick="app.navigateTo('institutes')">
              ${this.currentLang === "ar" ? "إضافة معهد" : "Add Institute"}
            </button>
          </div>
        `
            : `
          <div class="hours-summary">
            <div class="summary-cards">
              <div class="summary-card">
                <div class="summary-icon">⏱️</div>
                <div class="summary-info">
                  <h3>${this.calculateTotalHours(currentMonthHours)}</h3>
                  <p>${this.currentLang === "ar" ? "ساعات هذا الشهر" : "Hours This Month"}</p>
                </div>
              </div>
              
              <div class="summary-card">
                <div class="summary-icon">💰</div>
                <div class="summary-info">
                  <h3>${this.calculateTotalEarnings(currentMonthHours).toLocaleString()}</h3>
                  <p>${this.currentLang === "ar" ? "الأرباح المتوقعة" : "Expected Earnings"}</p>
                </div>
              </div>
              
              <div class="summary-card">
                <div class="summary-icon">📅</div>
                <div class="summary-info">
                  <h3>${this.calculateWorkingDays(currentMonthHours)}</h3>
                  <p>${this.currentLang === "ar" ? "أيام العمل" : "Working Days"}</p>
                </div>
              </div>
            </div>
          </div>

          <div class="hours-list">
            <h3>${this.currentLang === "ar" ? "سجل الساعات" : "Hours Log"}</h3>
            
            ${
              sortedHours.length === 0
                ? `
              <div class="empty-hours">
                <p>${this.currentLang === "ar" ? "لم يتم تسجيل أي ساعات هذا الشهر" : "No hours recorded this month"}</p>
              </div>
            `
                : `
              <div class="hours-entries">
                ${sortedHours.map((hour) => this.renderHourEntry(hour)).join("")}
              </div>
            `
            }
          </div>
        `
        }

        <div id="hours-modal" class="modal hidden">
          <div class="modal-content">
            <div class="modal-header">
              <h3 id="hours-modal-title">${this.currentLang === "ar" ? "إضافة ساعات جديدة" : "Add New Hours"}</h3>
              <button class="close-btn" onclick="app.hideHoursModal()">✕</button>
            </div>
            <form id="hours-form" class="modal-body">
              <div class="form-group">
                <label>${this.currentLang === "ar" ? "المعهد" : "Institute"}</label>
                <select id="hours-institute" required>
                  <option value="">${this.currentLang === "ar" ? "اختر المعهد" : "Select Institute"}</option>
                  ${institutes
                    .map(
                      (institute) => `
                    <option value="${institute.id}">
                      ${institute.type === "official" ? "🏛️" : "🏫"} ${institute.name}
                    </option>
                  `,
                    )
                    .join("")}
                </select>
              </div>
              
              <div class="form-group">
                <label>${this.currentLang === "ar" ? "التاريخ" : "Date"}</label>
                <input type="date" id="hours-date" required value="${new Date().toISOString().split("T")[0]}">
              </div>
              
              <div class="form-row">
                <div class="form-group">
                  <label>${this.currentLang === "ar" ? "وقت البداية" : "Start Time"}</label>
                  <input type="time" id="start-time" required>
                </div>
                
                <div class="form-group">
                  <label>${this.currentLang === "ar" ? "وقت النهاية" : "End Time"}</label>
                  <input type="time" id="end-time" required>
                </div>
              </div>
              
              <div class="form-group">
                <label>${this.currentLang === "ar" ? "عدد الساعات" : "Total Hours"}</label>
                <input type="number" id="total-hours" step="0.5" min="0.5" max="12" required readonly>
              </div>
              
              <div class="form-group">
                <label>${this.currentLang === "ar" ? "ملاحظات الحصة (اختياري)" : "Session Notes (Optional)"}</label>
                <textarea id="session-notes" rows="3" placeholder="${this.currentLang === "ar" ? "موضوع الدرس، عدد الطلاب، ملاحظات..." : "Lesson topic, number of students, notes..."}"></textarea>
              </div>
              
              <div class="earnings-preview">
                <div class="preview-label">${this.currentLang === "ar" ? "الأرباح المتوقعة:" : "Expected Earnings:"}</div>
                <div class="preview-amount" id="earnings-preview">0 ${this.data.settings?.currency || "SYP"}</div>
              </div>
              
              <div class="form-actions">
                <button type="button" class="btn btn-secondary" onclick="app.hideHoursModal()">
                  ${this.currentLang === "ar" ? "إلغاء" : "Cancel"}
                </button>
                <button type="submit" class="btn">
                  ${this.currentLang === "ar" ? "حفظ" : "Save"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    `
  }

  renderHourEntry(hour) {
    const institute = this.data.institutes.find((inst) => inst.id === hour.instituteId)
    if (!institute) return ""

    const earnings = hour.hours * institute.hourlyRate
    const date = new Date(hour.date)
    const formattedDate = date.toLocaleDateString(this.currentLang === "ar" ? "ar-SA" : "en-US", {
      weekday: "short",
      year: "numeric",
      month: "short",
      day: "numeric",
    })

    return `
      <div class="hour-entry card">
        <div class="entry-header">
          <div class="entry-info">
            <h4 class="institute-name">
              ${institute.type === "official" ? "🏛️" : "🏫"} ${institute.name}
            </h4>
            <div class="entry-date">${formattedDate}</div>
          </div>
          <div class="entry-actions">
            <button class="action-btn" onclick="app.editHours('${hour.id}')" title="${this.currentLang === "ar" ? "تعديل" : "Edit"}">
              ✏️
            </button>
            <button class="action-btn delete" onclick="app.deleteHours('${hour.id}')" title="${this.currentLang === "ar" ? "حذف" : "Delete"}">
              🗑️
            </button>
          </div>
        </div>
        
        <div class="entry-details">
          <div class="detail-item">
            <span class="detail-label">${this.currentLang === "ar" ? "الوقت" : "Time"}</span>
            <span class="detail-value">${hour.startTime} - ${hour.endTime}</span>
          </div>
          
          <div class="detail-item">
            <span class="detail-label">${this.currentLang === "ar" ? "المدة" : "Duration"}</span>
            <span class="detail-value">${hour.hours} ${this.currentLang === "ar" ? "ساعة" : "hours"}</span>
          </div>
          
          <div class="detail-item">
            <span class="detail-label">${this.currentLang === "ar" ? "الأجر" : "Earnings"}</span>
            <span class="detail-value highlight">${earnings.toLocaleString()} ${this.data.settings?.currency || "SYP"}</span>
          </div>
        </div>
        
        ${
          hour.notes
            ? `
          <div class="entry-notes">
            <strong>${this.currentLang === "ar" ? "ملاحظات:" : "Notes:"}</strong> ${hour.notes}
          </div>
        `
            : ""
        }
      </div>
    `
  }

  showAddHoursModal() {
    this.currentEditingHours = null
    document.getElementById("hours-modal-title").textContent =
      this.currentLang === "ar" ? "إضافة ساعات جديدة" : "Add New Hours"
    document.getElementById("hours-form").reset()
    document.getElementById("hours-date").value = new Date().toISOString().split("T")[0]
    document.getElementById("hours-modal").classList.remove("hidden")
    this.setupHoursFormListeners()
  }

  editHours(hoursId) {
    const hours = this.data.hours.find((h) => h.id === hoursId)
    if (!hours) return

    this.currentEditingHours = hoursId
    document.getElementById("hours-modal-title").textContent =
      this.currentLang === "ar" ? "تعديل الساعات" : "Edit Hours"

    document.getElementById("hours-institute").value = hours.instituteId
    document.getElementById("hours-date").value = hours.date
    document.getElementById("start-time").value = hours.startTime
    document.getElementById("end-time").value = hours.endTime
    document.getElementById("total-hours").value = hours.hours
    document.getElementById("session-notes").value = hours.notes || ""

    document.getElementById("hours-modal").classList.remove("hidden")
    this.setupHoursFormListeners()
    this.updateEarningsPreview()
  }

  setupHoursFormListeners() {
    const startTimeInput = document.getElementById("start-time")
    const endTimeInput = document.getElementById("end-time")
    const totalHoursInput = document.getElementById("total-hours")
    const instituteSelect = document.getElementById("hours-institute")

    // Calculate hours when time changes
    const calculateHours = () => {
      const startTime = startTimeInput.value
      const endTime = endTimeInput.value

      if (startTime && endTime) {
        const start = new Date(`2000-01-01T${startTime}:00`)
        const end = new Date(`2000-01-01T${endTime}:00`)

        if (end > start) {
          const diffMs = end - start
          const diffHours = diffMs / (1000 * 60 * 60)
          totalHoursInput.value = diffHours.toFixed(1)
          this.updateEarningsPreview()
        }
      }
    }

    startTimeInput.addEventListener("change", calculateHours)
    endTimeInput.addEventListener("change", calculateHours)
    totalHoursInput.addEventListener("input", () => this.updateEarningsPreview())
    instituteSelect.addEventListener("change", () => this.updateEarningsPreview())

    // Form submission
    document.getElementById("hours-form").onsubmit = (e) => {
      e.preventDefault()
      this.saveHours()
    }
  }

  updateEarningsPreview() {
    const instituteId = document.getElementById("hours-institute").value
    const hours = Number.parseFloat(document.getElementById("total-hours").value) || 0

    if (instituteId && hours > 0) {
      const institute = this.data.institutes.find((inst) => inst.id === instituteId)
      if (institute) {
        const earnings = hours * institute.hourlyRate
        document.getElementById("earnings-preview").textContent =
          `${earnings.toLocaleString()} ${this.data.settings?.currency || "SYP"}`
      }
    } else {
      document.getElementById("earnings-preview").textContent = `0 ${this.data.settings?.currency || "SYP"}`
    }
  }

  saveHours() {
    const formData = {
      instituteId: document.getElementById("hours-institute").value,
      date: document.getElementById("hours-date").value,
      startTime: document.getElementById("start-time").value,
      endTime: document.getElementById("end-time").value,
      hours: Number.parseFloat(document.getElementById("total-hours").value),
      notes: document.getElementById("session-notes").value.trim(),
    }

    if (!formData.instituteId || !formData.date || !formData.startTime || !formData.endTime || !formData.hours) {
      alert(this.currentLang === "ar" ? "يرجى ملء جميع الحقول المطلوبة" : "Please fill all required fields")
      return
    }

    if (formData.hours <= 0 || formData.hours > 12) {
      alert(
        this.currentLang === "ar" ? "عدد الساعات يجب أن يكون بين 0.5 و 12 ساعة" : "Hours must be between 0.5 and 12",
      )
      return
    }

    if (this.currentEditingHours) {
      const index = this.data.hours.findIndex((h) => h.id === this.currentEditingHours)
      if (index !== -1) {
        this.data.hours[index] = {
          ...this.data.hours[index],
          ...formData,
          updatedAt: new Date().toISOString(),
        }
      }
    } else {
      const newHours = {
        id: Date.now().toString(),
        ...formData,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }
      this.data.hours.push(newHours)
    }

    this.saveData()
    this.hideHoursModal()
    this.navigateTo("hours")
  }

  deleteHours(hoursId) {
    const hours = this.data.hours.find((h) => h.id === hoursId)
    if (!hours) return

    const institute = this.data.institutes.find((inst) => inst.id === hours.instituteId)
    const confirmMessage =
      this.currentLang === "ar"
        ? `هل أنت متأكد من حذف سجل الساعات لـ ${institute?.name || "المعهد"} بتاريخ ${hours.date}؟`
        : `Are you sure you want to delete the hours record for ${institute?.name || "Institute"} on ${hours.date}?`

    if (confirm(confirmMessage)) {
      this.data.hours = this.data.hours.filter((h) => h.id !== hoursId)
      this.saveData()
      this.navigateTo("hours")
    }
  }

  hideHoursModal() {
    document.getElementById("hours-modal").classList.add("hidden")
    this.currentEditingHours = null
  }

  calculateTotalHours(hours) {
    return hours.reduce((total, hour) => total + hour.hours, 0).toFixed(1)
  }

  calculateTotalEarnings(hours) {
    return hours.reduce((total, hour) => {
      const institute = this.data.institutes.find((inst) => inst.id === hour.instituteId)
      return total + (institute ? hour.hours * institute.hourlyRate : 0)
    }, 0)
  }

  calculateWorkingDays(hours) {
    const uniqueDates = [...new Set(hours.map((hour) => hour.date))]
    return uniqueDates.length
  }

  renderReports() {
    const institutes = this.data.institutes || []
    const hours = this.data.hours || []

    const currentYear = new Date().getFullYear()
    const currentMonth = new Date().toISOString().slice(0, 7)

    // Calculate statistics
    const stats = this.calculateReportStats(hours, institutes)

    return `
      <div class="reports-page">
        <div class="page-header">
          <h2>${this.currentLang === "ar" ? "التقارير والإحصائيات" : "Reports & Analytics"}</h2>
          <div class="report-controls">
            <select id="report-period" onchange="app.updateReportPeriod()">
              <option value="current-month">${this.currentLang === "ar" ? "الشهر الحالي" : "Current Month"}</option>
              <option value="current-year">${this.currentLang === "ar" ? "السنة الحالية" : "Current Year"}</option>
              <option value="custom">${this.currentLang === "ar" ? "فترة مخصصة" : "Custom Period"}</option>
            </select>
            <button class="btn" onclick="app.exportReport()">
              📊 ${this.currentLang === "ar" ? "تصدير التقرير" : "Export Report"}
            </button>
          </div>
        </div>

        <div class="reports-overview">
          <div class="overview-cards">
            <div class="overview-card">
              <div class="card-icon">⏱️</div>
              <div class="card-info">
                <h3>${stats.totalHours}</h3>
                <p>${this.currentLang === "ar" ? "إجمالي الساعات" : "Total Hours"}</p>
              </div>
            </div>
            
            <div class="overview-card">
              <div class="card-icon">💰</div>
              <div class="card-info">
                <h3>${stats.totalEarnings.toLocaleString()}</h3>
                <p>${this.currentLang === "ar" ? "إجمالي الأرباح" : "Total Earnings"}</p>
              </div>
            </div>
            
            <div class="overview-card">
              <div class="card-icon">🏛️</div>
              <div class="card-info">
                <h3>${stats.officialEarnings.toLocaleString()}</h3>
                <p>${this.currentLang === "ar" ? "أرباح المعاهد الرسمية" : "Official Institutes"}</p>
              </div>
            </div>
            
            <div class="overview-card">
              <div class="card-icon">🏫</div>
              <div class="card-info">
                <h3>${stats.privateEarnings.toLocaleString()}</h3>
                <p>${this.currentLang === "ar" ? "أرباح المعاهد الخاصة" : "Private Institutes"}</p>
              </div>
            </div>
          </div>
        </div>

        <div class="reports-content">
          <div class="report-section">
            <h3>${this.currentLang === "ar" ? "توزيع الأرباح حسب نوع المعهد" : "Earnings Distribution by Institute Type"}</h3>
            <div class="chart-container">
              <canvas id="earnings-chart" width="400" height="200"></canvas>
            </div>
          </div>

          <div class="report-section">
            <h3>${this.currentLang === "ar" ? "المعاهد الخاصة - التقرير الشهري" : "Private Institutes - Monthly Report"}</h3>
            <div class="institutes-report">
              ${this.renderPrivateInstitutesReport(stats.privateInstitutes)}
            </div>
          </div>

          <div class="report-section">
            <h3>${this.currentLang === "ar" ? "المعاهد الرسمية - التقرير السنوي" : "Official Institutes - Annual Report"}</h3>
            <div class="institutes-report">
              ${this.renderOfficialInstitutesReport(stats.officialInstitutes)}
            </div>
          </div>

          <div class="report-section">
            <h3>${this.currentLang === "ar" ? "الأداء الشهري" : "Monthly Performance"}</h3>
            <div class="chart-container">
              <canvas id="monthly-chart" width="400" height="200"></canvas>
            </div>
          </div>

          <div class="report-section">
            <h3>${this.currentLang === "ar" ? "تفاصيل الساعات" : "Hours Breakdown"}</h3>
            <div class="hours-breakdown">
              ${this.renderHoursBreakdown(stats)}
            </div>
          </div>
        </div>
      </div>
    `
  }

  calculateReportStats(hours, institutes) {
    const currentMonth = new Date().toISOString().slice(0, 7)
    const currentYear = new Date().getFullYear()

    // Filter hours for current month
    const monthlyHours = hours.filter((hour) => hour.date.startsWith(currentMonth))

    // Filter hours for current year
    const yearlyHours = hours.filter((hour) => hour.date.startsWith(currentYear.toString()))

    // Calculate totals
    let totalHours = 0
    let totalEarnings = 0
    let officialEarnings = 0
    let privateEarnings = 0

    const privateInstitutes = []
    const officialInstitutes = []

    institutes.forEach((institute) => {
      const instituteHours = monthlyHours.filter((hour) => hour.instituteId === institute.id)
      const instituteYearlyHours = yearlyHours.filter((hour) => hour.instituteId === institute.id)

      const monthlyHoursCount = instituteHours.reduce((sum, hour) => sum + hour.hours, 0)
      const yearlyHoursCount = instituteYearlyHours.reduce((sum, hour) => sum + hour.hours, 0)
      const monthlyEarnings = monthlyHoursCount * institute.hourlyRate
      const yearlyEarnings = yearlyHoursCount * institute.hourlyRate

      totalHours += monthlyHoursCount
      totalEarnings += monthlyEarnings

      const instituteData = {
        ...institute,
        monthlyHours: monthlyHoursCount,
        yearlyHours: yearlyHoursCount,
        monthlyEarnings,
        yearlyEarnings,
      }

      if (institute.type === "official") {
        officialEarnings += monthlyEarnings
        officialInstitutes.push(instituteData)
      } else {
        privateEarnings += monthlyEarnings
        privateInstitutes.push(instituteData)
      }
    })

    return {
      totalHours: totalHours.toFixed(1),
      totalEarnings,
      officialEarnings,
      privateEarnings,
      privateInstitutes,
      officialInstitutes,
      monthlyHours,
      yearlyHours,
    }
  }

  renderPrivateInstitutesReport(privateInstitutes) {
    if (privateInstitutes.length === 0) {
      return `
        <div class="empty-report">
          <p>${this.currentLang === "ar" ? "لا توجد معاهد خاصة" : "No private institutes"}</p>
        </div>
      `
    }

    return `
      <div class="report-table">
        <table>
          <thead>
            <tr>
              <th>${this.currentLang === "ar" ? "المعهد" : "Institute"}</th>
              <th>${this.currentLang === "ar" ? "الساعات الشهرية" : "Monthly Hours"}</th>
              <th>${this.currentLang === "ar" ? "أجر الساعة" : "Hourly Rate"}</th>
              <th>${this.currentLang === "ar" ? "المبلغ الشهري" : "Monthly Amount"}</th>
              <th>${this.currentLang === "ar" ? "النسبة" : "Percentage"}</th>
            </tr>
          </thead>
          <tbody>
            ${privateInstitutes
              .map((institute) => {
                const totalPrivateEarnings = privateInstitutes.reduce((sum, inst) => sum + inst.monthlyEarnings, 0)
                const percentage =
                  totalPrivateEarnings > 0 ? ((institute.monthlyEarnings / totalPrivateEarnings) * 100).toFixed(1) : 0

                return `
                <tr>
                  <td>
                    <div class="institute-cell">
                      <span class="institute-icon">🏫</span>
                      <span class="institute-name">${institute.name}</span>
                    </div>
                  </td>
                  <td>${institute.monthlyHours}</td>
                  <td>${institute.hourlyRate.toLocaleString()} ${this.data.settings?.currency || "SYP"}</td>
                  <td class="earnings-cell">${institute.monthlyEarnings.toLocaleString()} ${this.data.settings?.currency || "SYP"}</td>
                  <td>
                    <div class="percentage-cell">
                      <span class="percentage-bar" style="width: ${percentage}%"></span>
                      <span class="percentage-text">${percentage}%</span>
                    </div>
                  </td>
                </tr>
              `
              })
              .join("")}
          </tbody>
          <tfoot>
            <tr class="total-row">
              <td><strong>${this.currentLang === "ar" ? "الإجمالي" : "Total"}</strong></td>
              <td><strong>${privateInstitutes.reduce((sum, inst) => sum + inst.monthlyHours, 0)}</strong></td>
              <td>-</td>
              <td class="earnings-cell"><strong>${privateInstitutes.reduce((sum, inst) => sum + inst.monthlyEarnings, 0).toLocaleString()} ${this.data.settings?.currency || "SYP"}</strong></td>
              <td><strong>100%</strong></td>
            </tr>
          </tfoot>
        </table>
      </div>
    `
  }

  renderOfficialInstitutesReport(officialInstitutes) {
    if (officialInstitutes.length === 0) {
      return `
        <div class="empty-report">
          <p>${this.currentLang === "ar" ? "لا توجد معاهد رسمية" : "No official institutes"}</p>
        </div>
      `
    }

    return `
      <div class="report-table">
        <table>
          <thead>
            <tr>
              <th>${this.currentLang === "ar" ? "المعهد" : "Institute"}</th>
              <th>${this.currentLang === "ar" ? "الساعات السنوية" : "Annual Hours"}</th>
              <th>${this.currentLang === "ar" ? "أجر الساعة" : "Hourly Rate"}</th>
              <th>${this.currentLang === "ar" ? "المبلغ السنوي" : "Annual Amount"}</th>
              <th>${this.currentLang === "ar" ? "النسبة" : "Percentage"}</th>
            </tr>
          </thead>
          <tbody>
            ${officialInstitutes
              .map((institute) => {
                const totalOfficialEarnings = officialInstitutes.reduce((sum, inst) => sum + inst.yearlyEarnings, 0)
                const percentage =
                  totalOfficialEarnings > 0 ? ((institute.yearlyEarnings / totalOfficialEarnings) * 100).toFixed(1) : 0

                return `
                <tr>
                  <td>
                    <div class="institute-cell">
                      <span class="institute-icon">🏛️</span>
                      <span class="institute-name">${institute.name}</span>
                    </div>
                  </td>
                  <td>${institute.yearlyHours}</td>
                  <td>${institute.hourlyRate.toLocaleString()} ${this.data.settings?.currency || "SYP"}</td>
                  <td class="earnings-cell">${institute.yearlyEarnings.toLocaleString()} ${this.data.settings?.currency || "SYP"}</td>
                  <td>
                    <div class="percentage-cell">
                      <span class="percentage-bar official" style="width: ${percentage}%"></span>
                      <span class="percentage-text">${percentage}%</span>
                    </div>
                  </td>
                </tr>
              `
              })
              .join("")}
          </tbody>
          <tfoot>
            <tr class="total-row">
              <td><strong>${this.currentLang === "ar" ? "الإجمالي" : "Total"}</strong></td>
              <td><strong>${officialInstitutes.reduce((sum, inst) => sum + inst.yearlyHours, 0)}</strong></td>
              <td>-</td>
              <td class="earnings-cell"><strong>${officialInstitutes.reduce((sum, inst) => sum + inst.yearlyEarnings, 0).toLocaleString()} ${this.data.settings?.currency || "SYP"}</strong></td>
              <td><strong>100%</strong></td>
            </tr>
          </tfoot>
        </table>
      </div>
    `
  }

  renderHoursBreakdown(stats) {
    const workingDays = [...new Set(stats.monthlyHours.map((hour) => hour.date))].length
    const averageHoursPerDay = workingDays > 0 ? (Number.parseFloat(stats.totalHours) / workingDays).toFixed(1) : 0
    const averageEarningsPerDay = workingDays > 0 ? (stats.totalEarnings / workingDays).toFixed(0) : 0

    return `
      <div class="breakdown-grid">
        <div class="breakdown-item">
          <div class="breakdown-icon">📅</div>
          <div class="breakdown-info">
            <h4>${workingDays}</h4>
            <p>${this.currentLang === "ar" ? "أيام العمل" : "Working Days"}</p>
          </div>
        </div>
        
        <div class="breakdown-item">
          <div class="breakdown-icon">⏰</div>
          <div class="breakdown-info">
            <h4>${averageHoursPerDay}</h4>
            <p>${this.currentLang === "ar" ? "متوسط الساعات/يوم" : "Avg Hours/Day"}</p>
          </div>
        </div>
        
        <div class="breakdown-item">
          <div class="breakdown-icon">💵</div>
          <div class="breakdown-info">
            <h4>${Number.parseFloat(averageEarningsPerDay).toLocaleString()}</h4>
            <p>${this.currentLang === "ar" ? "متوسط الأرباح/يوم" : "Avg Earnings/Day"}</p>
          </div>
        </div>
        
        <div class="breakdown-item">
          <div class="breakdown-icon">📈</div>
          <div class="breakdown-info">
            <h4>${stats.privateInstitutes.length + stats.officialInstitutes.length}</h4>
            <p>${this.currentLang === "ar" ? "المعاهد النشطة" : "Active Institutes"}</p>
          </div>
        </div>
      </div>
    `
  }

  updateReportPeriod() {
    // This would update the report based on selected period
    // For now, just re-render the reports page
    this.navigateTo("reports")
  }

  exportReport() {
    // Create a simple text report for export
    const stats = this.calculateReportStats(this.data.hours, this.data.institutes)
    const currentMonth = new Date().toLocaleDateString(this.currentLang === "ar" ? "ar-SA" : "en-US", {
      year: "numeric",
      month: "long",
    })

    let reportText = `${this.currentLang === "ar" ? "تقرير ساعاتي -" : "My Hours Report -"} ${currentMonth}\n`
    reportText += `${"=".repeat(50)}\n\n`

    reportText += `${this.currentLang === "ar" ? "الملخص العام:" : "General Summary:"}\n`
    reportText += `${this.currentLang === "ar" ? "إجمالي الساعات:" : "Total Hours:"} ${stats.totalHours}\n`
    reportText += `${this.currentLang === "ar" ? "إجمالي الأرباح:" : "Total Earnings:"} ${stats.totalEarnings.toLocaleString()} ${this.data.settings?.currency || "SYP"}\n\n`

    if (stats.privateInstitutes.length > 0) {
      reportText += `${this.currentLang === "ar" ? "المعاهد الخاصة:" : "Private Institutes:"}\n`
      stats.privateInstitutes.forEach((institute) => {
        reportText += `- ${institute.name}: ${institute.monthlyHours} ${this.currentLang === "ar" ? "ساعة" : "hours"} - ${institute.monthlyEarnings.toLocaleString()} ${this.data.settings?.currency || "SYP"}\n`
      })
      reportText += "\n"
    }

    if (stats.officialInstitutes.length > 0) {
      reportText += `${this.currentLang === "ar" ? "المعاهد الرسمية:" : "Official Institutes:"}\n`
      stats.officialInstitutes.forEach((institute) => {
        reportText += `- ${institute.name}: ${institute.yearlyHours} ${this.currentLang === "ar" ? "ساعة سنوياً" : "hours annually"} - ${institute.yearlyEarnings.toLocaleString()} ${this.data.settings?.currency || "SYP"}\n`
      })
    }

    // Create and download the report
    const blob = new Blob([reportText], { type: "text/plain;charset=utf-8" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `hours-report-${new Date().toISOString().slice(0, 7)}.txt`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  renderSettings() {
    const settings = this.data.settings || {}
    const currentVersion = "1.0.0"
    const lastBackup =
      localStorage.getItem("last-backup") || this.currentLang === "ar"
        ? "لم يتم إنشاء نسخة احتياطية"
        : "No backup created"

    return `
      <div class="settings-page">
        <div class="page-header">
          <h2>${this.currentLang === "ar" ? "الإعدادات" : "Settings"}</h2>
        </div>

        <div class="settings-content">
           Theme Settings 
          <div class="settings-section">
            <h3 class="section-title">
              🎨 ${this.currentLang === "ar" ? "المظهر والثيم" : "Appearance & Theme"}
            </h3>
            <div class="settings-group">
              <div class="setting-item">
                <div class="setting-info">
                  <label class="setting-label">${this.currentLang === "ar" ? "الوضع الليلي" : "Dark Mode"}</label>
                  <p class="setting-description">${this.currentLang === "ar" ? "تفعيل الوضع الليلي لحماية العينين" : "Enable dark mode for better eye comfort"}</p>
                </div>
                <div class="setting-control">
                  <label class="toggle-switch">
                    <input type="checkbox" id="dark-mode-toggle" ${this.currentTheme === "dark" ? "checked" : ""} onchange="app.toggleThemeFromSettings()">
                    <span class="toggle-slider"></span>
                  </label>
                </div>
              </div>

              <div class="setting-item">
                <div class="setting-info">
                  <label class="setting-label">${this.currentLang === "ar" ? "اللغة" : "Language"}</label>
                  <p class="setting-description">${this.currentLang === "ar" ? "اختر لغة التطبيق" : "Choose app language"}</p>
                </div>
                <div class="setting-control">
                  <select id="language-select" onchange="app.changeLanguageFromSettings()" class="setting-select">
                    <option value="ar" ${this.currentLang === "ar" ? "selected" : ""}>العربية</option>
                    <option value="en" ${this.currentLang === "en" ? "selected" : ""}>English</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

           Currency Settings 
          <div class="settings-section">
            <h3 class="section-title">
              💰 ${this.currentLang === "ar" ? "إعدادات العملة" : "Currency Settings"}
            </h3>
            <div class="settings-group">
              <div class="setting-item">
                <div class="setting-info">
                  <label class="setting-label">${this.currentLang === "ar" ? "العملة الافتراضية" : "Default Currency"}</label>
                  <p class="setting-description">${this.currentLang === "ar" ? "العملة المستخدمة في عرض المبالغ" : "Currency used for displaying amounts"}</p>
                </div>
                <div class="setting-control">
                  <select id="currency-select" onchange="app.updateCurrency()" class="setting-select">
                    <option value="SYP" ${settings.currency === "SYP" ? "selected" : ""}>الليرة السورية (SYP)</option>
                    <option value="USD" ${settings.currency === "USD" ? "selected" : ""}>الدولار الأمريكي (USD)</option>
                    <option value="EUR" ${settings.currency === "EUR" ? "selected" : ""}>اليورو (EUR)</option>
                    <option value="TRY" ${settings.currency === "TRY" ? "selected" : ""}>الليرة التركية (TRY)</option>
                    <option value="SAR" ${settings.currency === "SAR" ? "selected" : ""}>الريال السعودي (SAR)</option>
                  </select>
                </div>
              </div>

              <div class="setting-item">
                <div class="setting-info">
                  <label class="setting-label">${this.currentLang === "ar" ? "أجر الساعة الافتراضي" : "Default Hourly Rate"}</label>
                  <p class="setting-description">${this.currentLang === "ar" ? "المبلغ الافتراضي عند إضافة معهد جديد" : "Default amount when adding new institute"}</p>
                </div>
                <div class="setting-control">
                  <div class="input-group">
                    <input type="number" id="default-rate" value="${settings.defaultHourlyRate || 20000}" onchange="app.updateDefaultRate()" class="setting-input" min="0" step="1000">
                    <span class="input-suffix">${settings.currency || "SYP"}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

           Notification Settings 
          <div class="settings-section">
            <h3 class="section-title">
              🔔 ${this.currentLang === "ar" ? "إعدادات التنبيهات" : "Notification Settings"}
            </h3>
            <div class="settings-group">
              <div class="setting-item">
                <div class="setting-info">
                  <label class="setting-label">${this.currentLang === "ar" ? "تنبيهات التطبيق" : "App Notifications"}</label>
                  <p class="setting-description">${this.currentLang === "ar" ? "تفعيل التنبيهات للتذكير بالمهام" : "Enable notifications for task reminders"}</p>
                </div>
                <div class="setting-control">
                  <label class="toggle-switch">
                    <input type="checkbox" id="notifications-toggle" ${settings.notifications !== false ? "checked" : ""} onchange="app.toggleNotifications()">
                    <span class="toggle-slider"></span>
                  </label>
                </div>
              </div>

              <div class="setting-item">
                <div class="setting-info">
                  <label class="setting-label">${this.currentLang === "ar" ? "تذكير نهاية الشهر" : "End of Month Reminder"}</label>
                  <p class="setting-description">${this.currentLang === "ar" ? "تذكير بإنشاء تقرير نهاية الشهر" : "Reminder to create end of month report"}</p>
                </div>
                <div class="setting-control">
                  <label class="toggle-switch">
                    <input type="checkbox" id="monthly-reminder-toggle" ${settings.monthlyReminder !== false ? "checked" : ""} onchange="app.toggleMonthlyReminder()">
                    <span class="toggle-slider"></span>
                  </label>
                </div>
              </div>
            </div>
          </div>

           Data Management 
          <div class="settings-section">
            <h3 class="section-title">
              💾 ${this.currentLang === "ar" ? "إدارة البيانات" : "Data Management"}
            </h3>
            <div class="settings-group">
              <div class="setting-item">
                <div class="setting-info">
                  <label class="setting-label">${this.currentLang === "ar" ? "النسخ الاحتياطي" : "Backup Data"}</label>
                  <p class="setting-description">${this.currentLang === "ar" ? "إنشاء نسخة احتياطية من بياناتك" : "Create a backup of your data"}</p>
                  <small class="last-backup">${this.currentLang === "ar" ? "آخر نسخة احتياطية:" : "Last backup:"} ${lastBackup}</small>
                </div>
                <div class="setting-control">
                  <button class="btn btn-secondary" onclick="app.exportData()">
                    📥 ${this.currentLang === "ar" ? "تصدير البيانات" : "Export Data"}
                  </button>
                </div>
              </div>

              <div class="setting-item">
                <div class="setting-info">
                  <label class="setting-label">${this.currentLang === "ar" ? "استيراد البيانات" : "Import Data"}</label>
                  <p class="setting-description">${this.currentLang === "ar" ? "استيراد بيانات من نسخة احتياطية" : "Import data from backup file"}</p>
                </div>
                <div class="setting-control">
                  <input type="file" id="import-file" accept=".json" style="display: none;" onchange="app.importData(event)">
                  <button class="btn btn-secondary" onclick="document.getElementById('import-file').click()">
                    📤 ${this.currentLang === "ar" ? "استيراد البيانات" : "Import Data"}
                  </button>
                </div>
              </div>

              <div class="setting-item danger-zone">
                <div class="setting-info">
                  <label class="setting-label danger">${this.currentLang === "ar" ? "حذف جميع البيانات" : "Delete All Data"}</label>
                  <p class="setting-description">${this.currentLang === "ar" ? "حذف جميع البيانات نهائياً (لا يمكن التراجع)" : "Permanently delete all data (cannot be undone)"}</p>
                </div>
                <div class="setting-control">
                  <button class="btn btn-danger" onclick="app.confirmDeleteAllData()">
                    🗑️ ${this.currentLang === "ar" ? "حذف البيانات" : "Delete Data"}
                  </button>
                </div>
              </div>
            </div>
          </div>

           App Information 
          <div class="settings-section">
            <h3 class="section-title">
              ℹ️ ${this.currentLang === "ar" ? "معلومات التطبيق" : "App Information"}
            </h3>
            <div class="settings-group">
              <div class="info-grid">
                <div class="info-item">
                  <span class="info-label">${this.currentLang === "ar" ? "الإصدار" : "Version"}</span>
                  <span class="info-value">${currentVersion}</span>
                </div>
                
                <div class="info-item">
                  <span class="info-label">${this.currentLang === "ar" ? "عدد المعاهد" : "Institutes"}</span>
                  <span class="info-value">${this.data.institutes?.length || 0}</span>
                </div>
                
                <div class="info-item">
                  <span class="info-label">${this.currentLang === "ar" ? "سجلات الساعات" : "Hours Records"}</span>
                  <span class="info-value">${this.data.hours?.length || 0}</span>
                </div>
                
                <div class="info-item">
                  <span class="info-label">${this.currentLang === "ar" ? "حجم البيانات" : "Data Size"}</span>
                  <span class="info-value">${this.calculateDataSize()}</span>
                </div>
              </div>

              <div class="app-credits">
                <p class="credits-text">
                  ${this.currentLang === "ar" ? "تطبيق ساعاتي - تطبيق ويب تقدمي لتتبع ساعات التدريس" : "My Hours - Progressive Web App for tracking teaching hours"}
                </p>
                <p class="credits-text">
                  ${this.currentLang === "ar" ? "مطور بواسطة v0 من Vercel" : "Built with v0 by Vercel"}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    `
  }

  toggleThemeFromSettings() {
    this.toggleTheme()
  }

  changeLanguageFromSettings() {
    const newLang = document.getElementById("language-select").value
    if (newLang !== this.currentLang) {
      this.currentLang = newLang
      this.applyLanguage()
      localStorage.setItem("app-language", this.currentLang)
      // Re-render settings page to update text
      this.navigateTo("settings")
    }
  }

  updateCurrency() {
    const newCurrency = document.getElementById("currency-select").value
    this.data.settings = this.data.settings || {}
    this.data.settings.currency = newCurrency
    this.saveData()

    // Update the default rate input suffix
    const suffix = document.querySelector(".input-suffix")
    if (suffix) {
      suffix.textContent = newCurrency
    }

    // Show success message
    this.showToast(this.currentLang === "ar" ? "تم تحديث العملة بنجاح" : "Currency updated successfully", "success")
  }

  updateDefaultRate() {
    const newRate = Number.parseInt(document.getElementById("default-rate").value)
    if (newRate >= 0) {
      this.data.settings = this.data.settings || {}
      this.data.settings.defaultHourlyRate = newRate
      this.saveData()

      this.showToast(
        this.currentLang === "ar" ? "تم تحديث أجر الساعة الافتراضي" : "Default hourly rate updated",
        "success",
      )
    }
  }

  toggleNotifications() {
    const enabled = document.getElementById("notifications-toggle").checked
    this.data.settings = this.data.settings || {}
    this.data.settings.notifications = enabled
    this.saveData()

    this.showToast(
      enabled
        ? this.currentLang === "ar"
          ? "تم تفعيل التنبيهات"
          : "Notifications enabled"
        : this.currentLang === "ar"
          ? "تم إيقاف التنبيهات"
          : "Notifications disabled",
      "success",
    )
  }

  toggleMonthlyReminder() {
    const enabled = document.getElementById("monthly-reminder-toggle").checked
    this.data.settings = this.data.settings || {}
    this.data.settings.monthlyReminder = enabled
    this.saveData()

    this.showToast(
      enabled
        ? this.currentLang === "ar"
          ? "تم تفعيل تذكير نهاية الشهر"
          : "Monthly reminder enabled"
        : this.currentLang === "ar"
          ? "تم إيقاف تذكير نهاية الشهر"
          : "Monthly reminder disabled",
      "success",
    )
  }

  exportData() {
    const dataToExport = {
      ...this.data,
      exportDate: new Date().toISOString(),
      appVersion: "1.0.0",
    }

    const dataStr = JSON.stringify(dataToExport, null, 2)
    const blob = new Blob([dataStr], { type: "application/json" })
    const url = URL.createObjectURL(blob)

    const a = document.createElement("a")
    a.href = url
    a.download = `my-hours-backup-${new Date().toISOString().slice(0, 10)}.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)

    // Update last backup time
    localStorage.setItem("last-backup", new Date().toLocaleString(this.currentLang === "ar" ? "ar-SA" : "en-US"))

    this.showToast(this.currentLang === "ar" ? "تم تصدير البيانات بنجاح" : "Data exported successfully", "success")
  }

  importData(event) {
    const file = event.target.files[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const importedData = JSON.parse(e.target.result)

        // Validate data structure
        if (!importedData.institutes || !importedData.hours || !importedData.settings) {
          throw new Error("Invalid data format")
        }

        // Confirm import
        const confirmMessage =
          this.currentLang === "ar"
            ? "هل أنت متأكد من استيراد البيانات؟ سيتم استبدال البيانات الحالية."
            : "Are you sure you want to import data? Current data will be replaced."

        if (confirm(confirmMessage)) {
          this.data = {
            institutes: importedData.institutes || [],
            hours: importedData.hours || [],
            settings: importedData.settings || {},
          }

          this.saveData()

          this.showToast(
            this.currentLang === "ar" ? "تم استيراد البيانات بنجاح" : "Data imported successfully",
            "success",
          )

          // Refresh the page
          setTimeout(() => {
            location.reload()
          }, 1500)
        }
      } catch (error) {
        this.showToast(this.currentLang === "ar" ? "خطأ في استيراد البيانات" : "Error importing data", "error")
      }
    }

    reader.readAsText(file)
    // Reset file input
    event.target.value = ""
  }

  confirmDeleteAllData() {
    const confirmMessage =
      this.currentLang === "ar"
        ? "هل أنت متأكد من حذف جميع البيانات؟ هذا الإجراء لا يمكن التراجع عنه!"
        : "Are you sure you want to delete all data? This action cannot be undone!"

    if (confirm(confirmMessage)) {
      const doubleConfirm =
        this.currentLang === "ar"
          ? "تأكيد أخير: سيتم حذف جميع المعاهد وسجلات الساعات والإعدادات. هل تريد المتابعة؟"
          : "Final confirmation: All institutes, hours records, and settings will be deleted. Do you want to continue?"

      if (confirm(doubleConfirm)) {
        // Reset data
        this.data = {
          institutes: [],
          hours: [],
          settings: {
            currency: "SYP",
            defaultHourlyRate: 20000,
          },
        }

        this.saveData()
        localStorage.removeItem("last-backup")

        this.showToast(this.currentLang === "ar" ? "تم حذف جميع البيانات" : "All data deleted", "success")

        // Navigate to dashboard
        setTimeout(() => {
          this.navigateTo("dashboard")
        }, 1500)
      }
    }
  }

  calculateDataSize() {
    const dataStr = JSON.stringify(this.data)
    const sizeInBytes = new Blob([dataStr]).size

    if (sizeInBytes < 1024) {
      return `${sizeInBytes} B`
    } else if (sizeInBytes < 1024 * 1024) {
      return `${(sizeInBytes / 1024).toFixed(1)} KB`
    } else {
      return `${(sizeInBytes / (1024 * 1024)).toFixed(1)} MB`
    }
  }

  showToast(message, type = "info") {
    // Create toast element
    const toast = document.createElement("div")
    toast.className = `toast toast-${type}`
    toast.textContent = message

    // Add to page
    document.body.appendChild(toast)

    // Show toast
    setTimeout(() => {
      toast.classList.add("show")
    }, 100)

    // Hide and remove toast
    setTimeout(() => {
      toast.classList.remove("show")
      setTimeout(() => {
        document.body.removeChild(toast)
      }, 300)
    }, 3000)
  }

  calculateMonthlyStats() {
    return {
      totalHours: 120,
      totalAmount: 2400000,
      activeInstitutes: 3,
    }
  }

  loadData() {
    const savedData = localStorage.getItem("teacher-app-data")
    return savedData
      ? JSON.parse(savedData)
      : {
          institutes: [],
          hours: [],
          settings: {
            currency: "SYP",
            defaultHourlyRate: 20000,
          },
        }
  }

  saveData() {
    localStorage.setItem("teacher-app-data", JSON.stringify(this.data))
  }
}

// Additional CSS for dashboard
const dashboardStyles = `
<style>
.dashboard {
    max-width: 800px;
    margin: 0 auto;
}

.welcome-section {
    text-align: center;
    margin-bottom: 2rem;
}

.welcome-section h2 {
    font-size: 1.8rem;
    color: var(--primary-color);
    margin-bottom: 0.5rem;
}

.stats-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 1rem;
    margin-bottom: 2rem;
}

.stat-card {
    display: flex;
    align-items: center;
    gap: 1rem;
    padding: 1.5rem;
}

.stat-icon {
    font-size: 2rem;
    background: linear-gradient(135deg, var(--primary-color), var(--secondary-color));
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
}

.stat-info h3 {
    font-size: 1.5rem;
    font-weight: bold;
    color: var(--text-primary);
    margin-bottom: 0.25rem;
}

.stat-info p {
    color: var(--text-secondary);
    font-size: 0.9rem;
}

.quick-actions h3 {
    margin-bottom: 1rem;
    color: var(--text-primary);
}

.action-buttons {
    display: flex;
    flex-wrap: wrap;
    gap: 1rem;
}

.action-buttons .btn {
    flex: 1;
    min-width: 200px;
    justify-content: center;
}

@media (max-width: 768px) {
    .stats-grid {
        grid-template-columns: 1fr;
    }
    
    .action-buttons .btn {
        min-width: 100%;
    }
}

.institutes-page {
    max-width: 800px;
    margin: 0 auto;
}

.page-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 2rem;
}

.page-header h2 {
    font-size: 1.8rem;
    color: var(--primary-color);
}

.institute-section {
    margin-bottom: 2rem;
}

.section-title {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    font-size: 1.5rem;
    color: var(--text-primary);
}

.count {
    font-size: 0.9rem;
    color: var(--text-secondary);
}

.institutes-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 1rem;
}

.institute-card {
    display: flex;
    flex-direction: column;
    gap: 1rem;
    padding: 1.5rem;
}

.institute-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.institute-info {
    display: flex;
    flex-direction: column;
}

.institute-name {
    font-size: 1.2rem;
    font-weight: bold;
    color: var(--text-primary);
}

.institute-type {
    font-size: 0.9rem;
    color: var(--text-secondary);
}

.institute-type.official {
    color: var(--primary-color);
}

.institute-type.private {
    color: var(--secondary-color);
}

.institute-actions {
    display: flex;
    gap: 0.5rem;
}

.action-btn {
    background: none;
    border: none;
    cursor: pointer;
    font-size: 1.2rem;
    color: var(--text-primary);
}

.action-btn.delete {
    color: var(--danger-color);
}

.institute-stats {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
}

.stat-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.stat-label {
    font-size: 0.9rem;
    color: var(--text-secondary);
}

.stat-value {
    font-size: 1rem;
    color: var(--text-primary);
}

.stat-value.highlight {
    color: var(--primary-color);
    font-weight: bold;
}

.institute-contact {
    font-size: 0.9rem;
    color: var(--text-secondary);
}

.modal {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: rgba(0, 0, 0, 0.5);
    display: flex;
    justify-content: center;
    align-items: center;
    z-index: 1000;
}

.modal-content {
    background: white;
    padding: 2rem;
    border-radius: 0.5rem;
    box-shadow: 0 0 10px rgba(0, 0, 0, 0.1);
    width: 90%;
    max-width: 400px;
}

.modal-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 1rem;
}

.modal-header h3 {
    font-size: 1.5rem;
    color: var(--primary-color);
}

.close-btn {
    background: none;
    border: none;
    cursor: pointer;
    font-size: 1.2rem;
    color: var(--text-primary);
}

.modal-body {
    display: flex;
    flex-direction: column;
    gap: 1rem;
}

.form-group {
    display: flex;
    flex-direction: column;
}

.form-group label {
    font-size: 0.9rem;
    color: var(--text-secondary);
    margin-bottom: 0.5rem;
}

.form-group input,
.form-group textarea {
    padding: 0.75rem;
    border: 1px solid var(--border-color);
    border-radius: 0.25rem;
    font-size: 1rem;
}

.input-group {
    display: flex;
    align-items: center;
    gap: 0.5rem;
}

.input-suffix {
    font-size: 1rem;
    color: var(--text-secondary);
}

.form-actions {
    display: flex;
    justify-content: flex-end;
    gap: 0.5rem;
}

.btn {
    padding: 0.75rem 1rem;
    border: none;
    border-radius: 0.25rem;
    background: var(--primary-color);
    color: white;
    font-size: 1rem;
    cursor: pointer;
}

.btn-secondary {
    background: var(--secondary-color);
}

.hidden {
    display: none;
}

@media (max-width: 768px) {
    .institutes-grid {
        grid-template-columns: 1fr;
    }
}

.hours-page {
    max-width: 800px;
    margin: 0 auto;
}

.hours-summary {
    margin-bottom: 2rem;
}

.summary-cards {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 1rem;
}

.summary-card {
    display: flex;
    align-items: center;
    gap: 1rem;
    padding: 1.5rem;
}

.summary-icon {
    font-size: 2rem;
    background: linear-gradient(135deg, var(--primary-color), var(--secondary-color));
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
}

.summary-info h3 {
    font-size: 1.5rem;
    font-weight: bold;
    color: var(--text-primary);
    margin-bottom: 0.25rem;
}

.summary-info p {
    color: var(--text-secondary);
    font-size: 0.9rem;
}

.hours-list {
    margin-bottom: 2rem;
}

.hours-entries {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 1rem;
}

.hour-entry {
    display: flex;
    flex-direction: column;
    gap: 1rem;
    padding: 1.5rem;
}

.entry-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.entry-info {
    display: flex;
    flex-direction: column;
}

.institute-name {
    font-size: 1.2rem;
    font-weight: bold;
    color: var(--text-primary);
}

.entry-date {
    font-size: 0.9rem;
    color: var(--text-secondary);
}

.entry-actions {
    display: flex;
    gap: 0.5rem;
}

.entry-details {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
}

.detail-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.detail-label {
    font-size: 0.9rem;
    color: var(--text-secondary);
}

.detail-value {
    font-size: 1rem;
    color: var(--text-primary);
}

.detail-value.highlight {
    color: var(--primary-color);
    font-weight: bold;
}

.entry-notes {
    font-size: 0.9rem;
    color: var(--text-secondary);
}

.empty-state,
.empty-hours {
    text-align: center;
    margin-bottom: 2rem;
}

.empty-state h3,
.empty-hours h3 {
    font-size: 1.5rem;
    color: var(--text-primary);
    margin-bottom: 0.5rem;
}

.empty-state p,
.empty-hours p {
    color: var(--text-secondary);
    font-size: 0.9rem;
}

.form-row {
    display: flex;
    gap: 1rem;
}

@media (max-width: 768px) {
    .summary-cards {
        grid-template-columns: 1fr;
    }
    
    .hours-entries {
        grid-template-columns: 1fr;
    }
}

/* Reports Page Styles */
.reports-page {
    max-width: 900px;
    margin: 0 auto;
}

.page-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 2rem;
    flex-wrap: wrap;
    gap: 1rem;
}

.page-header h2 {
    font-size: 1.8rem;
    color: var(--primary-color);
}

.report-controls {
    display: flex;
    gap: 0.5rem;
}

.report-controls select,
.report-controls button {
    padding: 0.75rem 1rem;
    border: 1px solid var(--border-color);
    border-radius: 0.25rem;
    font-size: 1rem;
    cursor: pointer;
}

.report-controls select {
    background-color: var(--background-color);
    color: var(--text-primary);
}

.report-controls button {
    background: var(--primary-color);
    color: white;
    border: none;
}

.reports-overview {
    margin-bottom: 2rem;
}

.overview-cards {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 1rem;
}

.overview-card {
    display: flex;
    align-items: center;
    gap: 1rem;
    padding: 1.5rem;
    background-color: var(--card-background);
    border-radius: 0.5rem;
    box-shadow: 0 2px 4px rgba(0,0,0,0.05);
}

.card-icon {
    font-size: 2rem;
    color: var(--primary-color);
}

.card-info h3 {
    font-size: 1.5rem;
    font-weight: bold;
    color: var(--text-primary);
    margin-bottom: 0.25rem;
}

.card-info p {
    color: var(--text-secondary);
    font-size: 0.9rem;
}

.reports-content {
    display: flex;
    flex-direction: column;
    gap: 2rem;
}

.report-section {
    background-color: var(--card-background);
    padding: 1.5rem;
    border-radius: 0.5rem;
    box-shadow: 0 2px 4px rgba(0,0,0,0.05);
}

.report-section h3 {
    font-size: 1.3rem;
    color: var(--primary-color);
    margin-bottom: 1rem;
    border-bottom: 1px solid var(--border-color);
    padding-bottom: 0.5rem;
}

.chart-container {
    width: 100%;
    max-width: 600px;
    margin: 0 auto;
}

.institutes-report,
.hours-breakdown {
    margin-top: 1rem;
}

.report-table {
    overflow-x: auto;
}

.report-table table {
    width: 100%;
    border-collapse: collapse;
}

.report-table th,
.report-table td {
    padding: 0.75rem;
    text-align: left;
    border-bottom: 1px solid var(--border-color);
}

.report-table th {
    background-color: var(--table-header-bg);
    font-weight: bold;
    color: var(--text-primary);
}

.report-table td.earnings-cell {
    color: var(--primary-color);
    font-weight: bold;
}

.institute-cell {
    display: flex;
    align-items: center;
    gap: 0.5rem;
}

.institute-icon {
    font-size: 1.1rem;
}

.institute-name {
    font-weight: bold;
}

.percentage-cell {
    position: relative;
    height: 20px;
    background-color: #e0e0e0;
    border-radius: 5px;
    overflow: hidden;
}

.percentage-bar {
    position: absolute;
    top: 0;
    left: 0;
    height: 100%;
    background-color: var(--primary-color);
    border-radius: 5px;
}

.percentage-bar.official {
    background-color: var(--secondary-color);
}

.percentage-text {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    color: white;
    font-size: 0.8rem;
    font-weight: bold;
    text-shadow: 1px 1px 2px rgba(0,0,0,0.3);
}

.total-row td {
    font-weight: bold;
    background-color: var(--table-footer-bg);
}

.breakdown-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
    gap: 1rem;
}

.breakdown-item {
    display: flex;
    align-items: center;
    gap: 1rem;
    padding: 1rem;
    background-color: var(--card-background);
    border-radius: 0.5rem;
    box-shadow: 0 2px 4px rgba(0,0,0,0.05);
}

.breakdown-icon {
    font-size: 1.8rem;
    color: var(--primary-color);
}

.breakdown-info h4 {
    font-size: 1.3rem;
    font-weight: bold;
    color: var(--text-primary);
    margin-bottom: 0.25rem;
}

.breakdown-info p {
    color: var(--text-secondary);
    font-size: 0.9rem;
}

.empty-report {
    text-align: center;
    padding: 2rem;
    color: var(--text-secondary);
}

/* Settings Page Styles */
.settings-page {
    max-width: 800px;
    margin: 0 auto;
}

.settings-content {
    display: flex;
    flex-direction: column;
    gap: 2rem;
}

.settings-section {
    background-color: var(--card-background);
    padding: 1.5rem;
    border-radius: 0.5rem;
    box-shadow: 0 2px 4px rgba(0,0,0,0.05);
}

.settings-section .section-title {
    font-size: 1.3rem;
    color: var(--primary-color);
    margin-bottom: 1rem;
    border-bottom: 1px solid var(--border-color);
    padding-bottom: 0.5rem;
}

.settings-group {
    display: flex;
    flex-direction: column;
    gap: 1rem;
}

.setting-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 1rem 0;
    border-bottom: 1px solid var(--border-color);
}

.setting-item:last-child {
    border-bottom: none;
}

.setting-info {
    display: flex;
    flex-direction: column;
}

.setting-label {
    font-weight: bold;
    color: var(--text-primary);
}

.setting-description {
    font-size: 0.9rem;
    color: var(--text-secondary);
    margin-top: 0.25rem;
}

.setting-control {
    display: flex;
    align-items: center;
}

.toggle-switch {
    position: relative;
    display: inline-block;
    width: 40px;
    height: 24px;
}

.toggle-switch input {
    opacity: 0;
    width: 0;
    height: 0;
}

.toggle-slider {
    position: absolute;
    cursor: pointer;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background-color: #ccc;
    -webkit-transition: .4s;
    transition: .4s;
    border-radius: 24px;
}

.toggle-slider:before {
    position: absolute;
    content: "";
    height: 16px;
    width: 16px;
    left: 4px;
    bottom: 4px;
    background-color: white;
    -webkit-transition: .4s;
    transition: .4s;
    border-radius: 50%;
}

input:checked + .toggle-slider {
    background-color: var(--primary-color);
}

input:focus + .toggle-slider {
    box-shadow: 0 0 1px var(--primary-color);
}

input:checked + .toggle-slider:before {
    -webkit-transform: translateX(16px);
    -ms-transform: translateX(16px);
    transform: translateX(16px);
}

.setting-select,
.setting-input {
    padding: 0.5rem 0.75rem;
    border: 1px solid var(--border-color);
    border-radius: 0.25rem;
    font-size: 0.9rem;
    background-color: var(--background-color);
    color: var(--text-primary);
}

.setting-input {
    width: 80px;
    text-align: right;
}

.setting-input[type="number"] {
    -moz-appearance: textfield; /* Firefox */
}

.setting-input::-webkit-outer-spin-button,
.setting-input::-webkit-inner-spin-button {
    -webkit-appearance: none;
    margin: 0;
}

.danger {
    color: var(--danger-color);
}

.danger-zone {
    background-color: rgba(255, 0, 0, 0.05);
    border: 1px dashed var(--danger-color);
    padding: 1rem;
    border-radius: 0.5rem;
}

.info-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
    gap: 1rem;
}

.info-item {
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
}

.info-label {
    font-size: 0.9rem;
    color: var(--text-secondary);
    margin-bottom: 0.25rem;
}

.info-value {
    font-size: 1.2rem;
    font-weight: bold;
    color: var(--text-primary);
}

.app-credits {
    margin-top: 1.5rem;
    text-align: center;
    border-top: 1px solid var(--border-color);
    padding-top: 1rem;
}

.credits-text {
    font-size: 0.9rem;
    color: var(--text-secondary);
    margin-bottom: 0.5rem;
}

.credits-text:last-child {
    margin-bottom: 0;
}

/* Toast Styles */
.toast {
    position: fixed;
    bottom: 20px;
    left: 50%;
    transform: translateX(-50%);
    padding: 10px 20px;
    border-radius: 5px;
    color: white;
    font-size: 0.9rem;
    opacity: 0;
    transition: opacity 0.3s ease-in-out;
    z-index: 1001;
    background-color: var(--primary-color); /* Default to primary */
}

.toast.toast-success {
    background-color: #4CAF50; /* Green */
}

.toast.toast-error {
    background-color: #f44336; /* Red */
}

.toast.toast-info {
    background-color: #2196F3; /* Blue */
}

.toast.show {
    opacity: 1;
}

@media (max-width: 768px) {
    .report-table th,
    .report-table td {
        padding: 0.5rem;
    }
    .settings-item {
        flex-direction: column;
        align-items: flex-start;
        gap: 0.5rem;
    }
    .setting-control {
        margin-top: 0.5rem;
    }
    .info-grid {
        grid-template-columns: 1fr;
    }
}
</style>
`

// Initialize app when DOM is loaded
document.addEventListener("DOMContentLoaded", () => {
  document.head.insertAdjacentHTML("beforeend", dashboardStyles)
  window.app = new TeacherApp()
})
