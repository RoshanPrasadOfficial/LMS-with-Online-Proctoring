"use client"

import { useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Search, Filter, Plus, Mail, MoreVertical, CheckCircle, XCircle, Clock, Upload } from "lucide-react"

export default function CandidatesPage() {
  const [searchQuery, setSearchQuery] = useState("")

  const candidates = [
    {
      id: 1,
      name: "John Smith",
      email: "john.smith@university.edu",
      studentId: "ST2025001",
      examsCompleted: 12,
      avgScore: 85,
      violations: 3,
      status: "active",
    },
    {
      id: 2,
      name: "Sarah Johnson",
      email: "sarah.j@university.edu",
      studentId: "ST2025002",
      examsCompleted: 15,
      avgScore: 92,
      violations: 0,
      status: "active",
    },
    {
      id: 3,
      name: "Mike Chen",
      email: "mike.chen@university.edu",
      studentId: "ST2025003",
      examsCompleted: 8,
      avgScore: 78,
      violations: 1,
      status: "active",
    },
    {
      id: 4,
      name: "Emma Davis",
      email: "emma.davis@university.edu",
      studentId: "ST2025004",
      examsCompleted: 10,
      avgScore: 88,
      violations: 0,
      status: "active",
    },
    {
      id: 5,
      name: "Alex Rodriguez",
      email: "alex.r@university.edu",
      studentId: "ST2025005",
      examsCompleted: 6,
      avgScore: 65,
      violations: 8,
      status: "blocked",
    },
  ]

  return (
    <div className="p-8 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold mb-2">
            Candidate <span className="text-gradient">Management</span>
          </h1>
          <p className="text-muted-foreground">Manage and monitor all candidates</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" className="bg-transparent">
            <Upload className="w-4 h-4 mr-2" />
            Import CSV
          </Button>
          <Button className="neon-glow">
            <Plus className="w-4 h-4 mr-2" />
            Add Candidate
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Total Candidates", value: candidates.length, icon: CheckCircle, color: "text-blue-400" },
          {
            label: "Active",
            value: candidates.filter((c) => c.status === "active").length,
            icon: CheckCircle,
            color: "text-green-400",
          },
          {
            label: "Blocked",
            value: candidates.filter((c) => c.status === "blocked").length,
            icon: XCircle,
            color: "text-red-400",
          },
          {
            label: "Pending",
            value: candidates.filter((c) => c.status === "pending").length,
            icon: Clock,
            color: "text-yellow-400",
          },
        ].map((stat, i) => (
          <Card key={i} className="glass-card p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-muted/50 flex items-center justify-center">
                <stat.icon className={`w-5 h-5 ${stat.color}`} />
              </div>
              <div>
                <div className="text-2xl font-bold">{stat.value}</div>
                <div className="text-xs text-muted-foreground">{stat.label}</div>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Search & Filter */}
      <Card className="glass-card p-4">
        <div className="flex gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search candidates..."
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

      {/* Candidates Table */}
      <Card className="glass-card p-6">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Candidate</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Student ID</th>
                <th className="text-center py-3 px-4 text-sm font-medium text-muted-foreground">Exams</th>
                <th className="text-center py-3 px-4 text-sm font-medium text-muted-foreground">Avg Score</th>
                <th className="text-center py-3 px-4 text-sm font-medium text-muted-foreground">Violations</th>
                <th className="text-center py-3 px-4 text-sm font-medium text-muted-foreground">Status</th>
                <th className="text-right py-3 px-4 text-sm font-medium text-muted-foreground">Actions</th>
              </tr>
            </thead>
            <tbody>
              {candidates.map((candidate) => (
                <tr key={candidate.id} className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                  <td className="py-4 px-4">
                    <div>
                      <div className="font-medium">{candidate.name}</div>
                      <div className="text-sm text-muted-foreground">{candidate.email}</div>
                    </div>
                  </td>
                  <td className="py-4 px-4 text-muted-foreground">{candidate.studentId}</td>
                  <td className="py-4 px-4 text-center">{candidate.examsCompleted}</td>
                  <td className="py-4 px-4 text-center font-medium">{candidate.avgScore}%</td>
                  <td className="py-4 px-4 text-center">
                    <span className={candidate.violations > 0 ? "text-red-400 font-medium" : ""}>
                      {candidate.violations}
                    </span>
                  </td>
                  <td className="py-4 px-4 text-center">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium ${
                        candidate.status === "active"
                          ? "bg-green-400/20 text-green-400"
                          : candidate.status === "blocked"
                            ? "bg-red-400/20 text-red-400"
                            : "bg-yellow-400/20 text-yellow-400"
                      }`}
                    >
                      {candidate.status.charAt(0).toUpperCase() + candidate.status.slice(1)}
                    </span>
                  </td>
                  <td className="py-4 px-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Button size="sm" variant="ghost">
                        <Mail className="w-4 h-4" />
                      </Button>
                      <Button size="sm" variant="ghost">
                        <MoreVertical className="w-4 h-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}
