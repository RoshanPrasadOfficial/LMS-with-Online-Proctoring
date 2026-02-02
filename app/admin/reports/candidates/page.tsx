"use client"

import { useEffect, useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { useRouter } from "next/navigation"

export default function CandidatesReportPage() {
  const [candidates, setCandidates] = useState<any[]>([])
  const router = useRouter()

  useEffect(() => {
    fetch("http://localhost:5000/api/reports/candidates?start=2026-01-01&end=2026-12-31")
      .then(res => res.json())
      .then(data => setCandidates(data))
  }, [])

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-6">Total Candidates</h1>

      <Card className="glass-card p-6">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border">
              <th className="text-left p-3">Name</th>
              <th className="text-left p-3">Email</th>
              <th className="text-center p-3">Exams Attempted</th>
              <th className="text-right p-3">Action</th>
            </tr>
          </thead>
          <tbody>
            {candidates.map(c => (
              <tr key={c.id} className="border-b border-border/50">
                <td className="p-3">{c.name}</td>
                <td className="p-3 text-muted-foreground">{c.email}</td>
                <td className="p-3 text-center">{c.examsAttempted}</td>
                <td className="p-3 text-right">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() =>
                      router.push(`/admin/reports/candidates/${c.id}`)
                    }
                  >
                    View Exams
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
