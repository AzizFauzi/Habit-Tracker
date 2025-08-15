export interface Habit {
  id: string
  name: string
  description?: string
  createdAt: Date
  reminderTime?: string
  color: string
}

export interface HabitCompletion {
  habitId: string
  date: string // YYYY-MM-DD format
  completed: boolean
}

export interface HabitStreak {
  habitId: string
  currentStreak: number
  longestStreak: number
  lastCompletedDate?: string
}
