"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import Image from "next/image"
import { LayoutDashboard, FileText, Users, Eye, BarChart3, Settings, LogOut, BookOpen, Shield, Clock } from "lucide-react"

const menuItems = [
  { icon: LayoutDashboard, label: "Dashboard", href: "/admin/dashboard" },
  { icon: FileText, label: "Exams", href: "/admin/exams" },
  { icon: BookOpen, label: "Question Bank", href: "/admin/questions" },
  { icon: Users, label: "Candidates", href: "/admin/candidates" },
  { icon: Eye, label: "Live Monitoring", href: "/admin/monitoring" },
  { icon: Shield, label: "AI Proctoring", href: "/admin/proctoring" },
  { icon: Clock, label: "Login History", href: "/admin/login-history" },
  { icon: BarChart3, label: "Reports", href: "/admin/reports" },
  { icon: Settings, label: "Settings", href: "/admin/settings" },
]

export function AdminSidebar() {
  const pathname = usePathname()
  const [user, setUser] = useState({ name: "Admin", email: "admin@codevocado.com" })
  const [isOpen, setIsOpen] = useState(false)

  useEffect(() => {
    const currentUser = localStorage.getItem("currentUser")
    if (currentUser) {
      setUser(JSON.parse(currentUser))
    }
  }, [])

  return (
    <>
      {/* Mobile Menu Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 rounded-lg bg-primary text-primary-foreground shadow-lg"
      >
        <LayoutDashboard className="w-6 h-6" />
      </button>

      {/* Sidebar Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      <aside className={`
        fixed inset-y-0 left-0 z-40 w-64 glass border-r border-border/50 flex flex-col transition-transform duration-300 lg:sticky lg:translate-x-0
        ${isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
      `}>
        {/* Logo */}
        <div className="p-6 border-b border-border/50">
          <Link href="/admin/dashboard" className="flex items-center gap-3">
            <Image src="/logo.png" alt="Codevocado" width={36} height={36} className="rounded-lg" />
            <div>
              <div className="font-bold text-lg">Codevocado</div>
              <div className="text-xs text-muted-foreground">Admin Panel</div>
            </div>
          </Link>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {menuItems.map((item) => {
            const isActive = pathname === item.href
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${isActive
                  ? "bg-primary text-primary-foreground neon-glow"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  }`}
              >
                <item.icon className="w-5 h-5" />
                <span className="font-medium">{item.label}</span>
              </Link>
            )
          })}
        </nav>

        {/* User Section */}
        <div className="p-4 border-t border-border/50">
          <div className="flex items-center gap-3 mb-3 px-2">
            <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-primary font-semibold">
              {user?.name?.charAt(0) || "A"}
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-medium truncate">{user?.name || "Admin"}</div>
              <div className="text-xs text-muted-foreground truncate">{user?.email || "admin@codevocado.com"}</div>
            </div>
          </div>
          <button
            onClick={() => {
              localStorage.removeItem("user")
              localStorage.removeItem("currentUser")
              localStorage.removeItem("accessToken")
              localStorage.removeItem("refreshToken")
              window.location.href = "/auth/login"
            }}
            className="w-full flex items-center gap-3 px-4 py-2 rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-all"
          >
            <LogOut className="w-4 h-4" />
            <span className="text-sm">Logout</span>
          </button>
        </div>
      </aside>
    </>
  )
}
