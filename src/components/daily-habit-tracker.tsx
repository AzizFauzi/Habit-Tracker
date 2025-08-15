"use client"

import { useState, useEffect } from "react"
import type { Habit, HabitCompletion } from "@/types/habit"
import { habitStorage } from "@/lib/habit-storage"
import { getTodayString, isHabitCompletedToday } from "@/lib/habit-utils"
import { StreakManager } from "@/lib/streak-manager"
import { StreakDisplay } from "@/components/streak-display"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Badge } from "@/components/ui/badge"
import { Target } from "lucide-react"
import { supabase } from "@/lib/supabaseClient"

interface DailyHabitTrackerProps {
  habits: Habit[]
}

export function DailyHabitTracker({ habits }: DailyHabitTrackerProps) {
  const [completions, setCompletions] = useState<HabitCompletion[]>([])
  const [isLoaded, setIsLoaded] = useState(false)

  useEffect(() => {
    const storedCompletions = habitStorage.getCompletions()
    setCompletions(storedCompletions)
    setIsLoaded(true)
  }, [])

  const toggleHabitCompletion = async (habitId: string) => {
    const today = getTodayString()

    // Optimistic local update to preserve v0 UX
    const existingCompletionIndex = completions.findIndex((c) => c.habitId === habitId && c.date === today)
    let updatedCompletions: HabitCompletion[]
    if (existingCompletionIndex >= 0) {
      updatedCompletions = [...completions]
      updatedCompletions[existingCompletionIndex] = {
        ...updatedCompletions[existingCompletionIndex],
        completed: !updatedCompletions[existingCompletionIndex].completed,
      }
    } else {
      const newCompletion: HabitCompletion = { habitId, date: today, completed: true }
      updatedCompletions = [...completions, newCompletion]
    }
    setCompletions(updatedCompletions)
    habitStorage.saveCompletions(updatedCompletions)
    StreakManager.updateStreakForHabit(habitId, updatedCompletions)

    // Sync with backend
    try {
      const { data: { session } } = await supabase.auth.getSession()
      if (session?.access_token) {
        await fetch("/api/habits/toggle", {
          method: "POST",
          headers: { 
            "Content-Type": "application/json",
            "Authorization": `Bearer ${session.access_token}`
          },
          body: JSON.stringify({ habit_id: habitId, date: today }),
        })
        if (typeof window !== "undefined") {
          window.dispatchEvent(new Event("habits:refresh"))
        }
      }
    } catch {
      // Ignore errors to keep v0 offline-first behavior
    }
  }

  const getCompletedCount = () => {
    return habits.filter((habit) => isHabitCompletedToday(habit.id, completions)).length
  }

  if (!isLoaded) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
        </CardContent>
      </Card>
    )
  }

  if (habits.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-8">
          <Target className="h-12 w-12 text-muted-foreground mb-4" />
          <p className="text-muted-foreground text-center mb-2">No habits to track today</p>
          <p className="text-sm text-muted-foreground text-center">
            Add some habits in the "Manage Habits" tab to get started!
          </p>
        </CardContent>
      </Card>
    )
  }

  const completedCount = getCompletedCount()
  const completionPercentage = Math.round((completedCount / habits.length) * 100)

  return (
    <div className="space-y-6">
      {/* Daily Summary */}
      <Card className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm border-slate-200/50 dark:border-slate-700/50 shadow-xl hover:shadow-2xl transition-all duration-300">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span className="bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
              Today's Progress
            </span>
            <Badge
              variant={completedCount === habits.length ? "default" : "secondary"}
              className={`text-sm font-medium ${
                completedCount === habits.length
                  ? "bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-lg"
                  : "bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300"
              }`}
            >
              {completedCount}/{habits.length} Complete ({completionPercentage}%)
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-3 overflow-hidden">
            <div
              className="bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 h-3 rounded-full transition-all duration-500 shadow-lg"
              style={{
                width: `${completionPercentage}%`,
                boxShadow: completionPercentage > 0 ? "0 0 20px rgba(139, 92, 246, 0.5)" : "none",
              }}
            />
          </div>
        </CardContent>
      </Card>

      {/* Habit List */}
      <div className="grid gap-4">
        {habits.map((habit) => {
          const isCompleted = isHabitCompletedToday(habit.id, completions)

          return (
            <Card
              key={habit.id}
              className={`transition-all duration-300 hover:shadow-lg hover:-translate-y-1 bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm border-slate-200/50 dark:border-slate-700/50 ${
                isCompleted
                  ? "bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-emerald-900/20 dark:to-teal-900/20 border-emerald-200 dark:border-emerald-700"
                  : "hover:bg-slate-50/80 dark:hover:bg-slate-700/80"
              }`}
            >
              <CardContent className="flex items-center gap-4 py-4">
                <Checkbox
                  id={`habit-${habit.id}`}
                  checked={isCompleted}
                  onCheckedChange={() => toggleHabitCompletion(habit.id)}
                  className="h-6 w-6 border-2 border-slate-300 dark:border-slate-600 data-[state=checked]:bg-gradient-to-r data-[state=checked]:from-emerald-500 data-[state=checked]:to-teal-500 data-[state=checked]:border-emerald-500 transition-all duration-200"
                />

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-4 h-4 rounded-full flex-shrink-0 shadow-lg"
                      style={{
                        backgroundColor: habit.color,
                        boxShadow: `0 0 10px ${habit.color}40`,
                      }}
                    />
                    <label
                      htmlFor={`habit-${habit.id}`}
                      className={`font-medium cursor-pointer transition-all duration-200 hover:text-indigo-600 dark:hover:text-indigo-400 ${
                        isCompleted
                          ? "line-through text-slate-500 dark:text-slate-400"
                          : "text-slate-800 dark:text-slate-200"
                      }`}
                    >
                      {habit.name}
                    </label>
                  </div>
                  {habit.description && (
                    <p
                      className={`text-sm mt-1 ${
                        isCompleted ? "text-slate-400 dark:text-slate-500" : "text-slate-600 dark:text-slate-400"
                      }`}
                    >
                      {habit.description}
                    </p>
                  )}
                </div>

                <StreakDisplay habit={habit} completions={completions} compact />
              </CardContent>
            </Card>
          )
        })}
      </div>

      {completedCount === habits.length && habits.length > 0 && (
        <Card className="border-emerald-200 dark:border-emerald-700 bg-gradient-to-r from-emerald-50 via-teal-50 to-cyan-50 dark:from-emerald-900/20 dark:via-teal-900/20 dark:to-cyan-900/20 shadow-xl animate-pulse">
          <CardContent className="text-center py-6">
            <div className="text-3xl mb-2 animate-bounce">🎉</div>
            <p className="font-bold text-emerald-800 dark:text-emerald-200 text-lg">Congratulations!</p>
            <p className="text-emerald-700 dark:text-emerald-300 font-medium">
              You've completed all your habits for today!
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
