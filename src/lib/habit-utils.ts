import type { HabitCompletion } from "@/types/habit"

export function getTodayString(): string {
  return new Date().toISOString().split("T")[0] // YYYY-MM-DD format
}

export function getCompletionForHabitToday(
  habitId: string,
  completions: HabitCompletion[],
): HabitCompletion | undefined {
  const today = getTodayString()
  return completions.find((c) => c.habitId === habitId && c.date === today)
}

export function isHabitCompletedToday(habitId: string, completions: HabitCompletion[]): boolean {
  const completion = getCompletionForHabitToday(habitId, completions)
  return completion?.completed ?? false
}

export function calculateStreak(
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
  const checkDate = new Date(today)

  // Calculate current streak (consecutive days from today backwards)
  for (let i = 0; i < 365; i++) {
    // Check up to a year back
    const dateStr = checkDate.toISOString().split("T")[0]
    const hasCompletion = habitCompletions.some((c) => c.date === dateStr)

    if (hasCompletion) {
      if (i === 0 || currentStreak > 0) {
        // Today or continuing streak
        currentStreak++
      }
      tempStreak++
    } else {
      if (i === 0) {
        // Not completed today, but check yesterday for current streak
        currentStreak = 0
      } else if (currentStreak === 0 && tempStreak > 0) {
        // Found a gap, but we might have a streak before this
        break
      }

      if (tempStreak > longestStreak) {
        longestStreak = tempStreak
      }
      tempStreak = 0
    }

    checkDate.setDate(checkDate.getDate() - 1)
  }

  // Check if current streak is the longest
  if (currentStreak > longestStreak) {
    longestStreak = currentStreak
  }
  if (tempStreak > longestStreak) {
    longestStreak = tempStreak
  }

  return { currentStreak, longestStreak }
}
