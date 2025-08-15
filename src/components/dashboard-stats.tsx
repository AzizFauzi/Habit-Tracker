"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { TrendingUp, TrendingDown, Minus, Target, Flame, Trophy } from "lucide-react"
import type { DashboardStats } from "@/lib/analytics"

interface DashboardStatsProps {
  stats: DashboardStats
}

export function DashboardStatsCards({ stats }: DashboardStatsProps) {
  const getTrendIcon = () => {
    switch (stats.recentTrend) {
      case "improving":
        return <TrendingUp className="h-4 w-4 text-green-600" />
      case "declining":
        return <TrendingDown className="h-4 w-4 text-red-600" />
      default:
        return <Minus className="h-4 w-4 text-muted-foreground" />
    }
  }

  const getTrendColor = () => {
    switch (stats.recentTrend) {
      case "improving":
        return "text-green-600"
      case "declining":
        return "text-red-600"
      default:
        return "text-muted-foreground"
    }
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {/* Today's Progress */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Today's Progress</CardTitle>
          <Target className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{stats.todayCompletionRate}%</div>
          <Progress value={stats.todayCompletionRate} className="mt-2" />
          <p className="text-xs text-muted-foreground mt-2">
            {Math.round((stats.todayCompletionRate / 100) * stats.totalHabits)} of {stats.totalHabits} habits
          </p>
        </CardContent>
      </Card>

      {/* Active Streaks */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Active Streaks</CardTitle>
          <Flame className="h-4 w-4 text-orange-600" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{stats.activeStreaks}</div>
          <p className="text-xs text-muted-foreground">
            {stats.averageStreak > 0 ? `Avg: ${stats.averageStreak} days` : "No active streaks"}
          </p>
        </CardContent>
      </Card>

      {/* Longest Streak */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Best Streak</CardTitle>
          <Trophy className="h-4 w-4 text-yellow-600" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{stats.longestStreak}</div>
          <p className="text-xs text-muted-foreground">
            {stats.longestStreak > 0 ? "days in a row" : "Start your first streak!"}
          </p>
        </CardContent>
      </Card>

      {/* Weekly Trend */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Weekly Trend</CardTitle>
          {getTrendIcon()}
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{stats.weeklyCompletionRate}%</div>
          <p className={`text-xs ${getTrendColor()}`}>
            {stats.recentTrend === "improving"
              ? "Improving"
              : stats.recentTrend === "declining"
                ? "Needs attention"
                : "Stable"}
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
