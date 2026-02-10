"use client"

import { useRouter } from "next/navigation"
import { useState, useEffect } from "react"
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts"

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
} from "lucide-react"

export default function ReportsPage() {
  const router = useRouter()

  const [trendData, setTrendData] = useState<any[]>([])
  const [highlights, setHighlights] = useState<any>(null)

  const [dateRange, setDateRange] = useState("last-30-days")
  const [overviewStats, setOverviewStats] = useState<any>(null)
  const [examReports, setExamReports] = useState<any[]>([])
  const [violationTypes, setViolationTypes] = useState<any[]>([])
  const [loading, setLoading] = useState(false)

  const [customStart, setCustomStart] = useState("")
  const [customEnd, setCustomEnd] = useState("")
  const [searchText, setSearchText] = useState("")
  const [showFilters, setShowFilters] = useState(false)

  const BASE = "http://localhost:5000"

  function getDateRange(range: string) {
    if (range === "custom" && customStart && customEnd) {
      return { start: customStart, end: customEnd }
    }

    const end = new Date()
    const start = new Date()

    if (range === "last-7-days") start.setDate(end.getDate() - 7)
    if (range === "last-30-days") start.setDate(end.getDate() - 30)
    if (range === "last-90-days") start.setDate(end.getDate() - 90)

    return {
      start: start.toISOString().split("T")[0],
      end: end.toISOString().split("T")[0],
    }
  }

  async function loadReports() {
    try {
      setLoading(true)

      const { start, end } = getDateRange(dateRange)

      const [overviewRes, examRes] = await Promise.all([
        fetch(`${BASE}/api/reports/overview?start=${start}&end=${end}`),
        fetch(`${BASE}/api/reports/exams?start=${start}&end=${end}`),
      ])

      const overview = await overviewRes.json()
      const exams = await examRes.json()

      setOverviewStats({
        totalExams: overview.cards.totalExams,
        totalCandidates: overview.cards.totalCandidates,
        avgPassRate: overview.cards.avgPassRate,
        violations: overview.cards.violations,
        examsChange: overview.cards.changes.exams,
        candidatesChange: overview.cards.changes.candidates,
        passRateChange: "0%",
        violationsChange: "0%",
      })

      setTrendData(overview.charts.performanceTrend || [])
      setViolationTypes(overview.charts.violationBreakdown || [])
      setHighlights(overview.highlights || null)
      setExamReports(Array.isArray(exams) ? exams : [])

    } catch (err) {
      console.error("Failed to load reports:", err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadReports()
  }, [dateRange])

  const filteredExams = examReports.filter((exam) => {
    const name = exam.name || exam.exam_name || ""
    return name.toLowerCase().includes(searchText.toLowerCase())
  })

  return (
    <div className="p-8 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold mb-2">
            Reports & <span className="text-gradient">Analytics</span>
          </h1>
          <p className="text-muted-foreground">
            Comprehensive examination insights and statistics
          </p>
        </div>

        <div className="flex gap-3">
          <Button
            variant="outline"
            onClick={() => setShowFilters((prev) => !prev)}
          >
            <Filter className="w-4 h-4 mr-2" />
            Filter
          </Button>

          <Button
            onClick={() => {
              const { start, end } = getDateRange(dateRange)
              window.open(`${BASE}/api/reports/export?start=${start}&end=${end}`)
            }}
          >
            <Download className="w-4 h-4 mr-2" />
            Export Report
          </Button>
        </div>
      </div>

      {/* Filters */}
      {showFilters && (
        <Card className="p-4">
          <div className="flex items-center gap-4">
            <Calendar className="w-5 h-5 text-muted-foreground" />
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              className="px-4 py-2 rounded-lg border"
            >
              <option value="last-7-days">Last 7 Days</option>
              <option value="last-30-days">Last 30 Days</option>
              <option value="last-90-days">Last 90 Days</option>
              <option value="custom">Custom Range</option>
            </select>
          </div>
        </Card>
      )}

      {/* Overview Cards */}
      {overviewStats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          <Card className="p-6">
            <div className="text-3xl font-bold">{overviewStats.totalExams}</div>
            <div className="text-sm text-muted-foreground">Total Exams</div>
          </Card>

          <Card className="p-6">
            <div className="text-3xl font-bold">{overviewStats.totalCandidates}</div>
            <div className="text-sm text-muted-foreground">Total Candidates</div>
          </Card>

          <Card className="p-6">
            <div className="text-3xl font-bold">{overviewStats.avgPassRate}%</div>
            <div className="text-sm text-muted-foreground">Avg Pass Rate</div>
          </Card>

          <Card className="p-6">
            <div className="text-3xl font-bold">{overviewStats.violations}</div>
            <div className="text-sm text-muted-foreground">Violations</div>
          </Card>
        </div>
      )}

      {/* Exam Table */}
      <Card className="p-6">
        <h2 className="text-xl font-bold mb-4">Exam Reports</h2>

        <Input
          placeholder="Search exams..."
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          className="mb-4"
        />

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr>
                <th>Name</th>
                <th>Date</th>
                <th>Candidates</th>
                <th>Avg Score</th>
                <th>Pass Rate</th>
                <th>Violations</th>
              </tr>
            </thead>
            <tbody>
              {filteredExams.map((exam) => (
                <tr key={exam.id}>
                  <td>{exam.name}</td>
                  <td>{new Date(exam.date).toLocaleDateString()}</td>
                  <td>{exam.candidates}</td>
                  <td>{exam.avgScore}%</td>
                  <td>{exam.passRate}%</td>
                  <td>{exam.violations}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}
