interface StorageData {
  language: "ar" | "en"
  institutes: Institute[]
  timeEntries: TimeEntry[]
  version: string
  lastBackup?: string
}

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

export class TeacherAppStorage {
  private static readonly STORAGE_KEYS = {
    LANGUAGE: "teacherApp_language",
    INSTITUTES: "teacherApp_institutes",
    TIME_ENTRIES: "teacherApp_timeEntries",
    LAST_BACKUP: "teacherApp_lastBackup",
  }

  static saveLanguage(language: "ar" | "en"): void {
    localStorage.setItem(this.STORAGE_KEYS.LANGUAGE, language)
  }

  static getLanguage(): "ar" | "en" | null {
    return localStorage.getItem(this.STORAGE_KEYS.LANGUAGE) as "ar" | "en" | null
  }

  static saveInstitutes(institutes: Institute[]): void {
    localStorage.setItem(this.STORAGE_KEYS.INSTITUTES, JSON.stringify(institutes))
  }

  static getInstitutes(): Institute[] {
    const data = localStorage.getItem(this.STORAGE_KEYS.INSTITUTES)
    return data ? JSON.parse(data) : []
  }

  static saveTimeEntries(entries: TimeEntry[]): void {
    localStorage.setItem(this.STORAGE_KEYS.TIME_ENTRIES, JSON.stringify(entries))
  }

  static getTimeEntries(): TimeEntry[] {
    const data = localStorage.getItem(this.STORAGE_KEYS.TIME_ENTRIES)
    return data ? JSON.parse(data) : []
  }

  static exportAllData(): StorageData {
    return {
      language: this.getLanguage() || "ar",
      institutes: this.getInstitutes(),
      timeEntries: this.getTimeEntries(),
      version: "1.0",
      lastBackup: new Date().toISOString(),
    }
  }

  static importAllData(data: StorageData): boolean {
    try {
      if (data.language) this.saveLanguage(data.language)
      if (data.institutes) this.saveInstitutes(data.institutes)
      if (data.timeEntries) this.saveTimeEntries(data.timeEntries)

      localStorage.setItem(this.STORAGE_KEYS.LAST_BACKUP, new Date().toISOString())
      return true
    } catch (error) {
      console.error("Error importing data:", error)
      return false
    }
  }

  static clearAllData(): void {
    Object.values(this.STORAGE_KEYS).forEach((key) => {
      localStorage.removeItem(key)
    })
  }

  static getStorageSize(): string {
    let total = 0
    Object.values(this.STORAGE_KEYS).forEach((key) => {
      const item = localStorage.getItem(key)
      if (item) total += item.length
    })
    return `${(total / 1024).toFixed(2)} KB`
  }
}
