"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

export default function ExamCandidatesPage() {
  const { examId } = useParams()
  const router = useRouter()

  const [candidates, setCandidates] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [insights, setInsights] = useState<any>(null)

  const totalCandidates = candidates.length

  const openedCount = candidates.filter(
    c => c.attemptState === "in_progress"
  ).length

  const submittedCount = candidates.filter(
    c => c.attemptState === "submitted"
  ).length

  const completionRate =
    totalCandidates === 0
      ? 0
      : Math.round((submittedCount / totalCandidates) * 100)

  const submittedCandidates = candidates.filter(
    c => c.attemptState === "submitted"
  )

  const avgScoreValue =
    submittedCandidates.length === 0
      ? null
      : submittedCandidates.reduce(
          (s, c) => s + Number(c.score || 0),
          0
        ) / submittedCandidates.length

  const passCount = submittedCandidates.filter(
    c => Number(c.score) >= 40
  ).length

  const passPercentage =
    submittedCandidates.length === 0
      ? null
      : Math.round((passCount / submittedCandidates.length) * 100)

  const totalViolations = candidates.reduce(
    (s, c) => s + Number(c.violations || 0),
    0
  )

  // ---------------- Load Insights ----------------
  useEffect(() => {
    async function loadInsights() {
      const res = await fetch(
        `http://localhost:5000/api/reports/exams/${examId}/insights`
      )
      const data = await res.json()
      setInsights(data)
    }

    if (examId) loadInsights()
  }, [examId])

  // ---------------- Load Candidates ----------------
  useEffect(() => {
    if (!examId) return

    const fetchCandidates = async () => {
      try {
        const res = await fetch(
          `http://localhost:5000/api/reports/exams/${examId}/candidates`
        )
        const data = await res.json()
        setCandidates(Array.isArray(data) ? data : [])
      } catch (err) {
        console.error("Failed to load candidates", err)
      } finally {
        setLoading(false)
      }
    }

    fetchCandidates()
  }, [examId])

  return (
    <div className="p-8 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">
          Exam Candidates (Exam ID: {examId})
        </h1>

        <Button variant="outline" onClick={() => router.back()}>
          ← Back
        </Button>
      </div>

      {/* Exam Health */}
      <Card className="glass-card p-4">
        <p className="text-sm text-muted-foreground">Exam Health</p>
        <p className="text-lg font-medium">
          {avgScoreValue === null
            ? "No submissions yet"
            : avgScoreValue >= 70
            ? "Easy–Moderate exam, strong performance"
            : avgScoreValue >= 50
            ? "Moderate difficulty, average performance"
            : "High difficulty, needs review"}
        </p>
      </Card>

      {/* Exam Insights */}
      {insights && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="glass-card p-4">
            <p className="text-sm text-muted-foreground">Total Questions</p>
            <p className="text-2xl font-bold">{insights.totalQuestions}</p>
          </Card>

          <Card className="glass-card p-4">
            <p className="text-sm text-muted-foreground">MCQ</p>
            <p className="text-2xl font-bold">{insights.mcq}</p>
          </Card>

          <Card className="glass-card p-4">
            <p className="text-sm text-muted-foreground">Subjective</p>
            <p className="text-2xl font-bold">{insights.subjective}</p>
          </Card>

          <Card className="glass-card p-4">
            <p className="text-sm text-muted-foreground">Coding</p>
            <p className="text-2xl font-bold">{insights.coding}</p>
          </Card>
        </div>
      )}

      {/* Performance Summary */}
      {!loading && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">

          <Card className="glass-card p-4">
            <p className="text-sm text-muted-foreground">Total Candidates</p>
            <p className="text-2xl font-bold">{totalCandidates}</p>
          </Card>

          <Card className="glass-card p-4">
            <p className="text-sm text-muted-foreground">Average Score</p>
            <p className="text-2xl font-bold">
              {avgScoreValue === null ? "—" : `${avgScoreValue.toFixed(1)}%`}
            </p>
          </Card>

          <Card className="glass-card p-4">
            <p className="text-sm text-muted-foreground">Passed</p>
            <p className="text-2xl font-bold text-green-400">
              {passPercentage === null
                ? "—"
                : `${passCount} (${passPercentage}%)`}
            </p>
          </Card>

          <Card className="glass-card p-4">
            <p className="text-sm text-muted-foreground">Total Violations</p>
            <p className="text-2xl font-bold text-red-400">
              {totalViolations}
            </p>
          </Card>

          <Card className="glass-card p-4">
            <p className="text-sm text-muted-foreground">Opened</p>
            <p className="text-2xl font-bold">{openedCount}</p>
          </Card>

          <Card className="glass-card p-4">
            <p className="text-sm text-muted-foreground">Submitted</p>
            <p className="text-2xl font-bold">{submittedCount}</p>
          </Card>

          <Card className="glass-card p-4">
            <p className="text-sm text-muted-foreground">Completion Rate</p>
            <p className="text-2xl font-bold text-blue-400">
              {completionRate}%
            </p>
          </Card>

        </div>
      )}

      {/* Candidates Table */}
      <Card className="glass-card p-6">
        {loading ? (
          <p className="text-muted-foreground">Loading candidates...</p>
        ) : candidates.length === 0 ? (
          <p className="text-muted-foreground">
            No candidates registered for this exam
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-3 px-4">Name</th>
                  <th className="text-left py-3 px-4">Email</th>
                  <th className="text-center py-3 px-4">Attempt Status</th>
                  <th className="text-center py-3 px-4">Score</th>
                  <th className="text-center py-3 px-4">Result</th>
                  <th className="text-center py-3 px-4">Violations</th>
                  <th className="text-center py-3 px-4">Risk</th>
                  <th className="text-center py-3 px-4">Action</th>
                </tr>
              </thead>

              <tbody>
                {candidates.map(c => (
                  <tr key={c.userId} className="border-b border-border/50 hover:bg-muted/30">
                    <td className="py-3 px-4 font-medium">{c.name}</td>
                    <td className="py-3 px-4 text-muted-foreground">{c.email}</td>

                    <td className="py-3 px-4 text-center">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        c.attemptState === "submitted"
                          ? "bg-green-400/20 text-green-400"
                          : c.attemptState === "in_progress"
                          ? "bg-yellow-400/20 text-yellow-400"
                          : "bg-muted text-muted-foreground"
                      }`}>
                        {c.attemptState}
                      </span>
                    </td>

                    <td className="py-3 px-4 text-center">
                      {c.attemptState === "submitted"
                        ? `${Number(c.score).toFixed(1)}%`
                        : "—"}
                    </td>

                    <td className="py-3 px-4 text-center">
                      {c.attemptState === "submitted" ? (
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          Number(c.score) >= 40
                            ? "bg-green-400/20 text-green-400"
                            : "bg-red-400/20 text-red-400"
                        }`}>
                          {Number(c.score) >= 40 ? "PASS" : "FAIL"}
                        </span>
                      ) : "—"}
                    </td>

                    <td className={`py-3 px-4 text-center ${
                      c.violations > 0 ? "text-red-400" : "text-green-400"
                    }`}>
                      {c.violations}
                    </td>

                    <td className="py-3 px-4 text-center">
                      {c.attemptState === "submitted" ? (
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          c.riskLevel === "HIGH"
                            ? "bg-red-400/20 text-red-400"
                            : c.riskLevel === "MEDIUM"
                            ? "bg-yellow-400/20 text-yellow-400"
                            : "bg-green-400/20 text-green-400"
                        }`}>
                          {c.riskLevel}
                        </span>
                      ) : "—"}
                    </td>

                    <td className="py-3 px-4 text-center">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          router.push(
                            `/admin/reports/exams/${examId}/candidates/${c.userId}`
                          )
                        }
                      >
                        View Question Breakdown
                      </Button>
                    </td>

                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  )
}
