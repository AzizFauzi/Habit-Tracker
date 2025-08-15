"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { signUpWithEmail, signInWithEmail } from "@/lib/auth"

interface AuthFormProps {
  onAuthSuccess: () => void
}

export function AuthForm({ onAuthSuccess }: AuthFormProps) {
  const [isSignUp, setIsSignUp] = useState(false)
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [message, setMessage] = useState("")
  const [messageType, setMessageType] = useState<"success" | "error">("success")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setMessage("")

    try {
      let result
      if (isSignUp) {
        result = await signUpWithEmail(email, password)
      } else {
        result = await signInWithEmail(email, password)
      }

      if (result.success) {
        setMessageType("success")
        setMessage(result.message)
        
        if (result.requiresConfirmation) {
          // Jika email perlu konfirmasi, berikan instruksi
          setMessage("✅ Pendaftaran berhasil! Silakan cek email Anda dan klik link konfirmasi untuk melanjutkan.")
        } else {
          // Jika langsung login, trigger success callback
          setTimeout(() => {
            onAuthSuccess()
          }, 1000)
        }
      } else {
        setMessageType("error")
        setMessage(result.message)
      }
    } catch (error) {
      setMessageType("error")
      setMessage("Terjadi kesalahan yang tidak terduga")
    } finally {
      setIsLoading(false)
    }
  }

  const toggleMode = () => {
    setIsSignUp(!isSignUp)
    setMessage("")
    setEmail("")
    setPassword("")
  }

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader className="text-center">
        <CardTitle className="text-2xl font-bold">
          {isSignUp ? "Daftar" : "Masuk"}
        </CardTitle>
        <CardDescription>
          {isSignUp 
            ? "Buat akun baru untuk mulai melacak kebiasaan Anda" 
            : "Masuk ke akun Anda untuk melanjutkan"
          }
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              placeholder="nama@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              disabled={isLoading}
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              placeholder="Minimal 6 karakter"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              disabled={isLoading}
              minLength={6}
            />
          </div>

          {message && (
            <div className={`p-3 rounded-md text-sm ${
              messageType === "success" 
                ? "bg-green-50 text-green-700 border border-green-200" 
                : "bg-red-50 text-red-700 border border-red-200"
            }`}>
              {message}
            </div>
          )}

          <Button 
            type="submit" 
            className="w-full" 
            disabled={isLoading}
          >
            {isLoading ? (
              <div className="flex items-center gap-2">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                {isSignUp ? "Mendaftar..." : "Memasuki..."}
              </div>
            ) : (
              isSignUp ? "Daftar" : "Masuk"
            )}
          </Button>
        </form>

        <div className="mt-4 text-center">
          <button
            type="button"
            onClick={toggleMode}
            className="text-sm text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300"
            disabled={isLoading}
          >
            {isSignUp 
              ? "Sudah punya akun? Masuk di sini" 
              : "Belum punya akun? Daftar di sini"
            }
          </button>
        </div>
      </CardContent>
    </Card>
  )
}
