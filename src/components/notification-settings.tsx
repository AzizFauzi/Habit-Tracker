"use client"

import { useState, useEffect } from "react"
import { NotificationManager, type NotificationPermission } from "@/lib/notification-manager"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Bell, BellOff, TestTube, AlertCircle, CheckCircle } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

export function NotificationSettings() {
  const [permission, setPermission] = useState<NotificationPermission>({
    granted: false,
    denied: false,
    default: true,
  })
  const [isLoading, setIsLoading] = useState(false)
  const { toast } = useToast()

  useEffect(() => {
    const notificationManager = NotificationManager.getInstance()
    setPermission(notificationManager.getPermissionStatus())
  }, [])

  const handleRequestPermission = async () => {
    setIsLoading(true)
    try {
      const notificationManager = NotificationManager.getInstance()
      const newPermission = await notificationManager.requestPermission()
      setPermission(newPermission)

      if (newPermission.granted) {
        toast({
          title: "Notifications Enabled",
          description: "You'll now receive reminders for your habits!",
        })
      } else if (newPermission.denied) {
        toast({
          title: "Notifications Blocked",
          description: "Please enable notifications in your browser settings to receive reminders.",
          variant: "destructive",
        })
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to request notification permission.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleTestNotification = async () => {
    setIsLoading(true)
    try {
      const notificationManager = NotificationManager.getInstance()
      const success = await notificationManager.testNotification()

      if (success) {
        toast({
          title: "Test Sent",
          description: "Check if you received the test notification!",
        })
      } else {
        toast({
          title: "Test Failed",
          description: "Unable to send test notification. Please check your permissions.",
          variant: "destructive",
        })
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to send test notification.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const getPermissionBadge = () => {
    if (permission.granted) {
      return (
        <Badge variant="default" className="gap-1">
          <CheckCircle className="h-3 w-3" />
          Enabled
        </Badge>
      )
    } else if (permission.denied) {
      return (
        <Badge variant="destructive" className="gap-1">
          <BellOff className="h-3 w-3" />
          Blocked
        </Badge>
      )
    } else {
      return (
        <Badge variant="secondary" className="gap-1">
          <AlertCircle className="h-3 w-3" />
          Not Set
        </Badge>
      )
    }
  }

  const getStatusMessage = () => {
    if (permission.granted) {
      return "Notifications are enabled. You'll receive reminders for habits with set reminder times."
    } else if (permission.denied) {
      return "Notifications are blocked. To enable reminders, please allow notifications in your browser settings."
    } else {
      return "Click 'Enable Notifications' to receive daily reminders for your habits."
    }
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Bell className="h-5 w-5" />
              Notification Settings
            </CardTitle>
            <CardDescription>Manage your habit reminder notifications</CardDescription>
          </div>
          {getPermissionBadge()}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-muted-foreground">{getStatusMessage()}</p>

        <div className="flex gap-2">
          {!permission.granted && (
            <Button onClick={handleRequestPermission} disabled={isLoading} className="gap-2">
              <Bell className="h-4 w-4" />
              {isLoading ? "Requesting..." : "Enable Notifications"}
            </Button>
          )}

          {permission.granted && (
            <Button
              variant="outline"
              onClick={handleTestNotification}
              disabled={isLoading}
              className="gap-2 bg-transparent"
            >
              <TestTube className="h-4 w-4" />
              {isLoading ? "Sending..." : "Test Notification"}
            </Button>
          )}
        </div>

        {permission.denied && (
          <div className="p-3 bg-muted rounded-lg">
            <p className="text-sm font-medium mb-1">How to enable notifications:</p>
            <ol className="text-sm text-muted-foreground space-y-1 list-decimal list-inside">
              <li>Click the lock or notification icon in your browser's address bar</li>
              <li>Select "Allow" for notifications</li>
              <li>Refresh this page</li>
            </ol>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
