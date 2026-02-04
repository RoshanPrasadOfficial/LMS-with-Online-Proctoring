"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { AdminSidebar } from "@/components/admin-sidebar"

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const [isAuthorized, setIsAuthorized] = useState(false)

  useEffect(() => {
    const userData = localStorage.getItem("user") || localStorage.getItem("currentUser")
    const token = localStorage.getItem("accessToken")

    if (!token || !userData) {
      router.push("/auth/login")
      return
    }

    try {
      const user = JSON.parse(userData)
      const role = (user.role || "").toString().toLowerCase()
      const adminRoles = ["admin", "examiner", "instructor", "superadmin"]

      if (!adminRoles.includes(role)) {
        router.push("/auth/login")
        return
      }

      setIsAuthorized(true)
    } catch (e) {
      console.error("Layout auth check failed", e)
      router.push("/auth/login")
    }
  }, [router])

  if (!isAuthorized) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0a0a0a] text-white">
        <div className="flex flex-col items-center gap-4">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
          <p>Verifying credentials...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen">
      <AdminSidebar />
      <main className="flex-1 overflow-auto bg-background">{children}</main>
    </div>
  )
}
