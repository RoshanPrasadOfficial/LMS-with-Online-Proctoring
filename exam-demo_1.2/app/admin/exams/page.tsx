"use client"

import { useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Plus,
  Search,
  FileText,
  Calendar,
  Users,
  Clock,
  MoreVertical,
  Edit,
  Trash2,
  Copy,
  Eye,
  Filter,
} from "lucide-react"
import Link from "next/link"

export default function ExamsPage() {
  const [searchQuery, setSearchQuery] = useState("")

  const exams = [
    {
      id: 1,
      title: "Data Structures Final Exam",
      date: "2025-01-15",
      duration: "120 min",
      candidates: 156,
      questions: 50,
      status: "completed",
      type: "MCQ",
    },
    {
      id: 2,
      title: "Machine Learning Midterm",
      date: "2025-01-20",
      duration: "90 min",
      candidates: 89,
      questions: 40,
      status: "active",
      type: "Mixed",
    },
    {
      id: 3,
      title: "Database Systems Quiz",
      date: "2025-01-25",
      duration: "60 min",
      candidates: 203,
      questions: 30,
      status: "scheduled",
      type: "MCQ",
    },
    {
      id: 4,
      title: "Web Development Final",
      date: "2025-01-22",
      duration: "150 min",
      candidates: 178,
      questions: 60,
      status: "active",
      type: "Coding",
    },
    {
      id: 5,
      title: "Algorithm Design Test",
      date: "2025-02-01",
      duration: "90 min",
      candidates: 134,
      questions: 35,
      status: "scheduled",
      type: "Subjective",
    },
  ]

  return (
    <div className="p-8 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold mb-2">
            Exam <span className="text-gradient">Management</span>
          </h1>
          <p className="text-muted-foreground">Create, manage, and monitor your examinations</p>
        </div>
        <Link href="/admin/exams/create">
          <Button className="neon-glow">
            <Plus className="w-4 h-4 mr-2" />
            Create Exam
          </Button>
        </Link>
      </div>

      {/* Filters */}
      <Card className="glass-card p-4">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search exams..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <Button variant="outline" className="bg-transparent">
            <Filter className="w-4 h-4 mr-2" />
            Filter
          </Button>
        </div>
      </Card>

      {/* Exams Grid */}
      <div className="grid lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {exams.map((exam) => (
          <Card key={exam.id} className="glass-card p-6 hover:scale-105 transition-transform duration-300">
            <div className="flex items-start justify-between mb-4">
              <div
                className={`px-3 py-1 rounded-full text-xs font-medium ${
                  exam.status === "active"
                    ? "bg-green-400/20 text-green-400"
                    : exam.status === "completed"
                      ? "bg-blue-400/20 text-blue-400"
                      : "bg-yellow-400/20 text-yellow-400"
                }`}
              >
                {exam.status.charAt(0).toUpperCase() + exam.status.slice(1)}
              </div>
              <button className="text-muted-foreground hover:text-foreground">
                <MoreVertical className="w-5 h-5" />
              </button>
            </div>

            <h3 className="text-xl font-bold mb-4 text-balance">{exam.title}</h3>

            <div className="space-y-3">
              <div className="flex items-center gap-3 text-sm">
                <Calendar className="w-4 h-4 text-primary" />
                <span className="text-muted-foreground">{exam.date}</span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <Clock className="w-4 h-4 text-secondary" />
                <span className="text-muted-foreground">{exam.duration}</span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <Users className="w-4 h-4 text-accent" />
                <span className="text-muted-foreground">{exam.candidates} candidates</span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <FileText className="w-4 h-4 text-chart-4" />
                <span className="text-muted-foreground">
                  {exam.questions} questions • {exam.type}
                </span>
              </div>
            </div>

            <div className="flex gap-2 mt-6">
              <Button size="sm" variant="outline" className="flex-1 bg-transparent">
                <Eye className="w-4 h-4 mr-1" />
                View
              </Button>
              <Button size="sm" variant="outline" className="bg-transparent">
                <Edit className="w-4 h-4" />
              </Button>
              <Button size="sm" variant="outline" className="bg-transparent">
                <Copy className="w-4 h-4" />
              </Button>
              <Button size="sm" variant="outline" className="bg-transparent text-destructive">
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}
