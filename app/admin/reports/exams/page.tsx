"use client"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Download } from "lucide-react"

export default function ExamsReportPage() {
  const router = useRouter() 
  const [exams, setExams] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchExams = async () => {
      try {
        const end = new Date()
        const start = new Date()
        start.setDate(end.getDate() - 30)

        const startDate = start.toISOString().split("T")[0]
        const endDate = end.toISOString().split("T")[0]

        const res = await fetch(
          `http://127.0.0.1:5000/api/reports/exams?start=${startDate}&end=${endDate}`
        )

        const data = await res.json()
        setExams(Array.isArray(data) ? data : [])
      } catch (err) {
        console.error("Failed to load exams report", err)
      } finally {
        setLoading(false)
      }
    }

    fetchExams()
  }, [])

  return (
    <div className="p-8 space-y-6">
      <h1 className="text-3xl font-bold">Total Exams Conducted</h1>

      <Card className="glass-card p-6">
        {loading ? (
          <p className="text-muted-foreground">Loading exams...</p>
        ) : exams.length === 0 ? (
          <p className="text-muted-foreground">No exams found</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-3 px-4">Exam</th>
                  <th className="text-left py-3 px-4">Date</th>
                  <th className="text-center py-3 px-4">Candidates</th>
                  <th className="text-center py-3 px-4">Avg Score</th>
                  <th className="text-center py-3 px-4">Pass Rate</th>
                  <th className="text-center py-3 px-4">Violations</th>
                  <th className="text-right py-3 px-4">Action</th>
                </tr>
              </thead>

              <tbody>
                {exams.map((exam) => (
                  <tr
                    key={exam.id}
                    className="border-b border-border/50 hover:bg-muted/30"
                  >
                    <td
  className="py-3 px-4 font-medium text-blue-400 cursor-pointer hover:underline"
  onClick={() => router.push(`/admin/reports/exams/${exam.id}`)}
>
  {exam.name}
</td>


                    <td className="py-3 px-4 text-muted-foreground">
                      {new Date(exam.date).toLocaleString("en-IN", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </td>

                    <td className="py-3 px-4 text-center">
                      {exam.candidates}
                    </td>

                    <td className="py-3 px-4 text-center">
                      {Number(exam.avgScore || 0).toFixed(1)}%
                    </td>

                    <td className="py-3 px-4 text-center">
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-medium ${
                          exam.passRate >= 80
                            ? "bg-green-400/20 text-green-400"
                            : exam.passRate >= 60
                            ? "bg-yellow-400/20 text-yellow-400"
                            : "bg-red-400/20 text-red-400"
                        }`}
                      >
                        {Number(exam.passRate || 0).toFixed(1)}%
                      </span>
                    </td>

                    <td className="py-3 px-4 text-center">
                      {exam.violations}
                    </td>

                    <td className="py-3 px-4 text-right">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() =>
                          window.open(
                            `http://127.0.0.1:5000/api/reports/export/exam/${exam.id}`
                          )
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
        )}
      </Card>
    </div>
  )
}
