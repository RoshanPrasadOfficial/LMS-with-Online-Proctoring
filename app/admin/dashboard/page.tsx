"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"

import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import {
  FileText,
  Users,
  Activity,
  AlertTriangle,
  TrendingUp,
  Eye,
  CheckCircle,
  Clock,
  ArrowUpRight,
  ArrowDownRight,
} from "lucide-react"

export default function AdminDashboard() {
  const router = useRouter()

  const [summary, setSummary] = useState<any>(null)
  const [range, setRange] = useState<"7d" | "30d" | "90d">("7d")

  function getDateRange(range: string) {
    const end = new Date()
    const start = new Date()

    if (range === "7d") start.setDate(end.getDate() - 7)
    if (range === "30d") start.setDate(end.getDate() - 30)
    if (range === "90d") start.setDate(end.getDate() - 90)

    return {
      start: start.toISOString().split("T")[0],
      end: end.toISOString().split("T")[0],
    }
  }

  // Fetch summary data
  useEffect(() => {
    const { start, end } = getDateRange(range)

    fetch(`http://localhost:5000/api/reports/summary?start=${start}&end=${end}`)
      .then((res) => res.json())
      .then((data) => setSummary(data))
      .catch((err) => console.error(err))
  }, [range])

 // Admin guard - FIXED
useEffect(() => {
  // 1. Change 'user' to 'currentUser' to match what your login page saves
  const user = JSON.parse(localStorage.getItem("currentUser") || "{}") 
  
  // 2. Check if the object actually has data
  if (!user.role || user.role.toLowerCase() !== "admin") {
    router.push("/auth/login")
  }
}, [router])

  const stats = summary
    ? [
        {
          title: "Total Exams",
          value: summary.totalExams,
          change: `${summary.examsChange} from last period`,
          trend:
            summary.examsChange === "0%"
              ? "neutral"
              : summary.examsChange.startsWith("-")
              ? "down"
              : "up",
          icon: FileText,
          color: "text-blue-400",
          bgColor: "bg-blue-400/10",
        },
        {
          title: "Total Candidates",
          value: summary.totalCandidates,
          change: `${summary.candidatesChange} from last period`,
          trend:
            summary.candidatesChange === "0%"
              ? "neutral"
              : summary.candidatesChange.startsWith("-")
              ? "down"
              : "up",
          icon: Users,
          color: "text-cyan-400",
          bgColor: "bg-cyan-400/10",
        },
        {
          title: "Pass Rate",
          value: `${summary.avgPassRate}%`,
          change: summary.passRateChange,
          trend: "up",
          icon: Activity,
          color: "text-green-400",
          bgColor: "bg-green-400/10",
        },
        {
          title: "Violations",
          value: summary.violations,
          change: summary.violationsChange,
          trend:
            summary.violationsChange === "0%"
              ? "neutral"
              : summary.violationsChange.startsWith("-")
              ? "down"
              : "up",
          icon: AlertTriangle,
          color: "text-red-400",
          bgColor: "bg-red-400/10",
        },
      ]
    : []

  const recentExams = [
    { id: 1, name: "Data Structures Final", candidates: 156, status: "completed", violations: 3 },
    { id: 2, name: "Machine Learning Midterm", candidates: 89, status: "active", violations: 1 },
    { id: 3, name: "Database Systems Quiz", candidates: 203, status: "scheduled", violations: 0 },
    { id: 4, name: "Web Development Final", candidates: 178, status: "active", violations: 5 },
  ]

  const recentViolations = [
    { candidate: "John Smith", exam: "Data Structures Final", type: "Multiple faces detected", time: "2 min ago" },
    { candidate: "Sarah Johnson", exam: "ML Midterm", type: "Tab switch detected", time: "5 min ago" },
    { candidate: "Mike Chen", exam: "Web Dev Final", type: "Voice detected", time: "12 min ago" },
    { candidate: "Emma Davis", exam: "Database Quiz", type: "Looking away", time: "18 min ago" },
  ]

  return (
    <div className="p-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl sm:text-4xl font-bold mb-2">
            Welcome, <span className="text-gradient">Admin</span>
          </h1>
          <p className="text-muted-foreground">Monitor and manage your examination system</p>
        </div>
        <Button className="neon-glow w-full sm:w-auto">
          <Eye className="w-4 h-4 mr-2" />
          Live Monitor
        </Button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <Card key={i} className="glass-card p-6">
            <div className="flex items-start justify-between mb-4">
              <div className={`w-12 h-12 rounded-xl ${stat.bgColor} flex items-center justify-center`}>
                <stat.icon className={`w-6 h-6 ${stat.color}`} />
              </div>
              <div className="flex items-center gap-1 text-xs font-medium">
                {stat.trend === "up" ? <ArrowUpRight className="w-3 h-3 text-green-400" /> :
                 stat.trend === "down" ? <ArrowDownRight className="w-3 h-3 text-red-400" /> :
                 <Activity className="w-3 h-3 text-yellow-400" />}
                {stat.change}
              </div>
            </div>
            <div className="text-3xl font-bold mb-1">{stat.value}</div>
            <div className="text-sm text-muted-foreground">{stat.title}</div>
          </Card>
        ))}
      </div>
    </div>
  )
}
