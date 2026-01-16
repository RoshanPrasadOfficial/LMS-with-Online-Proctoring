"use client"

import React, { useEffect, useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { LogOut, User } from "lucide-react"
import { useRouter } from "next/navigation"

interface UserPayload {
  id: number
  name: string
  email: string
  role: string
  studentId?: string
}

export default function StudentLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const [user, setUser] = useState<UserPayload | null>(null)

  useEffect(() => {
    const currentUser = localStorage.getItem("currentUser")
    if (currentUser) {
      setUser(JSON.parse(currentUser))
    } else {
      router.push("/auth/login")
    }
  }, [router])

  const handleLogout = () => {
    localStorage.removeItem("currentUser")
    localStorage.removeItem("accessToken") // optional if you store JWT
    router.push("/auth/login")
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="glass border-b border-border/50 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link href="/student/dashboard" className="flex items-center gap-3">
              <Image src="/logo.png" alt="Codevocado" width={36} height={36} className="rounded-lg" />
              <div>
                <div className="font-bold text-lg">Codevocado</div>
                <div className="text-xs text-muted-foreground">Student Portal</div>
              </div>
            </Link>

            <div className="flex items-center gap-4">
              <div className="hidden sm:flex items-center gap-3 px-3 py-2 rounded-lg bg-muted/50">
                <User className="w-4 h-4 text-muted-foreground" />
                <div className="text-sm">
                  <div className="font-medium">{user?.name || "Loading..."}</div>
                  <div className="text-xs text-muted-foreground">
                    ID: {user?.studentId || (user?.id ? `ST${user.id.toString().padStart(6, "0")}` : "ST000000")}
                  </div>
                </div>
              </div>

              <Button variant="ghost" size="sm" onClick={handleLogout}>
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1">{children}</main>
    </div>
  )
}
