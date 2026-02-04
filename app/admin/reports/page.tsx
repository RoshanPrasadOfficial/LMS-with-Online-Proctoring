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
  Activity,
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

    const BASE = "http://127.0.0.1:5000"

const [summaryRes, examRes, violationRes, trendRes, highlightRes] = await Promise.all([
  fetch(`${BASE}/api/reports/summary?start=${start}&end=${end}`),
  fetch(`${BASE}/api/reports/exams?start=${start}&end=${end}`),
  fetch(`${BASE}/api/reports/violations/breakdown?start=${start}&end=${end}`),
  fetch(`${BASE}/api/reports/trends?start=${start}&end=${end}`),
  fetch(`${BASE}/api/reports/highlights?start=${start}&end=${end}`),
])



    const summary = await summaryRes.json()
    const exams = await examRes.json()
    const violations = await violationRes.json()
    const trends = await trendRes.json() 
    const highlightsData = await highlightRes.json()

    setOverviewStats(summary)
    setHighlights(highlightsData)

    setExamReports(Array.isArray(exams) ? exams : [])

    setViolationTypes(Array.isArray(violations) ? violations : [])
    setTrendData(Array.isArray(trends) ? trends : []) 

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
          <p className="text-muted-foreground">Comprehensive examination insights and statistics</p>
        </div>
        <div className="flex gap-3">
          <Button
  variant="outline"
  className="bg-transparent"
  onClick={() => setShowFilters((prev) => !prev)}
>
  <Filter className="w-4 h-4 mr-2" />
  Filter
</Button>

          <Button
  className="neon-glow"
  onClick={() => {
    const { start, end } = getDateRange(dateRange)
    window.open(`http://127.0.0.1:5000/api/reports/export?start=${start}&end=${end}`)

  }}
>

            <Download className="w-4 h-4 mr-2" />
            Export Report
          </Button>
        </div>
      </div>

      {/* Date Range Selector */}
      {showFilters && (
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
      </Card>)}

      {showFilters && dateRange === "custom" && (

  <div className="flex gap-3 mt-4">
    <Input
      type="date"
      value={customStart}
      onChange={(e) => setCustomStart(e.target.value)}
    />
    <Input
      type="date"
      value={customEnd}
      onChange={(e) => setCustomEnd(e.target.value)}
    />
    <Button onClick={loadReports}>Apply</Button>
  </div>
)}


      {/* Overview Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
       { loading && <p className="text-muted-foreground">Loading reports...</p>}
        {overviewStats && [
  {
    label: "Total Exams Conducted",
    value: overviewStats.totalExams,
    change: overviewStats.examsChange,
    icon: FileText,
    color: "text-blue-400",
    bgColor: "bg-blue-400/10",
  },
  {
    label: "Total Candidates",
    value: overviewStats.totalCandidates,
    change: overviewStats.candidatesChange,
    icon: Users,
    color: "text-cyan-400",
    bgColor: "bg-cyan-400/10",
  },
  {
    label: "Avg Pass Rate",
    value: overviewStats.avgPassRate + "%",
    change: overviewStats.passRateChange,
    icon: TrendingUp,
    color: "text-green-400",
    bgColor: "bg-green-400/10",
  },
  {
    label: "Violations",
    value: overviewStats.violations,
    change: overviewStats.violationsChange,
    icon: AlertTriangle,
    color: "text-red-400",
    bgColor: "bg-red-400/10",
  },
].map((stat, i) => (

          <Card
  key={i}
  className="glass-card p-6 hover:scale-105 transition-transform duration-300 cursor-pointer"
  onClick={() => {
  if (stat.label === "Total Exams Conducted") {
    router.push("/admin/reports/exams")
  }

  if (stat.label === "Total Candidates") {
    router.push("/admin/reports/candidates")
  }
}}

>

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
          <div className="space-y-3">
  {trendData.length === 0 && (
    <p className="text-muted-foreground text-sm">No trend data for this range</p>
  )}

 <div className="h-64">
  {trendData.length === 0 ? (
    <p className="text-muted-foreground text-sm">No trend data for this range</p>
  ) : (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={trendData}>
        <XAxis dataKey="date" />
        <YAxis />
        <Tooltip />
        <Line
          type="monotone"
          dataKey="avgScore"
          stroke="#7c8cff"
          strokeWidth={2}
          dot={{ r: 3 }}
        />
      </LineChart>
    </ResponsiveContainer>
  )}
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
            {Array.isArray(violationTypes) && violationTypes.map((violation, i) => (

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
            <Input
  placeholder="Search exams..."
  className="pl-10"
  value={searchText}
  onChange={(e) => setSearchText(e.target.value)}
/>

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
              {Array.isArray(filteredExams) && filteredExams.map((exam) => (

                <tr key={exam.id} className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                  <td className="py-4 px-4">
                    <div className="font-medium">{exam.name}</div>
                  </td>
                  <td className="py-4 px-4 text-muted-foreground">
  {new Date(exam.date).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })}
</td>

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
                    <Button
  size="sm"
  variant="ghost"
  onClick={() => window.open(`http://127.0.0.1:5000/api/reports/export/exam/${exam.id}`)
}
>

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
    <div className="text-2xl font-bold mb-1">
      {highlights?.mostCommonViolation?.type || "-"}
    </div>
    <div className="text-sm text-red-400">
      {highlights?.mostCommonViolation?.percentage ?? 0}% of all violations
    </div>
  </Card>

  <Card className="glass-card p-6">
    <h3 className="text-sm text-muted-foreground mb-2">Highest Pass Rate</h3>
    <div className="text-2xl font-bold mb-1">
      {highlights?.highestPassRateExam?.name || "-"}
    </div>
    <div className="text-sm text-green-400">
      {highlights?.highestPassRateExam?.passRate ?? 0}% pass rate
    </div>
  </Card>

  <Card className="glass-card p-6">
    <h3 className="text-sm text-muted-foreground mb-2">Peak Exam Time</h3>
    <div className="text-2xl font-bold mb-1">
      {highlights?.peakExamTime?.time || "-"}
    </div>
    <div className="text-sm text-blue-400">
      {highlights?.peakExamTime?.label || ""}
    </div>
  </Card>
</div>

    </div>
  )
}
