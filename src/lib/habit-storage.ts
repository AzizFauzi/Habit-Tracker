import type { Habit, HabitCompletion, HabitStreak } from "@/types/habit"

const HABITS_KEY = "habit-tracker-habits"
const COMPLETIONS_KEY = "habit-tracker-completions"
const STREAKS_KEY = "habit-tracker-streaks"

export const habitStorage = {
  // Habits
  getHabits: (): Habit[] => {
    if (typeof window === "undefined") return []
    const stored = localStorage.getItem(HABITS_KEY)
    return stored ? JSON.parse(stored) : []
  },

  saveHabits: (habits: Habit[]) => {
    if (typeof window === "undefined") return
    localStorage.setItem(HABITS_KEY, JSON.stringify(habits))
  },

  // Completions
  getCompletions: (): HabitCompletion[] => {
    if (typeof window === "undefined") return []
    const stored = localStorage.getItem(COMPLETIONS_KEY)
    return stored ? JSON.parse(stored) : []
  },

  saveCompletions: (completions: HabitCompletion[]) => {
    if (typeof window === "undefined") return
    localStorage.setItem(COMPLETIONS_KEY, JSON.stringify(completions))
  },

  // Streaks
  getStreaks: (): HabitStreak[] => {
    if (typeof window === "undefined") return []
    const stored = localStorage.getItem(STREAKS_KEY)
    return stored ? JSON.parse(stored) : []
  },

  saveStreaks: (streaks: HabitStreak[]) => {
    if (typeof window === "undefined") return
    localStorage.setItem(STREAKS_KEY, JSON.stringify(streaks))
  },
}
