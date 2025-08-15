"use client"

import { useEffect, useState } from "react"
import type { Habit } from "@/types/habit"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Trash2, Clock } from "lucide-react"
import { supabase } from "@/lib/supabaseClient"

interface HabitListProps {
  habits: Habit[]
  onDeleteHabit: (habitId: string) => void
}

export function HabitList({ habits, onDeleteHabit }: HabitListProps) {
  const [apiHabits, setApiHabits] = useState<Habit[]>(habits)

  const fetchHabits = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession()
      if (session?.access_token) {
        const res = await fetch("/api/habits", {
          headers: {
            "Authorization": `Bearer ${session.access_token}`
          }
        })
        if (!res.ok) return
        const data = await res.json()
        // Map API -> v0 Habit shape if needed
        const mapped: Habit[] = (data ?? []).map((h: any) => ({
          id: h.id ?? String(h.id),
          name: h.title ?? h.name ?? "",
          description: h.description ?? undefined,
          createdAt: h.created_at ? new Date(h.created_at) : new Date(),
          reminderTime: h.reminderTime ?? undefined,
          color: h.color ?? "#3B82F6",
        }))
        setApiHabits(mapped)
      }
    } catch {
      // ignore network errors for now
    }
  }

  useEffect(() => {
    fetchHabits()
    const handler = () => fetchHabits()
    window.addEventListener("habits:refresh", handler)
    return () => window.removeEventListener("habits:refresh", handler)
  }, [])

  const list = apiHabits.length > 0 ? apiHabits : habits
  if (list.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-8">
          <p className="text-muted-foreground text-center">No habits yet. Add your first habit to get started!</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="grid gap-4">
      {list.map((habit) => (
        <Card key={habit.id}>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-4 h-4 rounded-full" style={{ backgroundColor: habit.color }} />
                <CardTitle className="text-lg">{habit.name}</CardTitle>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onDeleteHabit(habit.id)}
                className="text-muted-foreground hover:text-destructive"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent className="pt-0">
            {habit.description && <p className="text-sm text-muted-foreground mb-2">{habit.description}</p>}
            {habit.reminderTime && (
              <div className="flex items-center gap-1 text-sm text-muted-foreground">
                <Clock className="h-3 w-3" />
                <span>Reminder at {habit.reminderTime}</span>
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
