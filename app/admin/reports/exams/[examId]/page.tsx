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
  const [insights, setInsights] = useState<any>(null);
  const totalCandidates = candidates.length;

  const avgScore =
    totalCandidates === 0
      ? 0
      : (
        candidates.reduce((s, c) => s + Number(c.score || 0), 0) /
        totalCandidates
      ).toFixed(1);

  const passCount = candidates.filter(c => c.result === "PASS").length;

  const totalViolations = candidates.reduce(
    (s, c) => s + Number(c.violations || 0),
    0
  );


  useEffect(() => {
    async function loadInsights() {
      const res = await fetch(
        `http://127.0.0.1:5000/api/reports/exams/${examId}/insights`
      );
      const data = await res.json();
      setInsights(data);
    }

    loadInsights();
  }, [examId]);

  useEffect(() => {
    if (!examId) return

    const fetchCandidates = async () => {
      try {
        const res = await fetch(
          `http://127.0.0.1:5000/api/reports/exams/${examId}/candidates`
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
            <p className="text-2xl font-bold">{avgScore}%</p>
          </Card>

          <Card className="glass-card p-4">
            <p className="text-sm text-muted-foreground">Passed</p>
            <p className="text-2xl font-bold text-green-400">{passCount}</p>
          </Card>

          <Card className="glass-card p-4">
            <p className="text-sm text-muted-foreground">Total Violations</p>
            <p className="text-2xl font-bold text-red-400">
              {totalViolations}
            </p>
          </Card>
        </div>
      )}


      <Card className="glass-card p-6">
        {loading ? (
          <p className="text-muted-foreground">Loading candidates...</p>
        ) : candidates.length === 0 ? (
          <p className="text-muted-foreground">
            No candidates attempted this exam
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-3 px-4">Name</th>
                  <th className="text-left py-3 px-4">Email</th>
                  <th className="text-center py-3 px-4">Score</th>
                  <th className="text-center py-3 px-4">Result</th>
                  <th className="text-center py-3 px-4">Violations</th>
                </tr>
              </thead>

              <tbody>
                {candidates.map((c) => (
                  <tr
                    key={c.userId}
                    className="border-b border-border/50 hover:bg-muted/30"
                  >
                    <td className="py-3 px-4 font-medium">{c.name}</td>
                    <td className="py-3 px-4 text-muted-foreground">
                      {c.email}
                    </td>
                    <td className="py-3 px-4 text-center">
                      {Number(c.score || 0).toFixed(1)}%
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-medium ${c.result === "PASS"
                            ? "bg-green-400/20 text-green-400"
                            : "bg-red-400/20 text-red-400"
                          }`}
                      >
                        {c.result}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-center">
                      {c.violations}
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
