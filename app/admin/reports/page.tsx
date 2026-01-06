"use client"

import { useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Download,
  FileText,
  TrendingUp,
  Users,
  AlertTriangle,
  Calendar,
  Filter,
  BarChart3,
  PieChart,
  Activity,
} from "lucide-react"

export default function ReportsPage() {
  const [dateRange, setDateRange] = useState("last-30-days")

  const overviewStats = [
    {
      label: "Total Exams Conducted",
      value: "156",
      change: "+12%",
      icon: FileText,
      color: "text-blue-400",
      bgColor: "bg-blue-400/10",
    },
    {
      label: "Total Candidates",
      value: "2,847",
      change: "+8%",
      icon: Users,
      color: "text-cyan-400",
      bgColor: "bg-cyan-400/10",
    },
    {
      label: "Avg Pass Rate",
      value: "78.4%",
      change: "+3.2%",
      icon: TrendingUp,
      color: "text-green-400",
      bgColor: "bg-green-400/10",
    },
    {
      label: "Violations",
      value: "247",
      change: "-5%",
      icon: AlertTriangle,
      color: "text-red-400",
      bgColor: "bg-red-400/10",
    },
  ]

  const examReports = [
    {
      id: 1,
      name: "Data Structures Final",
      date: "2025-01-15",
      candidates: 156,
      avgScore: 82.5,
      passRate: 85,
      violations: 12,
    },
    {
      id: 2,
      name: "Machine Learning Midterm",
      date: "2025-01-20",
      candidates: 89,
      avgScore: 76.3,
      passRate: 78,
      violations: 8,
    },
    {
      id: 3,
      name: "Database Systems Quiz",
      date: "2025-01-10",
      candidates: 203,
      avgScore: 88.1,
      passRate: 92,
      violations: 5,
    },
    {
      id: 4,
      name: "Web Development Final",
      date: "2025-01-22",
      candidates: 178,
      avgScore: 74.8,
      passRate: 72,
      violations: 23,
    },
  ]

  const violationTypes = [
    { type: "Multiple Faces", count: 89, percentage: 36 },
    { type: "Tab Switching", count: 76, percentage: 31 },
    { type: "Voice Detected", count: 45, percentage: 18 },
    { type: "Looking Away", count: 37, percentage: 15 },
  ]

  return (
    <div className="p-8 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold mb-2">
            Reports & <span className="text-gradient">Analytics</span>
          </h1>
          <p className="text-muted-foreground">Comprehensive examination insights and statistics</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" className="bg-transparent">
            <Filter className="w-4 h-4 mr-2" />
            Filter
          </Button>
          <Button className="neon-glow">
            <Download className="w-4 h-4 mr-2" />
            Export Report
          </Button>
        </div>
      </div>

      {/* Date Range Selector */}
      <Card className="glass-card p-4">
        <div className="flex items-center gap-4">
          <Calendar className="w-5 h-5 text-muted-foreground" />
          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            className="px-4 py-2 rounded-lg bg-input border border-border text-foreground"
          >
            <option value="last-7-days">Last 7 Days</option>
            <option value="last-30-days">Last 30 Days</option>
            <option value="last-90-days">Last 90 Days</option>
            <option value="custom">Custom Range</option>
          </select>
        </div>
      </Card>

      {/* Overview Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        {overviewStats.map((stat, i) => (
          <Card key={i} className="glass-card p-6 hover:scale-105 transition-transform duration-300">
            <div className={`w-12 h-12 rounded-xl ${stat.bgColor} flex items-center justify-center mb-4`}>
              <stat.icon className={`w-6 h-6 ${stat.color}`} />
            </div>
            <div className="text-3xl font-bold mb-1">{stat.value}</div>
            <div className="text-sm text-muted-foreground mb-2">{stat.label}</div>
            <div className="text-xs text-green-400 font-medium">{stat.change} from last period</div>
          </Card>
        ))}
      </div>

      {/* Charts Section */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Performance Trends */}
        <Card className="glass-card p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-primary" />
              Performance Trends
            </h2>
            <Button variant="ghost" size="sm">
              <BarChart3 className="w-4 h-4" />
            </Button>
          </div>
          <div className="aspect-video rounded-lg bg-muted/30 flex items-center justify-center">
            <div className="text-center">
              <Activity className="w-16 h-16 text-muted-foreground mx-auto mb-3" />
              <p className="text-sm text-muted-foreground">Score trends over time</p>
            </div>
          </div>
        </Card>

        {/* Violation Breakdown */}
        <Card className="glass-card p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-red-400" />
              Violation Breakdown
            </h2>
            <Button variant="ghost" size="sm">
              <PieChart className="w-4 h-4" />
            </Button>
          </div>
          <div className="space-y-4">
            {violationTypes.map((violation, i) => (
              <div key={i} className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium">{violation.type}</span>
                  <span className="text-muted-foreground">
                    {violation.count} ({violation.percentage}%)
                  </span>
                </div>
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <div
                    className={`h-full transition-all ${
                      i === 0 ? "bg-red-400" : i === 1 ? "bg-yellow-400" : i === 2 ? "bg-orange-400" : "bg-purple-400"
                    }`}
                    style={{ width: `${violation.percentage}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Exam Reports Table */}
      <Card className="glass-card p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold">Exam Reports</h2>
          <div className="relative w-64">
            <Input placeholder="Search exams..." className="pl-10" />
            <FileText className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Exam Name</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Date</th>
                <th className="text-center py-3 px-4 text-sm font-medium text-muted-foreground">Candidates</th>
                <th className="text-center py-3 px-4 text-sm font-medium text-muted-foreground">Avg Score</th>
                <th className="text-center py-3 px-4 text-sm font-medium text-muted-foreground">Pass Rate</th>
                <th className="text-center py-3 px-4 text-sm font-medium text-muted-foreground">Violations</th>
                <th className="text-right py-3 px-4 text-sm font-medium text-muted-foreground">Action</th>
              </tr>
            </thead>
            <tbody>
              {examReports.map((exam) => (
                <tr key={exam.id} className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                  <td className="py-4 px-4">
                    <div className="font-medium">{exam.name}</div>
                  </td>
                  <td className="py-4 px-4 text-muted-foreground">{exam.date}</td>
                  <td className="py-4 px-4 text-center">{exam.candidates}</td>
                  <td className="py-4 px-4 text-center font-medium">{exam.avgScore}%</td>
                  <td className="py-4 px-4 text-center">
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${
                        exam.passRate >= 80
                          ? "bg-green-400/20 text-green-400"
                          : exam.passRate >= 60
                            ? "bg-yellow-400/20 text-yellow-400"
                            : "bg-red-400/20 text-red-400"
                      }`}
                    >
                      {exam.passRate}%
                    </span>
                  </td>
                  <td className="py-4 px-4 text-center">
                    <span className={exam.violations > 10 ? "text-red-400 font-medium" : ""}>{exam.violations}</span>
                  </td>
                  <td className="py-4 px-4 text-right">
                    <Button size="sm" variant="ghost">
                      <Download className="w-4 h-4 mr-1" />
                      Export
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Quick Stats Grid */}
      <div className="grid md:grid-cols-3 gap-6">
        <Card className="glass-card p-6">
          <h3 className="text-sm text-muted-foreground mb-2">Most Common Violation</h3>
          <div className="text-2xl font-bold mb-1">Multiple Faces</div>
          <div className="text-sm text-red-400">36% of all violations</div>
        </Card>

        <Card className="glass-card p-6">
          <h3 className="text-sm text-muted-foreground mb-2">Highest Pass Rate</h3>
          <div className="text-2xl font-bold mb-1">Database Systems</div>
          <div className="text-sm text-green-400">92% pass rate</div>
        </Card>

        <Card className="glass-card p-6">
          <h3 className="text-sm text-muted-foreground mb-2">Peak Exam Time</h3>
          <div className="text-2xl font-bold mb-1">10:00 AM</div>
          <div className="text-sm text-blue-400">Most scheduled exams</div>
        </Card>
      </div>
    </div>
  )
}
