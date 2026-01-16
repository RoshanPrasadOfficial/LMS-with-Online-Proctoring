"use client"

import { useEffect, useState } from "react"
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
import { useRouter } from "next/navigation"

export default function AdminDashboard() {
  const router = useRouter()
  const [userName, setUserName] = useState("Admin")

  useEffect(() => {
    // Get logged-in user from localStorage
    const currentUser = localStorage.getItem("currentUser")
    if (currentUser) {
      const user = JSON.parse(currentUser)
      setUserName(user.name)
    } else {
      // Redirect to login if no user is logged in
      router.push("/auth/login")
    }
  }, [router])

  // Mock data
  const stats = [
    {
      title: "Total Exams",
      value: "156",
      change: "+12%",
      trend: "up",
      icon: FileText,
      color: "text-blue-400",
      bgColor: "bg-blue-400/10",
    },
    {
      title: "Total Candidates",
      value: "2,847",
      change: "+8%",
      trend: "up",
      icon: Users,
      color: "text-cyan-400",
      bgColor: "bg-cyan-400/10",
    },
    {
      title: "Active Exams",
      value: "23",
      change: "Live",
      trend: "neutral",
      icon: Activity,
      color: "text-green-400",
      bgColor: "bg-green-400/10",
    },
    {
      title: "Violations Detected",
      value: "47",
      change: "-5%",
      trend: "down",
      icon: AlertTriangle,
      color: "text-red-400",
      bgColor: "bg-red-400/10",
    },
  ]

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
            Welcome, <span className="text-gradient">{userName}</span>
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
          <Card key={i} className="glass-card p-6 hover:scale-105 transition-transform duration-300">
            <div className="flex items-start justify-between mb-4">
              <div className={`w-12 h-12 rounded-xl ${stat.bgColor} flex items-center justify-center`}>
                <stat.icon className={`w-6 h-6 ${stat.color}`} />
              </div>
              <div
                className={`flex items-center gap-1 text-xs font-medium ${stat.trend === "up" ? "text-green-400" : stat.trend === "down" ? "text-red-400" : "text-yellow-400"
                  }`}
              >
                {stat.trend === "up" ? (
                  <ArrowUpRight className="w-3 h-3" />
                ) : stat.trend === "down" ? (
                  <ArrowDownRight className="w-3 h-3" />
                ) : (
                  <Activity className="w-3 h-3" />
                )}
                {stat.change}
              </div>
            </div>
            <div className="text-3xl font-bold mb-1">{stat.value}</div>
            <div className="text-sm text-muted-foreground">{stat.title}</div>
          </Card>
        ))}
      </div>

      {/* Recent Exams & Violations */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Recent Exams */}
        <Card className="glass-card p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold">Recent Exams</h2>
            <Button variant="ghost" size="sm">
              View All
            </Button>
          </div>
          <div className="space-y-4">
            {recentExams.map((exam) => (
              <div
                key={exam.id}
                className="flex items-center justify-between p-4 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors"
              >
                <div className="flex-1">
                  <div className="font-medium mb-1">{exam.name}</div>
                  <div className="text-sm text-muted-foreground">{exam.candidates} candidates</div>
                </div>
                <div className="flex items-center gap-3">
                  {exam.violations > 0 && (
                    <div className="flex items-center gap-1 text-red-400 text-sm">
                      <AlertTriangle className="w-4 h-4" />
                      <span>{exam.violations}</span>
                    </div>
                  )}
                  <div
                    className={`px-3 py-1 rounded-full text-xs font-medium ${exam.status === "active"
                      ? "bg-green-400/20 text-green-400"
                      : exam.status === "completed"
                        ? "bg-blue-400/20 text-blue-400"
                        : "bg-yellow-400/20 text-yellow-400"
                      }`}
                  >
                    {exam.status === "active" ? (
                      <span className="flex items-center gap-1">
                        <Activity className="w-3 h-3" />
                        Active
                      </span>
                    ) : exam.status === "completed" ? (
                      <span className="flex items-center gap-1">
                        <CheckCircle className="w-3 h-3" />
                        Completed
                      </span>
                    ) : (
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        Scheduled
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Recent Violations */}
        <Card className="glass-card p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold">Recent Violations</h2>
            <Button variant="ghost" size="sm">
              View All
            </Button>
          </div>
          <div className="space-y-4">
            {recentViolations.map((violation, i) => (
              <div key={i} className="p-4 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors">
                <div className="flex items-start justify-between mb-2">
                  <div className="font-medium">{violation.candidate}</div>
                  <div className="text-xs text-muted-foreground">{violation.time}</div>
                </div>
                <div className="text-sm text-muted-foreground mb-1">{violation.exam}</div>
                <div className="flex items-center gap-2">
                  <div className="px-2 py-1 rounded bg-red-400/20 text-red-400 text-xs font-medium">
                    {violation.type}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card className="glass-card p-6">
        <h2 className="text-xl font-bold mb-4">Quick Actions</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Button variant="outline" className="h-auto flex-col gap-2 py-6 bg-transparent">
            <FileText className="w-6 h-6" />
            <span>Create Exam</span>
          </Button>
          <Button variant="outline" className="h-auto flex-col gap-2 py-6 bg-transparent">
            <Users className="w-6 h-6" />
            <span>Add Candidate</span>
          </Button>
          <Button variant="outline" className="h-auto flex-col gap-2 py-6 bg-transparent">
            <Eye className="w-6 h-6" />
            <span>Start Monitoring</span>
          </Button>
          <Button variant="outline" className="h-auto flex-col gap-2 py-6 bg-transparent">
            <TrendingUp className="w-6 h-6" />
            <span>View Analytics</span>
          </Button>
        </div>
      </Card>
    </div>
  )
}
