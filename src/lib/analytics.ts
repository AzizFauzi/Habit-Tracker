import type { Habit, HabitCompletion } from "@/types/habit"
import { StreakManager } from "@/lib/streak-manager"

export interface DashboardStats {
  totalHabits: number
  activeStreaks: number
  totalCompletions: number
  todayCompletionRate: number
  weeklyCompletionRate: number
  monthlyCompletionRate: number
  longestStreak: number
  averageStreak: number
  topHabit: { habit: Habit; completionRate: number } | null
  recentTrend: "improving" | "declining" | "stable"
}

export interface WeeklyData {
  date: string
  completions: number
  total: number
  rate: number
}

export class Analytics {
  static getDashboardStats(habits: Habit[], completions: HabitCompletion[]): DashboardStats {
    if (habits.length === 0) {
      return {
        totalHabits: 0,
        activeStreaks: 0,
        totalCompletions: 0,
        todayCompletionRate: 0,
        weeklyCompletionRate: 0,
        monthlyCompletionRate: 0,
        longestStreak: 0,
        averageStreak: 0,
        topHabit: null,
        recentTrend: "stable",
      }
    }

    const today = new Date().toISOString().split("T")[0]
    const oneWeekAgo = new Date()
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7)
    const oneMonthAgo = new Date()
    oneMonthAgo.setDate(oneMonthAgo.getDate() - 30)

    // Today's completion rate
    const todayCompletions = completions.filter((c) => c.date === today && c.completed).length
    const todayCompletionRate = Math.round((todayCompletions / habits.length) * 100)

    // Weekly completion rate
    const weeklyCompletions = completions.filter((c) => new Date(c.date) >= oneWeekAgo && c.completed).length
    const weeklyPossible = habits.length * 7
    const weeklyCompletionRate = Math.round((weeklyCompletions / weeklyPossible) * 100)

    // Monthly completion rate
    const monthlyCompletions = completions.filter((c) => new Date(c.date) >= oneMonthAgo && c.completed).length
    const monthlyPossible = habits.length * 30
    const monthlyCompletionRate = Math.round((monthlyCompletions / monthlyPossible) * 100)

    // Streak statistics
    const streaks = habits.map((habit) => StreakManager.getStreakStats(habit.id, completions))
    const activeStreaks = streaks.filter((s) => s.currentStreak > 0).length
    const longestStreak = Math.max(...streaks.map((s) => s.longestStreak), 0)
    const averageStreak = Math.round(streaks.reduce((sum, s) => sum + s.currentStreak, 0) / streaks.length)

    // Top performing habit
    const habitStats = habits.map((habit) => {
      const habitCompletions = completions.filter((c) => c.habitId === habit.id && c.completed).length
      const habitPossible = Math.max(
        1,
        Math.floor((Date.now() - new Date(habit.createdAt).getTime()) / (1000 * 60 * 60 * 24)) + 1,
      )
      return {
        habit,
        completionRate: Math.round((habitCompletions / habitPossible) * 100),
      }
    })
    const topHabit = habitStats.reduce((best, current) =>
      current.completionRate > (best?.completionRate || 0) ? current : best,
    )

    // Recent trend (comparing last 7 days to previous 7 days)
    const twoWeeksAgo = new Date()
    twoWeeksAgo.setDate(twoWeeksAgo.getDate() - 14)
    const previousWeekCompletions = completions.filter(
      (c) => new Date(c.date) >= twoWeeksAgo && new Date(c.date) < oneWeekAgo && c.completed,
    ).length
    const currentWeekCompletions = completions.filter((c) => new Date(c.date) >= oneWeekAgo && c.completed).length

    let recentTrend: "improving" | "declining" | "stable" = "stable"
    if (currentWeekCompletions > previousWeekCompletions * 1.1) {
      recentTrend = "improving"
    } else if (currentWeekCompletions < previousWeekCompletions * 0.9) {
      recentTrend = "declining"
    }

    return {
      totalHabits: habits.length,
      activeStreaks,
      totalCompletions: completions.filter((c) => c.completed).length,
      todayCompletionRate,
      weeklyCompletionRate,
      monthlyCompletionRate,
      longestStreak,
      averageStreak,
      topHabit: topHabit.completionRate > 0 ? topHabit : null,
      recentTrend,
    }
  }

  static getWeeklyData(habits: Habit[], completions: HabitCompletion[]): WeeklyData[] {
    const data: WeeklyData[] = []
    const today = new Date()

    for (let i = 6; i >= 0; i--) {
      const date = new Date(today)
      date.setDate(date.getDate() - i)
      const dateStr = date.toISOString().split("T")[0]

      const dayCompletions = completions.filter((c) => c.date === dateStr && c.completed).length
      const total = habits.length

      data.push({
        date: dateStr,
        completions: dayCompletions,
        total,
        rate: total > 0 ? Math.round((dayCompletions / total) * 100) : 0,
      })
    }

    return data
  }

  static getInsights(stats: DashboardStats): string[] {
    const insights: string[] = []

    if (stats.totalHabits === 0) {
      insights.push("Start by adding your first habit to begin tracking your progress!")
      return insights
    }

    if (stats.todayCompletionRate === 100) {
      insights.push("Perfect day! You've completed all your habits today.")
    } else if (stats.todayCompletionRate >= 80) {
      insights.push("Great progress today! You're almost at 100% completion.")
    } else if (stats.todayCompletionRate >= 50) {
      insights.push("Good start today! Keep going to reach your daily goals.")
    } else if (stats.todayCompletionRate > 0) {
      insights.push("You've made a start today. Every small step counts!")
    }

    if (stats.activeStreaks > 0) {
      insights.push(`You have ${stats.activeStreaks} active streak${stats.activeStreaks > 1 ? "s" : ""} going!`)
    }

    if (stats.longestStreak >= 30) {
      insights.push(`Incredible! Your longest streak is ${stats.longestStreak} days.`)
    } else if (stats.longestStreak >= 7) {
      insights.push(`Well done! Your longest streak is ${stats.longestStreak} days.`)
    }

    if (stats.recentTrend === "improving") {
      insights.push("You're on an upward trend! Keep up the momentum.")
    } else if (stats.recentTrend === "declining") {
      insights.push("Don't worry about recent dips. Tomorrow is a fresh start!")
    }

    if (stats.topHabit && stats.topHabit.completionRate >= 90) {
      insights.push(
        `${stats.topHabit.habit.name} is your star habit with ${stats.topHabit.completionRate}% completion!`,
      )
    }

    if (stats.monthlyCompletionRate >= 80) {
      insights.push("Excellent monthly consistency! You're building strong habits.")
    }

    return insights.slice(0, 3) // Return top 3 insights
  }
}
