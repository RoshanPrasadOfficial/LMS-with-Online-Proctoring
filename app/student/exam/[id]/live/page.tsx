"use client"

import { useState, useEffect, use } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Clock, AlertTriangle, CheckCircle, ChevronLeft, ChevronRight, Flag, Shield, Camera } from "lucide-react"

export default function LiveExamPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const examId = resolvedParams.id;
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [timeLeft, setTimeLeft] = useState(5400) // 90 minutes in seconds
  const [answers, setAnswers] = useState<Record<number, string>>({})
  const [flagged, setFlagged] = useState<Set<number>>(new Set())
  const [questions, setQuestions] = useState<any[]>([]) // State for real questions
  const [aiStatus, setAiStatus] = useState({
    faceDetected: true,
    multipleFaces: false,
    lookingAway: false,
    voiceDetected: false,
    tabSwitch: false,
  })
  const [examInfo, setExamInfo] = useState<any>(null);  // Timer countdown
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0))
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  // Mock AI monitoring
  useEffect(() => {
    const interval = setInterval(() => {
      setAiStatus((prev) => ({
        ...prev,
        lookingAway: Math.random() > 0.9,
        voiceDetected: Math.random() > 0.95,
      }))
    }, 3000)
    return () => clearInterval(interval)
  }, [])

  // Fetch Questions from API
  useEffect(() => {
    const fetchExamData = async () => {
      const token = localStorage.getItem("accessToken");
      if (!examId || !token) return;

      try {
        // 1. Fetch Exam Info
        const infoRes = await fetch(`http://localhost:5000/api/exams/${examId}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const info = await infoRes.json();
        setExamInfo(info);
        
        // Use info.duration from your JSON (which is 90)
        if (info.duration) setTimeLeft(info.duration * 60);

        // 2. Fetch Questions (Using your specific route: /api/questions/exam/:id)
        const qRes = await fetch(`http://localhost:5000/api/questions/exam/${examId}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        
        if (!qRes.ok) throw new Error("Questions fetch failed");
        
        const qData = await qRes.json();
        setQuestions(qData); // This will hide the loading spinner
      } catch (err) {
        console.error("Failed to load exam data", err);
        setQuestions([]); // Prevents infinite loading on error
      }
    };

    fetchExamData();
  }, [examId]);
  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    const secs = seconds % 60
    return `${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`
  }

  const handleAnswerChange = (questionIndex: number, answer: string) => {
    setAnswers({ ...answers, [questionIndex]: answer })
  }

  const toggleFlag = (questionIndex: number) => {
    const newFlagged = new Set(flagged)
    if (newFlagged.has(questionIndex)) {
      newFlagged.delete(questionIndex)
    } else {
      newFlagged.add(questionIndex)
    }
    setFlagged(newFlagged)
  }

  const currentQ = questions[currentQuestion]
  const hasViolation = aiStatus.multipleFaces || aiStatus.lookingAway || aiStatus.voiceDetected || aiStatus.tabSwitch

