"use client"

import { useEffect, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { supabase } from "@/lib/supabaseClient"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

export default function AuthCallback() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading")
  const [message, setMessage] = useState("")

  useEffect(() => {
    const handleAuthCallback = async () => {
      try {
        // Handle email confirmation
        const { data, error } = await supabase.auth.getSession()
        
        if (error) {
          console.error("Auth callback error:", error)
          setStatus("error")
          setMessage("Terjadi kesalahan saat memverifikasi email")
          return
        }

        if (data.session) {
          console.log("✅ Email confirmed successfully!")
          setStatus("success")
          setMessage("Email berhasil dikonfirmasi! Anda akan diarahkan ke dashboard dalam beberapa detik...")
          
          // Redirect to dashboard after 3 seconds
          setTimeout(() => {
            router.push("/")
          }, 3000)
        } else {
          // Check if there's an error in URL hash
          const hash = window.location.hash
          if (hash) {
            const params = new URLSearchParams(hash.substring(1))
            const error = params.get("error")
            const errorDescription = params.get("error_description")
            
            if (error === "access_denied" && errorDescription?.includes("expired")) {
              setStatus("error")
              setMessage("Link konfirmasi email sudah expired. Silakan coba signup lagi atau hubungi admin.")
            } else if (error) {
              setStatus("error")
              setMessage(`Error: ${errorDescription || error}`)
            }
          } else {
            setStatus("error")
            setMessage("Tidak dapat memverifikasi email. Silakan coba lagi.")
          }
        }
      } catch (error) {
        console.error("Unexpected error:", error)
        setStatus("error")
        setMessage("Terjadi kesalahan yang tidak terduga")
      }
    }

    handleAuthCallback()
  }, [router])

  const handleRetry = () => {
    router.push("/")
  }

  const handleResignup = () => {
    // Clear any stored auth data
    supabase.auth.signOut()
    router.push("/")
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 dark:from-slate-900 dark:via-slate-800 dark:to-indigo-900 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold">
            {status === "loading" && "Memverifikasi Email..."}
            {status === "success" && "✅ Email Terkonfirmasi!"}
            {status === "error" && "❌ Verifikasi Gagal"}
          </CardTitle>
          <CardDescription>
            {status === "loading" && "Mohon tunggu sebentar"}
            {status === "success" && "Email Anda berhasil diverifikasi"}
            {status === "error" && "Gagal memverifikasi email Anda"}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {status === "loading" && (
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mx-auto mb-4"></div>
              <p className="text-slate-600 dark:text-slate-400">
                Memverifikasi konfirmasi email...
              </p>
            </div>
          )}

          {status === "success" && (
            <div className="text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <p className="text-green-700 dark:text-green-400 mb-4">
                {message}
              </p>
              <Button onClick={handleRetry} className="w-full">
                Lanjut ke Dashboard
              </Button>
            </div>
          )}

          {status === "error" && (
            <div className="text-center">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </div>
              <p className="text-red-700 dark:text-red-400 mb-4">
                {message}
              </p>
              <div className="space-y-2">
                <Button onClick={handleRetry} variant="outline" className="w-full">
                  Coba Lagi
                </Button>
                <Button onClick={handleResignup} className="w-full">
                  Signup Ulang
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
