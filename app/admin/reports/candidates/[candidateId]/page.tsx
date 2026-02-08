"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

export default function CandidateExamsPage() {
  const { candidateId } = useParams()
  const router = useRouter()
  const [exams, setExams] = useState<any[]>([])

  useEffect(() => {
    fetch(
      `http://127.0.0.1:5000/api/reports/candidates/${candidateId}/exams`
    )
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) {
          setExams(data)
        } else {
          setExams([])
          console.error("Expected array, got:", data)
        }
      })

  }, [candidateId])

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold">
          Exams Attempted (Candidate ID: {candidateId})
        </h1>

        <Button variant="outline" onClick={() => router.back()}>
          ← Back
        </Button>
      </div>

      <Card className="glass-card p-6">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border">
              <th className="text-left p-3">Exam</th>
              <th className="text-left p-3">Date</th>
              <th className="text-center p-3">Score</th>
              <th className="text-center p-3">Result</th>
              <th className="text-center p-3">Violations</th>
              <th className="text-right p-3">Action</th>
            </tr>
          </thead>
          <tbody>
            {Array.isArray(exams) && exams.map(exam => (

              <tr key={exam.examId} className="border-b border-border/50">
                <td className="p-3 font-medium">{exam.examName}</td>
                <td className="p-3 text-muted-foreground">
                  {new Date(exam.date).toLocaleString()}
                </td>
                <td className="p-3 text-center">{exam.score}%</td>
                <td className="p-3 text-center">
                  <span
                    className={`px-2 py-1 rounded-full text-xs font-medium ${exam.result === "PASS"
                        ? "bg-green-400/20 text-green-400"
                        : "bg-red-400/20 text-red-400"
                      }`}
                  >
                    {exam.result}
                  </span>
                </td>
                <td className="p-3 text-center">{exam.violations}</td>
                <td className="p-3 text-right">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() =>
                      router.push(`/admin/reports/exams/${exam.examId}`)
                    }
                  >
                    View Exam
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  )
}
