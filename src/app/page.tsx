"use client"

import { useState, useEffect } from "react"
import type { Habit } from "@/types/habit"
import { habitStorage } from "@/lib/habit-storage"
import { useNotifications } from "@/hooks/use-notifications"
import { AddHabitDialog } from "@/components/add-habit-dialog"
import { HabitList } from "@/components/habit-list"
import { DailyHabitTracker } from "@/components/daily-habit-tracker"
import { StreakDisplay } from "@/components/streak-display"
import { NotificationSettings } from "@/components/notification-settings"
import { SummaryDashboard } from "@/components/summary-dashboard"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { supabase } from "@/lib/supabaseClient"
import { Button } from "@/components/ui/button"
import { AuthForm } from "@/components/auth-form"

export default function HabitTracker() {
  const [habits, setHabits] = useState<Habit[]>([])
  const [isLoaded, setIsLoaded] = useState(false)
  const [userId, setUserId] = useState<string | null>(null)

  // Initialize notification system
  useNotifications(habits)

  // Auth state + load habits from localStorage on mount
  useEffect(() => {
    const init = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      setUserId(session?.user?.id ?? null)
      const storedHabits = habitStorage.getHabits()
      setHabits(storedHabits)
      setIsLoaded(true)
    }
    init()

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setUserId(session?.user?.id ?? null)
      window.dispatchEvent(new Event("habits:refresh"))
    })
    return () => {
      sub.subscription.unsubscribe()
    }
  }, [])

  const addHabit = (habitData: Omit<Habit, "id" | "createdAt">) => {
    const newHabit: Habit = {
      ...habitData,
      id: crypto.randomUUID(),
      createdAt: new Date(),
    }

    const updatedHabits = [...habits, newHabit]
    setHabits(updatedHabits)
    habitStorage.saveHabits(updatedHabits)
  }

  const deleteHabit = (habitId: string) => {
    const updatedHabits = habits.filter((habit) => habit.id !== habitId)
    setHabits(updatedHabits)
    habitStorage.saveHabits(updatedHabits)
  }

  if (!isLoaded) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 dark:from-slate-900 dark:via-slate-800 dark:to-indigo-900 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full flex items-center justify-center mx-auto mb-4">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white"></div>
          </div>
          <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-200 mb-2">
            Memeriksa Status Autentikasi...
          </h2>
          <p className="text-slate-600 dark:text-slate-400">Mohon tunggu sebentar</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 dark:from-slate-900 dark:via-slate-800 dark:to-indigo-900">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-indigo-600 via-purple-600 to-blue-600 bg-clip-text text-transparent mb-2">
            Daily Habit Tracker
          </h1>
          <p className="text-slate-600 dark:text-slate-300 text-lg">Build better habits, one day at a time</p>
          <div className="mt-4 flex items-center justify-center gap-2">
            {userId ? (
              <>
                <span className="text-sm text-slate-600 dark:text-slate-300">Signed in</span>
                <Button size="sm" variant="outline" onClick={() => supabase.auth.signOut()}>Sign out</Button>
              </>
            ) : (
              <div className="w-full max-w-md">
                <AuthForm onAuthSuccess={() => window.location.reload()} />
              </div>
            )}
          </div>
        </div>

        {/* Hanya tampilkan dashboard jika user sudah login */}
        {userId ? (
          <Tabs defaultValue="today" className="space-y-6">
          <TabsList className="grid w-full grid-cols-5 bg-white/70 dark:bg-slate-800/70 backdrop-blur-sm border border-slate-200/50 dark:border-slate-700/50 shadow-lg">
            <TabsTrigger
              value="today"
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-indigo-500 data-[state=active]:to-purple-500 data-[state=active]:text-white hover:bg-slate-100 dark:hover:bg-slate-700 transition-all duration-200"
            >
              Today
            </TabsTrigger>
            <TabsTrigger
              value="dashboard"
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-500 data-[state=active]:to-cyan-500 data-[state=active]:text-white hover:bg-slate-100 dark:hover:bg-slate-700 transition-all duration-200"
            >
              Dashboard
            </TabsTrigger>
            <TabsTrigger
              value="statistics"
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-emerald-500 data-[state=active]:to-teal-500 data-[state=active]:text-white hover:bg-slate-100 dark:hover:bg-slate-700 transition-all duration-200"
            >
              Statistics
            </TabsTrigger>
            <TabsTrigger
              value="manage"
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-orange-500 data-[state=active]:to-red-500 data-[state=active]:text-white hover:bg-slate-100 dark:hover:bg-slate-700 transition-all duration-200"
            >
              Manage Habits
            </TabsTrigger>
            <TabsTrigger
              value="settings"
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-violet-500 data-[state=active]:to-purple-500 data-[state=active]:text-white hover:bg-slate-100 dark:hover:bg-slate-700 transition-all duration-200"
            >
              Settings
            </TabsTrigger>
          </TabsList>

          <TabsContent value="today" className="space-y-6">
            <DailyHabitTracker habits={habits} />
          </TabsContent>

          <TabsContent value="dashboard" className="space-y-6">
            <div className="text-center mb-6">
              <h2 className="text-2xl font-semibold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent mb-2">
                Progress Dashboard
              </h2>
              <p className="text-slate-600 dark:text-slate-300">Your complete habit tracking overview and insights</p>
            </div>

            <SummaryDashboard habits={habits} />
          </TabsContent>

          <TabsContent value="statistics" className="space-y-6">
            <div className="text-center mb-6">
              <h2 className="text-2xl font-semibold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent mb-2">
                Streak Statistics
              </h2>
              <p className="text-slate-600 dark:text-slate-300">Track your progress and celebrate your achievements</p>
            </div>

            {habits.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-slate-500 dark:text-slate-400">No habits to show statistics for yet.</p>
              </div>
            ) : (
              <div className="grid gap-6 md:grid-cols-2">
                {habits.map((habit) => (
                  <StreakDisplay key={habit.id} habit={habit} completions={habitStorage.getCompletions()} />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="manage" className="space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-2xl font-semibold bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent">
                  Your Habits
                </h2>
                <p className="text-slate-600 dark:text-slate-300">Manage your daily habits and set reminders</p>
              </div>
              <AddHabitDialog onAddHabit={addHabit} userId={userId} />
            </div>

            <HabitList habits={habits} onDeleteHabit={deleteHabit} />
          </TabsContent>

          <TabsContent value="settings" className="space-y-6">
            <div className="text-center mb-6">
              <h2 className="text-2xl font-semibold bg-gradient-to-r from-violet-600 to-purple-600 bg-clip-text text-transparent mb-2">
                Settings
              </h2>
              <p className="text-slate-600 dark:text-slate-300">Configure your habit tracking preferences</p>
            </div>

            <NotificationSettings />
          </TabsContent>
        </Tabs>
        ) : (
          // Tampilkan pesan jika user belum login
          <div className="text-center py-12">
            <div className="max-w-md mx-auto">
              <div className="mb-6">
                <div className="w-16 h-16 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                </div>
                <h2 className="text-2xl font-semibold text-slate-800 dark:text-slate-200 mb-2">
                  Selamat Datang di Habit Tracker
                </h2>
                <p className="text-slate-600 dark:text-slate-400">
                  Silakan login atau daftar untuk mulai melacak kebiasaan harian Anda
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
