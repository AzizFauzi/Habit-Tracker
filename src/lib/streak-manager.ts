import type { HabitCompletion, HabitStreak } from "@/types/habit"
import { habitStorage } from "@/lib/habit-storage"

export class StreakManager {
  static updateStreakForHabit(habitId: string, completions: HabitCompletion[]): HabitStreak {
    const { currentStreak, longestStreak } = this.calculateDetailedStreak(habitId, completions)
    const lastCompletedDate = this.getLastCompletedDate(habitId, completions)

    const updatedStreak: HabitStreak = {
      habitId,
      currentStreak,
      longestStreak,
      lastCompletedDate,
    }

    // Update stored streaks
    const allStreaks = habitStorage.getStreaks()
    const existingIndex = allStreaks.findIndex((s) => s.habitId === habitId)

    if (existingIndex >= 0) {
      allStreaks[existingIndex] = updatedStreak
    } else {
      allStreaks.push(updatedStreak)
    }

    habitStorage.saveStreaks(allStreaks)
    return updatedStreak
  }

  static calculateDetailedStreak(
    habitId: string,
    completions: HabitCompletion[],
  ): { currentStreak: number; longestStreak: number } {
    const habitCompletions = completions
      .filter((c) => c.habitId === habitId && c.completed)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())

    if (habitCompletions.length === 0) {
      return { currentStreak: 0, longestStreak: 0 }
    }

    let currentStreak = 0
    let longestStreak = 0
    let tempStreak = 0

    const today = new Date()
    const yesterday = new Date(today)
    yesterday.setDate(yesterday.getDate() - 1)

    const todayStr = today.toISOString().split("T")[0]
    const yesterdayStr = yesterday.toISOString().split("T")[0]

    // Check if completed today or yesterday to start current streak
    const completedToday = habitCompletions.some((c) => c.date === todayStr)
    const completedYesterday = habitCompletions.some((c) => c.date === yesterdayStr)

    if (!completedToday && !completedYesterday) {
      // No recent activity, current streak is 0
      currentStreak = 0
    } else {
      // Calculate current streak
      const checkDate = new Date(completedToday ? today : yesterday)

      for (let i = 0; i < 365; i++) {
        const dateStr = checkDate.toISOString().split("T")[0]
        const hasCompletion = habitCompletions.some((c) => c.date === dateStr)

        if (hasCompletion) {
          currentStreak++
        } else {
          break
        }

        checkDate.setDate(checkDate.getDate() - 1)
      }
    }

    // Calculate longest streak by checking all completion dates
    const sortedDates = habitCompletions.map((c) => c.date).sort()

    for (let i = 0; i < sortedDates.length; i++) {
      tempStreak = 1
      const currentDate = new Date(sortedDates[i])

      // Look ahead for consecutive dates
      for (let j = i + 1; j < sortedDates.length; j++) {
        const nextDate = new Date(sortedDates[j])
        const dayDiff = Math.floor((nextDate.getTime() - currentDate.getTime()) / (1000 * 60 * 60 * 24))

        if (dayDiff === tempStreak) {
          tempStreak++
        } else {
          break
        }
      }

      longestStreak = Math.max(longestStreak, tempStreak)
    }

    return { currentStreak, longestStreak }
  }

  static getLastCompletedDate(habitId: string, completions: HabitCompletion[]): string | undefined {
    const habitCompletions = completions
      .filter((c) => c.habitId === habitId && c.completed)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())

    return habitCompletions[0]?.date
  }

  static getStreakForHabit(habitId: string): HabitStreak | null {
    const streaks = habitStorage.getStreaks()
    return streaks.find((s) => s.habitId === habitId) || null
  }

  static getAllStreaks(): HabitStreak[] {
    return habitStorage.getStreaks()
  }

  static getStreakStats(habitId: string, completions: HabitCompletion[]) {
    const habitCompletions = completions.filter((c) => c.habitId === habitId && c.completed)
    const totalDays = habitCompletions.length
    const streak = this.getStreakForHabit(habitId)

    // Calculate completion rate for last 30 days
    const thirtyDaysAgo = new Date()
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)
    const recentCompletions = habitCompletions.filter((c) => new Date(c.date) >= thirtyDaysAgo).length

    return {
      totalCompletions: totalDays,
      currentStreak: streak?.currentStreak || 0,
      longestStreak: streak?.longestStreak || 0,
      lastCompleted: streak?.lastCompletedDate,
      recentCompletionRate: Math.round((recentCompletions / 30) * 100),
    }
  }
}
