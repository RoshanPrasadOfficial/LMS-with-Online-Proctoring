"use client";
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Calendar, Clock, Trophy, CheckCircle, AlertCircle, Play, Eye } from "lucide-react"
import Link from "next/link"
import { useEffect, useState } from "react";
import { jwtDecode } from "jwt-decode";
import { useRouter } from "next/navigation";

interface UserPayload {
  id: number;
  email: string;
  name: string; // This is the 'name' we added to the backend payload
  role: string;
}

export default function StudentDashboard() {
  const [user, setUser] = useState<UserPayload | null>(null);
  const router = useRouter();
  useEffect(() => {
    const token = localStorage.getItem("accessToken");
    
    if (!token) {
      // If no token exists, send them back to login
      router.push("/auth/login");
      return;
    }

    try {
      const decoded = jwtDecode<UserPayload>(token);
      setUser(decoded);
    } catch (error) {
      console.error("Failed to decode token:", error);
      localStorage.removeItem("accessToken");
      router.push("/auth/login");
    }
  }, [router]);
  const upcomingExams = [
    {
      id: 1,
      title: "Machine Learning Midterm",
      date: "2025-01-20",
      time: "10:00 AM",
      duration: "90 min",
      status: "upcoming",
    },
    {
      id: 2,
      title: "Database Systems Quiz",
      date: "2025-01-25",
      time: "2:00 PM",
      duration: "60 min",
      status: "upcoming",
    },
    {
      id: 3,
      title: "Web Development Final",
      date: "2025-01-22",
      time: "9:00 AM",
      duration: "150 min",
      status: "upcoming",
    },
  ]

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
            Welcome back, <span className="text-gradient">{user?.name || "Student"}</span>
          </h1>
          <p className="text-muted-foreground text-lg">You have 3 upcoming exams this week</p>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Completed", value: "12", icon: CheckCircle, color: "text-green-400", bg: "bg-green-400/10" },
          { label: "Upcoming", value: "3", icon: Clock, color: "text-blue-400", bg: "bg-blue-400/10" },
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
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold">Upcoming Exams</h2>
          <Button variant="ghost" size="sm">
            View All
          </Button>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {upcomingExams.map((exam) => (
            <Card key={exam.id} className="glass-card p-6 hover:scale-105 transition-transform duration-300">
              <div className="flex items-start justify-between mb-4">
                <div className="px-3 py-1 rounded-full bg-yellow-400/20 text-yellow-400 text-xs font-medium">
                  Upcoming
                </div>
                <Clock className="w-5 h-5 text-muted-foreground" />
              </div>

              <h3 className="text-xl font-bold mb-4 text-balance">{exam.title}</h3>

              <div className="space-y-3 mb-6">
                <div className="flex items-center gap-3 text-sm">
                  <Calendar className="w-4 h-4 text-primary" />
                  <span className="text-muted-foreground">{exam.date}</span>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <Clock className="w-4 h-4 text-secondary" />
                  <span className="text-muted-foreground">
                    {exam.time} • {exam.duration}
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
        </div>
      </div>

      {/* Recent Results */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold">Recent Results</h2>
          <Button variant="ghost" size="sm">
            View All
          </Button>
        </div>

        <Card className="glass-card p-6">
          <div className="space-y-4">
            {completedExams.map((exam) => (
              <div
                key={exam.id}
                className="flex items-center justify-between p-4 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors"
              >
                <div className="flex-1">
                  <div className="font-medium mb-1">{exam.title}</div>
                  <div className="text-sm text-muted-foreground">{exam.date}</div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <div className="text-2xl font-bold">
                      {exam.score}/{exam.maxScore}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {Math.round((exam.score / exam.maxScore) * 100)}%
                    </div>
                  </div>

                  <div
                    className={`px-3 py-1 rounded-full text-xs font-medium ${
                      exam.status === "passed" ? "bg-green-400/20 text-green-400" : "bg-red-400/20 text-red-400"
                    }`}
                  >
                    {exam.status === "passed" ? "Passed" : "Failed"}
                  </div>

                  <Button size="sm" variant="outline" className="bg-transparent">
                    <Eye className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  )
}