if (!currentQ) {
  return (
    <div className="h-screen flex items-center justify-center bg-background">
      <div className="text-center space-y-4">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary mx-auto"></div>
        <p className="text-muted-foreground font-medium">Loading exam questions...</p>
      </div>
    </div>
  )
}
  return (
    <div className="h-screen flex flex-col bg-background">
      {/* Top Bar */}
      <div className="glass border-b border-border/50 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold">{examInfo?.exam_name || "Exam"}</h1>
            <p className="text-sm text-muted-foreground">
              Question {currentQuestion + 1} of {questions.length}
            </p>
          </div>

          <div className="flex items-center gap-6">
            {/* AI Status Indicators */}
            <div className="flex items-center gap-3">
              <div
                className={`flex items-center gap-2 px-3 py-2 rounded-lg ${
                  aiStatus.faceDetected ? "bg-green-400/20" : "bg-red-400/20"
                }`}
              >
                <Camera className={`w-4 h-4 ${aiStatus.faceDetected ? "text-green-400" : "text-red-400"}`} />
                <span className={`text-xs font-medium ${aiStatus.faceDetected ? "text-green-400" : "text-red-400"}`}>
                  {aiStatus.faceDetected ? "Face OK" : "No Face"}
                </span>
              </div>

              {hasViolation && (
                <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-red-400/20 animate-pulse">
                  <AlertTriangle className="w-4 h-4 text-red-400" />
                  <span className="text-xs font-medium text-red-400">Violation Detected</span>
                </div>
              )}

              <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-primary/20">
                <Shield className="w-4 h-4 text-primary" />
                <span className="text-xs font-medium text-primary">AI Monitoring</span>
              </div>
            </div>

            {/* Timer */}
            <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-muted/50">
              <Clock className="w-5 h-5 text-primary" />
              <span className="text-lg font-mono font-bold">{formatTime(timeLeft)}</span>
            </div>

            <Button variant="destructive" size="sm">
              Submit Exam
            </Button>
          </div>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Question Panel */}
        <div className="flex-1 p-6 overflow-y-auto">
          <Card className="glass-card p-8 max-w-4xl mx-auto">
            <div className="flex items-start justify-between mb-6">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-4">
                  <span className="px-3 py-1 rounded-full bg-primary/20 text-primary text-sm font-medium">
                    {currentQ.type?.toUpperCase()}
                  </span>
                  <span className="text-sm text-muted-foreground">{currentQ.marks} marks</span>
                </div>
                <h2 className="text-2xl font-bold mb-6 text-pretty">{currentQ.statement}</h2>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => toggleFlag(currentQuestion)}
                className={flagged.has(currentQuestion) ? "text-yellow-400" : ""}
              >
                <Flag className={`w-5 h-5 ${flagged.has(currentQuestion) ? "fill-current" : ""}`} />
              </Button>
            </div>

            {/* Answer Section */}
            {currentQ.type === "mcq" ? (
              <div className="space-y-3">
                {/* Parse the stringified JSON into an array */}
                {(typeof currentQ.choices === 'string' ? JSON.parse(currentQ.choices) : currentQ.choices)?.map((option: string, i: number) => (
                  <label
                    key={i}
                    className="flex items-center gap-3 p-4 rounded-lg bg-muted/30 hover:bg-muted/50 cursor-pointer transition-colors"
                  >
                    <input
                      type="radio"
                      name={`question-${currentQuestion}`}
                      checked={answers[currentQuestion] === option}
                      onChange={() => handleAnswerChange(currentQuestion, option)}
                      className="w-4 h-4"
                    />
                    <span>{option}</span>
                  </label>
                ))}
              </div>
            ) : (
              <Textarea
                placeholder="Type your answer here..."
                rows={10}
                value={answers[currentQuestion] || ""}
                onChange={(e) => handleAnswerChange(currentQuestion, e.target.value)}
                className="text-base"
              />
            )}

            {/* Navigation */}
            <div className="flex items-center justify-between mt-8 pt-6 border-t border-border">
              <Button
                variant="outline"
                onClick={() => setCurrentQuestion(Math.max(0, currentQuestion - 1))}
                disabled={currentQuestion === 0}
                className="bg-transparent"
              >
                <ChevronLeft className="w-4 h-4 mr-2" />
                Previous
              </Button>

              <div className="text-sm text-muted-foreground">
                {answers[currentQuestion] ? (
                  <span className="flex items-center gap-2 text-green-400">
                    <CheckCircle className="w-4 h-4" />
                    Answered
                  </span>
                ) : (
                  <span>Not answered</span>
                )}
              </div>

              <Button
                onClick={() => setCurrentQuestion(Math.min(questions.length - 1, currentQuestion + 1))}
                disabled={currentQuestion === questions.length - 1}
                className="neon-glow"
              >
                Next
                <ChevronRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </Card>
        </div>

        {/* Question Navigation Sidebar */}
        <div className="w-80 border-l border-border/50 p-6 overflow-y-auto glass">
          <h3 className="font-bold mb-4">Question Navigator</h3>
          <div className="grid grid-cols-5 gap-2">
            {questions.map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrentQuestion(i)}
                className={`aspect-square rounded-lg font-medium text-sm transition-all ${
                  currentQuestion === i
                    ? "bg-primary text-primary-foreground neon-glow"
                    : answers[i]
                      ? "bg-green-400/20 text-green-400 hover:bg-green-400/30"
                      : "bg-muted/30 text-muted-foreground hover:bg-muted/50"
                } ${flagged.has(i) ? "ring-2 ring-yellow-400" : ""}`}
              >
                {i + 1}
              </button>
            ))}
          </div>

          <div className="mt-6 space-y-3 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Answered</span>
              <span className="font-medium">
                {Object.keys(answers).length}/{questions.length}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Flagged</span>
              <span className="font-medium">{flagged.size}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Remaining</span>
              <span className="font-medium">{questions.length - Object.keys(answers).length}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
