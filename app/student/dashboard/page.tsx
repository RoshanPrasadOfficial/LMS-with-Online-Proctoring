"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import {
  Calendar,
  Clock,
  Trophy,
  CheckCircle,
  AlertCircle,
  Play,
  Eye,
} from "lucide-react"
import jwtDecode from "jwt-decode"

interface UserPayload {
  id: number
  email: string
  name: string
  role: string
  studentId?: string
}

interface Exam {
  id: number
  exam_name: string
  status: string
  start_time: string
  duration: number
}

export default function StudentDashboard() {
  const router = useRouter()

  const [user, setUser] = useState<UserPayload>({
    name: "Student",
    role: "",
    id: 0,
    email: "",
    studentId: "N/A",
  })
  const [upcomingExams, setUpcomingExams] = useState<Exam[]>([])
  const [loading, setLoading] = useState(true)

  // Mock completed exams
  const completedExams = [
    { id: 1, title: "Data Structures Final", score: 85, maxScore: 100, status: "passed", date: "2025-01-15" },
    { id: 2, title: "Algorithm Design Test", score: 72, maxScore: 100, status: "passed", date: "2025-01-10" },
    { id: 3, title: "Programming Basics", score: 58, maxScore: 100, status: "failed", date: "2025-01-05" },
  ]

  // Auth guard + fetch exams
  useEffect(() => {
    const token = localStorage.getItem("accessToken")
    if (!token) {
      router.push("/auth/login")
      return
    }

    try {
      const decoded = jwtDecode<UserPayload>(token)
      setUser(decoded)
      fetchPublishedExams(token)
    } catch (error) {
      console.error("Failed to decode token:", error)
      localStorage.removeItem("accessToken")
      router.push("/auth/login")
    }
  }, [router])

  const fetchPublishedExams = async (token: string) => {
    try {
      const res = await fetch("http://localhost:5000/api/exams/published", {
        headers: { Authorization: `Bearer ${token}` },
      })
      if (!res.ok) throw new Error("Failed to fetch exams")
      const data: Exam[] = await res.json()
      setUpcomingExams(data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-900 text-white">
        <div className="flex flex-col items-center gap-4">
          <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
          <p>Loading Dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white p-6 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Welcome, {user.name}</h1>
          <p className="text-sm text-gray-400">Role: {user.role}</p>
        </div>
        <Button
          variant="ghost"
          onClick={() => {
            localStorage.removeItem("accessToken")
            router.push("/auth/login")
          }}
        >
          Logout
        </Button>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Completed", value: completedExams.length.toString(), icon: CheckCircle, color: "text-green-400", bg: "bg-green-400/10" },
          { label: "Available", value: upcomingExams.length.toString(), icon: Clock, color: "text-blue-400", bg: "bg-blue-400/10" },
          { label: "Average Score", value: "78%", icon: Trophy, color: "text-yellow-400", bg: "bg-yellow-400/10" },
          { label: "Violations", value: "0", icon: AlertCircle, color: "text-red-400", bg: "bg-red-400/10" },
        ].map((stat, i) => (
          <Card key={i} className="glass-card p-6">
            <div className={`w-10 h-10 rounded-lg ${stat.bg} flex items-center justify-center mb-3`}>
              <stat.icon className={`w-5 h-5 ${stat.color}`} />
            </div>
            <div className="text-2xl font-bold mb-1">{stat.value}</div>
            <div className="text-sm text-muted-foreground">{stat.label}</div>
          </Card>
        ))}
      </div>

      {/* Upcoming Exams */}
      <div className="space-y-4">
        <h2 className="text-2xl font-bold">Upcoming Exams</h2>
        {upcomingExams.length === 0 ? (
          <p className="text-gray-400">No published exams available</p>
        ) : (
          <div className="grid lg:grid-cols-3 gap-6">
            {upcomingExams.map((exam) => (
              <Card key={exam.id} className="glass-card p-6 hover:scale-105 transition-transform">
                <div className="flex items-start justify-between mb-4">
                  <div className="px-3 py-1 rounded-full bg-blue-400/20 text-blue-400 text-xs font-medium">Published</div>
                  <Clock className="w-5 h-5 text-muted-foreground" />
                </div>

                <h3 className="text-xl font-bold mb-4">{exam.exam_name}</h3>

                <div className="space-y-3 mb-6">
                  <div className="flex items-center gap-3 text-sm">
                    <Calendar className="w-4 h-4 text-primary" />
                    {new Date(exam.start_time).toLocaleDateString()}
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <Clock className="w-4 h-4 text-secondary" />
                    {exam.duration} min
                  </div>
                </div>

                <Link href={`/student/exam/${exam.id}/instructions`}>
                  <Button className="w-full neon-glow">
                    <Play className="w-4 h-4 mr-2" />
                    Start Exam
                  </Button>
                </Link>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Recent Results */}
      <div className="space-y-4">
        <h2 className="text-2xl font-bold">Recent Results</h2>
        <Card className="glass-card p-6">
          {completedExams.map((exam) => (
            <div key={exam.id} className="flex items-center justify-between p-4 rounded-lg bg-muted/30 mb-3">
              <div>
                <div className="font-medium">{exam.title}</div>
                <div className="text-sm text-muted-foreground">{exam.date}</div>
              </div>

              <div className="flex items-center gap-4">
                <div className="text-right">
                  <div className="text-xl font-bold">{exam.score}/{exam.maxScore}</div>
                  <div className="text-xs text-muted-foreground">{Math.round((exam.score / exam.maxScore) * 100)}%</div>
                </div>

                <div className={`px-3 py-1 rounded-full text-xs font-medium ${
                  exam.status === "passed"
                    ? "bg-green-400/20 text-green-400"
                    : "bg-red-400/20 text-red-400"
                }`}>
                  {exam.status === "passed" ? "Passed" : "Failed"}
                </div>

                <Button size="sm" variant="outline">
                  <Eye className="w-4 h-4" />
                </Button>
              </div>
            </div>
          ))}
        </Card>
      </div>
    </div>
  )
}
