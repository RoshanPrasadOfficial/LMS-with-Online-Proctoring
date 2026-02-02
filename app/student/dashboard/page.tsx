"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Calendar, Clock, Trophy, CheckCircle, AlertCircle, Play, Eye } from "lucide-react"
import { jwtDecode } from "jwt-decode"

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
  const [user, setUser] = useState<UserPayload | null>(null)
  const [upcomingExams, setUpcomingExams] = useState<Exam[]>([])
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  const fetchPublishedExams = async (token: string) => {
    try {
      // 1. Check if we are using a mock token
      if (token.startsWith("mock-token")) {
        const mockExams: Exam[] = [
          { 
            id: 101, 
            exam_name: "Mock Logic Test (Local)", 
            status: "published", 
            start_time: new Date().toISOString(), 
            duration: 60 
          }
        ]
        setUpcomingExams(mockExams)
        setLoading(false)
        return
      }

      // 2. Otherwise, proceed with real API call
      const response = await fetch('http://localhost:5000/api/exams', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      if (response.ok) {
        const data = await response.json()
        const published = data.filter((exam: Exam) => exam.status === "published")
        setUpcomingExams(published)
      } else {
        console.error("Server returned an error:", response.status)
        setUpcomingExams([])
      }
    } catch (error) {
      console.error("Fetch error:", error)
      setUpcomingExams([]) 
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    const token = localStorage.getItem("accessToken")
    const storedUser = localStorage.getItem("currentUser")

    if (!token && !storedUser) {
      router.push("/auth/login")
      return
    }

    try {
      if (token) {
        // Check if token looks like a JWT (has 2 dots)
        if (token.split(".").length === 3) {
          const decoded = jwtDecode<UserPayload>(token)
          setUser(decoded)
          fetchPublishedExams(token)
        } else {
          // Backend token is NOT a JWT → treat as logged in
          if (storedUser) {
            setUser(JSON.parse(storedUser))
          }
          setLoading(false)
        }
      } else if (storedUser) {
        setUser(JSON.parse(storedUser))
        setLoading(false)
      }
    } catch (error) {
      console.error("Auth error:", error)
      router.push("/auth/login")
    }
  }, [router])

  const completedExams = [
    { id: 1, title: "Data Structures Final", score: 85, maxScore: 100, status: "passed", date: "2025-01-15" },
    { id: 2, title: "Algorithm Design Test", score: 72, maxScore: 100, status: "passed", date: "2025-01-10" },
    { id: 3, title: "Programming Basics", score: 58, maxScore: 100, status: "failed", date: "2025-01-05" },
  ]

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-900 text-white">
        <div className="flex flex-col items-center gap-4">
          <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
          <p>Checking authentication...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Welcome Section */}
      <div className="glass-card rounded-3xl p-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-3xl" />
        <div className="relative z-10">
          <h1 className="text-4xl font-bold mb-2">
            Welcome back, <span className="text-gradient">{user?.name || 'Student'}</span>
          </h1>
          <p className="text-muted-foreground text-lg">
            {loading ? "Loading exams..." : `You have ${upcomingExams.length} exams available`}
            <br />
            ID: {user?.studentId || user?.id || 'N/A'} • You have {upcomingExams.length} upcoming exams this week
          </p>
        </div>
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