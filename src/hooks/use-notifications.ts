"use client"

import { useEffect } from "react"
import { NotificationManager } from "@/lib/notification-manager"
import type { Habit } from "@/types/habit"

export function useNotifications(habits: Habit[]) {
  useEffect(() => {
    const notificationManager = NotificationManager.getInstance()

    // Clear all existing reminders
    notificationManager.clearAllReminders()

    // Schedule reminders for habits that have reminder times
    const habitsWithReminders = habits.filter((habit) => habit.reminderTime)

    if (habitsWithReminders.length > 0) {
      const permission = notificationManager.getPermissionStatus()

      if (permission.granted) {
        notificationManager.scheduleAllHabitReminders(habitsWithReminders)
      }
    }

    // Cleanup function to clear reminders when component unmounts
    return () => {
      notificationManager.clearAllReminders()
    }
  }, [habits])

  // Return notification manager instance for manual control
  return NotificationManager.getInstance()
}
