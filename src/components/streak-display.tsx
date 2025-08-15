"use client"

import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Flame, Trophy, Calendar, TrendingUp } from "lucide-react"
import type { Habit, HabitCompletion } from "@/types/habit"
import { StreakManager } from "@/lib/streak-manager"

interface StreakDisplayProps {
  habit: Habit
  completions: HabitCompletion[]
  compact?: boolean
}

export function StreakDisplay({ habit, completions, compact = false }: StreakDisplayProps) {
  const stats = StreakManager.getStreakStats(habit.id, completions)

  if (compact) {
    return (
      <div className="flex items-center gap-2">
        {stats.currentStreak > 0 && (
          <div className="flex items-center gap-1 text-sm font-medium text-orange-600">
            <Flame className="h-4 w-4" />
            <span>{stats.currentStreak}</span>
          </div>
        )}
        {stats.longestStreak > stats.currentStreak && stats.longestStreak > 0 && (
          <div className="flex items-center gap-1 text-sm text-muted-foreground">
            <Trophy className="h-3 w-3" />
            <span>{stats.longestStreak}</span>
          </div>
        )}
      </div>
    )
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center gap-3">
          <div className="w-4 h-4 rounded-full" style={{ backgroundColor: habit.color }} />
          <div>
            <CardTitle className="text-lg">{habit.name}</CardTitle>
            <CardDescription>Streak Statistics</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="text-center">
            <div className="flex items-center justify-center gap-1 text-2xl font-bold text-orange-600 mb-1">
              <Flame className="h-6 w-6" />
              {stats.currentStreak}
            </div>
            <p className="text-sm text-muted-foreground">Current Streak</p>
          </div>
          <div className="text-center">
            <div className="flex items-center justify-center gap-1 text-2xl font-bold text-yellow-600 mb-1">
              <Trophy className="h-6 w-6" />
              {stats.longestStreak}
            </div>
            <p className="text-sm text-muted-foreground">Best Streak</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 pt-2 border-t">
          <div className="text-center">
            <div className="flex items-center justify-center gap-1 text-lg font-semibold mb-1">
              <Calendar className="h-4 w-4" />
              {stats.totalCompletions}
            </div>
            <p className="text-xs text-muted-foreground">Total Days</p>
          </div>
          <div className="text-center">
            <div className="flex items-center justify-center gap-1 text-lg font-semibold mb-1">
              <TrendingUp className="h-4 w-4" />
              {stats.recentCompletionRate}%
            </div>
            <p className="text-xs text-muted-foreground">30-Day Rate</p>
          </div>
        </div>

        {stats.currentStreak >= 7 && (
          <Badge variant="default" className="w-full justify-center">
            {stats.currentStreak >= 30
              ? "🏆 Habit Master!"
              : stats.currentStreak >= 21
                ? "🔥 On Fire!"
                : "⭐ Great Progress!"}
          </Badge>
        )}

        {stats.lastCompleted && (
          <p className="text-xs text-muted-foreground text-center">
            Last completed: {new Date(stats.lastCompleted).toLocaleDateString()}
          </p>
        )}
      </CardContent>
    </Card>
  )
}
