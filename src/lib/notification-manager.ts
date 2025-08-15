export interface NotificationPermission {
  granted: boolean
  denied: boolean
  default: boolean
}

export class NotificationManager {
  private static instance: NotificationManager
  private scheduledNotifications: Map<string, number> = new Map()

  static getInstance(): NotificationManager {
    if (!NotificationManager.instance) {
      NotificationManager.instance = new NotificationManager()
    }
    return NotificationManager.instance
  }

  async requestPermission(): Promise<NotificationPermission> {
    if (!("Notification" in window)) {
      return { granted: false, denied: true, default: false }
    }

    let permission = Notification.permission

    if (permission === "default") {
      permission = await Notification.requestPermission()
    }

    return {
      granted: permission === "granted",
      denied: permission === "denied",
      default: permission === "default",
    }
  }

  getPermissionStatus(): NotificationPermission {
    if (!("Notification" in window)) {
      return { granted: false, denied: true, default: false }
    }

    const permission = Notification.permission
    return {
      granted: permission === "granted",
      denied: permission === "denied",
      default: permission === "default",
    }
  }

  scheduleHabitReminder(habitId: string, habitName: string, reminderTime: string): void {
    // Clear existing reminder for this habit
    this.clearHabitReminder(habitId)

    const permission = this.getPermissionStatus()
    if (!permission.granted) {
      console.warn("Notifications not permitted, cannot schedule reminder")
      return
    }

    // Parse reminder time (HH:MM format)
    const [hours, minutes] = reminderTime.split(":").map(Number)

    // Calculate next reminder time
    const now = new Date()
    const reminderDate = new Date()
    reminderDate.setHours(hours, minutes, 0, 0)

    // If the time has passed today, schedule for tomorrow
    if (reminderDate <= now) {
      reminderDate.setDate(reminderDate.getDate() + 1)
    }

    const timeUntilReminder = reminderDate.getTime() - now.getTime()

    const timeoutId = window.setTimeout(() => {
      this.showHabitNotification(habitName)
      // Schedule the next day's reminder
      this.scheduleHabitReminder(habitId, habitName, reminderTime)
    }, timeUntilReminder)

    this.scheduledNotifications.set(habitId, timeoutId)
  }

  clearHabitReminder(habitId: string): void {
    const timeoutId = this.scheduledNotifications.get(habitId)
    if (timeoutId) {
      clearTimeout(timeoutId)
      this.scheduledNotifications.delete(habitId)
    }
  }

  clearAllReminders(): void {
    this.scheduledNotifications.forEach((timeoutId) => {
      clearTimeout(timeoutId)
    })
    this.scheduledNotifications.clear()
  }

  private showHabitNotification(habitName: string): void {
    const permission = this.getPermissionStatus()
    if (!permission.granted) return

    const motivationalMessages = [
      "Time to build your streak!",
      "Keep up the great work!",
      "Your future self will thank you!",
      "Small steps, big results!",
      "You've got this!",
      "Consistency is key!",
    ]

    const randomMessage = motivationalMessages[Math.floor(Math.random() * motivationalMessages.length)]

    new Notification(`${habitName} Reminder`, {
      body: randomMessage,
      icon: "/favicon.ico",
      badge: "/favicon.ico",
      tag: `habit-${habitName}`,
      requireInteraction: false,
      silent: false,
    })
  }

  // Schedule all habit reminders
  scheduleAllHabitReminders(habits: Array<{ id: string; name: string; reminderTime?: string }>): void {
    habits.forEach((habit) => {
      if (habit.reminderTime) {
        this.scheduleHabitReminder(habit.id, habit.name, habit.reminderTime)
      }
    })
  }

  // Test notification (for settings)
  async testNotification(): Promise<boolean> {
    const permission = await this.requestPermission()
    if (!permission.granted) return false

    new Notification("Test Notification", {
      body: "Notifications are working! You'll receive reminders for your habits.",
      icon: "/favicon.ico",
    })

    return true
  }
}
