"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function CandidateAnswersPage() {
  const { examId, userId } = useParams();
  const router = useRouter();

const [answers, setAnswers] = useState<any[]>([]);
const [summary, setSummary] = useState<any>(null);


 useEffect(() => {
  if (!examId || !userId) return;

 fetch(
  `http://localhost:5000/api/reports/exams/${examId}/candidates/${userId}/answers`
)

    .then(res => res.json())
    .then(data => {
      setAnswers(data.questions || []);
      setSummary(data.summary || null);
    })
    .catch(err => console.error("Fetch error", err));
}, [examId, userId]);

  return (
    <div className="p-8 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Candidate Answers</h1>
        <Button variant="outline" onClick={() => router.back()}>
          ← Back
        </Button>
      </div>

      {/* Summary */}
      <Card className="glass-card p-4">
        <div className="grid grid-cols-3 text-center gap-4">
          <div>
            <p className="text-xs text-muted-foreground">Total Questions</p>
            <p className="text-xl font-bold">
              {summary?.totalQuestions ?? 0}
            </p>
          </div>

          <div>
            <p className="text-xs text-muted-foreground">Attempted</p>
            <p className="text-xl font-bold text-green-400">
              {summary?.attempted ?? 0}
            </p>
          </div>

          <div>
            <p className="text-xs text-muted-foreground">Skipped</p>
            <p className="text-xl font-bold text-red-400">
              {summary?.skipped ?? 0}
            </p>
          </div>
        </div>
      </Card>

      {/* Difficulty */}
      <Card className="glass-card p-4">
        <p className="text-sm text-muted-foreground mb-3">
          Question Difficulty Breakdown
        </p>

        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <p className="text-xs text-muted-foreground">Easy</p>
            <p className="text-xl font-bold text-green-400">
              {answers.filter(q => q.difficulty === "easy").length}
            </p>
          </div>

          <div>
            <p className="text-xs text-muted-foreground">Medium</p>
            <p className="text-xl font-bold text-yellow-400">
              {answers.filter(q => q.difficulty === "medium").length}
            </p>
          </div>

          <div>
            <p className="text-xs text-muted-foreground">Hard</p>
            <p className="text-xl font-bold text-red-400">
              {answers.filter(q => q.difficulty === "hard").length}
            </p>
          </div>
        </div>
      </Card>

      {/* Table */}
      <Card className="glass-card p-6">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border">
              <th className="text-left p-3">Question</th>
              <th className="text-center p-3">Type</th>
              <th className="text-center p-3">Difficulty</th>
              <th className="text-center p-3">Attempted</th>
              <th className="text-center p-3">Result</th>
            </tr>
          </thead>

          <tbody>
            {answers.map((q, i) => (
              <tr key={i} className="border-b border-border/50">
                <td className="p-3">{q.question}</td>
                <td className="p-3 text-center">{q.type}</td>

                <td className="p-3 text-center">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    q.difficulty === "easy"
                      ? "bg-green-400/20 text-green-400"
                      : q.difficulty === "medium"
                      ? "bg-yellow-400/20 text-yellow-400"
                      : "bg-red-400/20 text-red-400"
                  }`}>
                    {q.difficulty?.toUpperCase()}
                  </span>
                </td>

                <td className="p-3 text-center">
                  {q.attempted ? "Yes" : "No"}
                </td>

                <td className="p-3 text-center">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    q.result === "CORRECT"
                      ? "bg-green-400/20 text-green-400"
                      : q.result === "WRONG"
                      ? "bg-red-400/20 text-red-400"
                      : "bg-gray-400/20 text-gray-400"
                  }`}>
                    {q.result}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
