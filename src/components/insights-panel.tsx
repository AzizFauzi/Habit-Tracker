"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Lightbulb, Star } from "lucide-react"
import type { DashboardStats } from "@/lib/analytics"

interface InsightsPanelProps {
  stats: DashboardStats
  insights: string[]
}

export function InsightsPanel({ stats, insights }: InsightsPanelProps) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {/* Insights */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Lightbulb className="h-5 w-5" />
            Insights
          </CardTitle>
          <CardDescription>Personalized observations about your progress</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {insights.length > 0 ? (
            insights.map((insight, index) => (
              <div key={index} className="flex items-start gap-2">
                <div className="w-2 h-2 rounded-full bg-primary mt-2 flex-shrink-0" />
                <p className="text-sm">{insight}</p>
              </div>
            ))
          ) : (
            <p className="text-sm text-muted-foreground">Complete some habits to see personalized insights!</p>
          )}
        </CardContent>
      </Card>

      {/* Top Habit */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Star className="h-5 w-5" />
            Top Performer
          </CardTitle>
          <CardDescription>Your most consistent habit</CardDescription>
        </CardHeader>
        <CardContent>
          {stats.topHabit ? (
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-4 h-4 rounded-full" style={{ backgroundColor: stats.topHabit.habit.color }} />
                <div className="flex-1">
                  <p className="font-medium">{stats.topHabit.habit.name}</p>
                  {stats.topHabit.habit.description && (
                    <p className="text-sm text-muted-foreground">{stats.topHabit.habit.description}</p>
                  )}
                </div>
              </div>
              <Badge variant="default" className="w-fit">
                {stats.topHabit.completionRate}% completion rate
              </Badge>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">Complete some habits to see your top performer!</p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
