"use client"

import React, { useEffect, useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Calendar, Clock, Trophy, CheckCircle, AlertCircle, Play, Eye } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"

interface UserPayload {
<<<<<<< HEAD
  id: number;
  email: string;
  name: string;
  role: string;
=======
  name: string
  studentId?: string
>>>>>>> db6cac880fb38976e3acb640dc4a1b5e9bc242a3
}

interface Exam {
  id: number;
  exam_name: string;
  status: string;
  start_time: string;
  duration: number;
}

export default function StudentDashboard() {
<<<<<<< HEAD
  const [user, setUser] = useState<UserPayload | null>(null);
  const [upcomingExams, setUpcomingExams] = useState<Exam[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem("accessToken");
    
    if (!token) {
      router.push("/auth/login");
      return;
    }

    try {
      const decoded = jwtDecode<UserPayload>(token);
      setUser(decoded);
      fetchPublishedExams(token);
    } catch (error) {
      console.error("Failed to decode token:", error);
      localStorage.removeItem("accessToken");
      router.push("/auth/login");
    }
  }, [router]);
=======
  const router = useRouter()
  const [user, setUser] = useState<UserPayload>({ name: "Student", studentId: "N/A" })

  // Get logged-in user from localStorage
  useEffect(() => {
    const currentUser = localStorage.getItem("currentUser")
    if (currentUser) {
      const data = JSON.parse(currentUser)
      setUser({
        name: data.name,
        studentId: data.studentId || "N/A",
      })
    } else {
      router.push("/auth/login")
    }
  }, [router])

  const upcomingExams = [
    { id: 1, title: "Machine Learning Midterm", date: "2025-01-20", time: "10:00 AM", duration: "90 min" },
    { id: 2, title: "Database Systems Quiz", date: "2025-01-25", time: "2:00 PM", duration: "60 min" },
    { id: 3, title: "Web Development Final", date: "2025-01-22", time: "9:00 AM", duration: "150 min" },
  ]
>>>>>>> db6cac880fb38976e3acb640dc4a1b5e9bc242a3

  const fetchPublishedExams = async (token: string) => {
    try {
      // Connects to the same backend endpoint used by the admin panel
      const response = await fetch('http://localhost:5000/api/exams', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        // Filter: Show only exams published in the admin panel
        const published = data.filter((exam: Exam) => exam.status === "published");
        setUpcomingExams(published);
      }
    } catch (error) {
      console.error("Fetch error:", error);
    } finally {
      setLoading(false);
    }
  };

  // Mock data for results section as per your current backend status
  const completedExams = [
    { id: 1, title: "Data Structures Final", score: 85, maxScore: 100, status: "passed", date: "2025-01-15" },
    { id: 2, title: "Algorithm Design Test", score: 72, maxScore: 100, status: "passed", date: "2025-01-10" },
    { id: 3, title: "Programming Basics", score: 58, maxScore: 100, status: "failed", date: "2025-01-05" },
  ]

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Welcome Section */}
      <div className="glass-card rounded-3xl p-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-3xl" />
        <div className="relative z-10">
          <h1 className="text-4xl font-bold mb-2">
            Welcome back, <span className="text-gradient">{user.name}</span>
          </h1>
          <p className="text-muted-foreground text-lg">
            {loading ? "Loading exams..." : `You have ${upcomingExams.length} exams available`}
            ID: {user.studentId} • You have {upcomingExams.length} upcoming exams this week
          </p>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Completed", value: "12", icon: CheckCircle, color: "text-green-400", bg: "bg-green-400/10" },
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

      {/* Upcoming Exams (Dynamic) */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold">Upcoming Exams</h2>
          <Button variant="ghost" size="sm" onClick={() => router.push('/student/exams')}>
            View All
          </Button>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {upcomingExams.map((exam) => (
            <Card key={exam.id} className="glass-card p-6 hover:scale-105 transition-transform duration-300">
              <div className="flex items-start justify-between mb-4">
                <div className="px-3 py-1 rounded-full bg-blue-400/20 text-blue-400 text-xs font-medium">
                  Published
                </div>
                <Clock className="w-5 h-5 text-muted-foreground" />
              </div>

              <h3 className="text-xl font-bold mb-4 text-balance">{exam.exam_name}</h3>

              <div className="space-y-3 mb-6">
                <div className="flex items-center gap-3 text-sm">
                  <Calendar className="w-4 h-4 text-primary" />
                  <span className="text-muted-foreground">
                    {exam.start_time ? new Date(exam.start_time).toLocaleDateString() : "TBD"}
                  </span>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <Clock className="w-4 h-4 text-secondary" />
                  <span className="text-muted-foreground">
                    {exam.duration} min
                  </span>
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
          {!loading && upcomingExams.length === 0 && (
            <div className="col-span-full py-10 text-center text-muted-foreground">
              No published exams available at the moment.
            </div>
          )}
        </div>
      </div>

      {/* Recent Results (Mock Data) */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold">Recent Results</h2>
          <Button variant="ghost" size="sm">View All</Button>
        </div>

        <Card className="glass-card p-6">
          <div className="space-y-4">
            {completedExams.map((exam) => (
              <div key={exam.id} className="flex items-center justify-between p-4 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors">
                <div className="flex-1">
                  <div className="font-medium mb-1">{exam.title}</div>
                  <div className="text-sm text-muted-foreground">{exam.date}</div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <div className="text-2xl font-bold">{exam.score}/{exam.maxScore}</div>
                    <div className="text-xs text-muted-foreground">{Math.round((exam.score / exam.maxScore) * 100)}%</div>
                  </div>
<<<<<<< HEAD
                  <div className={`px-3 py-1 rounded-full text-xs font-medium ${exam.status === "passed" ? "bg-green-400/20 text-green-400" : "bg-red-400/20 text-red-400"}`}>
=======

                  <div
                    className={`px-3 py-1 rounded-full text-xs font-medium ${
                      exam.status === "passed"
                        ? "bg-green-400/20 text-green-400"
                        : "bg-red-400/20 text-red-400"
                    }`}
                  >
>>>>>>> db6cac880fb38976e3acb640dc4a1b5e9bc242a3
                    {exam.status === "passed" ? "Passed" : "Failed"}
                  </div>
                  <Button size="sm" variant="outline" className="bg-transparent"><Eye className="w-4 h-4" /></Button>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  )
}