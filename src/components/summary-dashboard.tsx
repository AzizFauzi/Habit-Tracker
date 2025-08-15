"use client"

import { useState, useEffect } from "react"
import type { Habit, HabitCompletion } from "@/types/habit"
import { habitStorage } from "@/lib/habit-storage"
import { Analytics, type DashboardStats, type WeeklyData } from "@/lib/analytics"
import { DashboardStatsCards } from "@/components/dashboard-stats"
import { WeeklyChart } from "@/components/weekly-chart"
import { InsightsPanel } from "@/components/insights-panel"
import { Card, CardContent } from "@/components/ui/card"
import { BarChart3 } from "lucide-react"

interface SummaryDashboardProps {
  habits: Habit[]
}

export function SummaryDashboard({ habits }: SummaryDashboardProps) {
  const [completions, setCompletions] = useState<HabitCompletion[]>([])
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [weeklyData, setWeeklyData] = useState<WeeklyData[]>([])
  const [insights, setInsights] = useState<string[]>([])
  const [isLoaded, setIsLoaded] = useState(false)

  useEffect(() => {
    const storedCompletions = habitStorage.getCompletions()
    setCompletions(storedCompletions)

    const dashboardStats = Analytics.getDashboardStats(habits, storedCompletions)
    const weeklyAnalytics = Analytics.getWeeklyData(habits, storedCompletions)
    const generatedInsights = Analytics.getInsights(dashboardStats)

    setStats(dashboardStats)
    setWeeklyData(weeklyAnalytics)
    setInsights(generatedInsights)
    setIsLoaded(true)
  }, [habits])

  if (!isLoaded || !stats) {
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
        <CardContent className="flex flex-col items-center justify-center py-12">
          <BarChart3 className="h-16 w-16 text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">No Data Yet</h3>
          <p className="text-muted-foreground text-center mb-4">
            Add some habits and start tracking to see your progress dashboard.
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {/* Stats Overview */}
      <DashboardStatsCards stats={stats} />

      {/* Weekly Chart */}
      <WeeklyChart data={weeklyData} />

      {/* Insights and Top Habit */}
      <InsightsPanel stats={stats} insights={insights} />

      {/* Monthly Overview */}
      <Card>
        <CardContent className="pt-6">
          <div className="grid gap-4 md:grid-cols-3 text-center">
            <div>
              <div className="text-2xl font-bold text-muted-foreground">{stats.totalCompletions}</div>
              <p className="text-sm text-muted-foreground">Total Completions</p>
            </div>
            <div>
              <div className="text-2xl font-bold text-muted-foreground">{stats.monthlyCompletionRate}%</div>
              <p className="text-sm text-muted-foreground">30-Day Average</p>
            </div>
            <div>
              <div className="text-2xl font-bold text-muted-foreground">{stats.totalHabits}</div>
              <p className="text-sm text-muted-foreground">Active Habits</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
