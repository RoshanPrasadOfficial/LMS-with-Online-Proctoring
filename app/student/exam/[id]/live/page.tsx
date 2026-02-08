"use client"

import { useState, useEffect, useRef } from "react"
import { useParams, useRouter } from "next/navigation"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import {
  Flag, User, LogOut, Eye, LayoutGrid, Bookmark, Info,
  Mic, Camera, Clock, AlertTriangle, CheckCircle, ChevronLeft, ChevronRight, Shield
} from "lucide-react"
import Image from "next/image"
import FaceMonitor from "@/components/FaceMonitor"

const BASE_URL = "http://localhost:5000/api"

export default function LiveExamPage() {
  const params = useParams()
  const router = useRouter()
  const examId = params.id as string

  const [examInfo, setExamInfo] = useState<any>(null)
  const [exam, setExam] = useState<any>(null)
  const [questions, setQuestions] = useState<any[]>([])
  const [answers, setAnswers] = useState<Record<number, string>>({})
  const [marked, setMarked] = useState<Set<number>>(new Set())
  const [flagged, setFlagged] = useState<Set<number>>(new Set())
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [timeLeft, setTimeLeft] = useState(0)
  const [attemptId, setAttemptId] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [showSubmitModal, setShowSubmitModal] = useState(false)
  const [user, setUser] = useState({ name: "varsha", id: "17" })
  const [violations, setViolations] = useState(0)
  const [showNavigator, setShowNavigator] = useState(false)
  const [imageUrl, setImageUrl] = useState<string | null>(null)
  const [showInstructions, setShowInstructions] = useState(false)
  const [lastWarning, setLastWarning] = useState<string | null>(null)
  const [aiStatus, setAiStatus] = useState<"active" | "warning">("active")
  const [faceStatus, setFaceStatus] = useState<{ type: 'ok' | 'warning' | 'error', message: string }>({ type: 'ok', message: 'Face OK' })
  const [showFlagInstructions, setShowFlagInstructions] = useState(false)
  const recordedViolations = useRef<Set<string>>(new Set())

  const FALLBACK_EXAM_DATA: Record<string, { name: string; duration: number; questions: any[] }> = {
    "1": {
      name: "Machine Learning Midterm",
      duration: 5400,
      questions: [
        { id: 1, type: "mcq", text: "What is the main purpose of a 'Validation Set' in machine learning?", options: ["To train the model", "To prevent overfitting during training", "To test final model performance", "To clean the dataset"], marks: 2 },
        { id: 2, type: "mcq", text: "Which of these is a Supervised Learning algorithm?", options: ["K-Means Clustering", "Principal Component Analysis", "Support Vector Machines", "Apriori Algorithm"], marks: 2 },
        { id: 3, type: "subjective", text: "Explain the difference between L1 and L2 regularization and how they affect model weights.", marks: 5 },
      ]
    }
    // Add other fallback exams if needed
  }

  // ------------------ Fetch Exam Data ------------------
  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem("accessToken")
        const headers: Record<string, string> = {}
        if (token) headers["Authorization"] = `Bearer ${token}`

        // Exam Info
        const examRes = await fetch(`${BASE_URL}/exams/${examId}`, { headers })
        if (!examRes.ok) throw new Error("Failed to load exam")
        const examData = await examRes.json()
        setExam(examData)
        setExamInfo(examData)

        // Questions
        const questionsRes = await fetch(`${BASE_URL}/questions/exam/${examId}`, { headers })
        if (!questionsRes.ok) throw new Error("Failed to load questions")
        const questionsData = await questionsRes.json()
        setQuestions(questionsData)

        // Attempt Status
        const statusRes = await fetch(`${BASE_URL}/exam/status?exam_id=${examId}`, { headers })
        const statusData = await statusRes.json()
        if (statusData.status === "not_started") {
          const startRes = await fetch(`${BASE_URL}/exam/start`, {
            method: "POST",
            headers: { ...headers, "Content-Type": "application/json" },
            body: JSON.stringify({ exam_id: examId })
          })
          if (startRes.ok) {
            const startData = await startRes.json()
            setAttemptId(startData.attempt_id)
            setTimeLeft(examData.duration)
          }
        } else {
          setAttemptId(statusData.attempt_id)
          const startTime = new Date(statusData.started_at).getTime()
          const elapsedSeconds = Math.floor((Date.now() - startTime) / 1000)
          const remaining = Math.max(0, examData.duration - elapsedSeconds)
          setTimeLeft(remaining)
        }

        setLoading(false)
      } catch (err) {
        console.error("Error fetching exam data:", err)
        const fallback = FALLBACK_EXAM_DATA[examId] || FALLBACK_EXAM_DATA["1"]
        setExam({ exam_name: fallback.name, duration: fallback.duration, total_marks: 100 })
        setQuestions(fallback.questions)
        setTimeLeft(fallback.duration)
        setLoading(false)
      }
    }
    if (examId) fetchData()
  }, [examId])

  // ------------------ Timer ------------------
  useEffect(() => {
    if (loading) return

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 0) {
          clearInterval(timer)
          handleSubmit()
          return 0
        }
        return prev - 1
      })
    }, 1000)
    return () => clearInterval(timer)
  }, [loading])

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    const secs = seconds % 60
    return `${hours}hr ${minutes.toString().padStart(2, "0")}m ${secs.toString().padStart(2, "0")}s`
  }

  // ------------------ AI / Cheating Monitoring ------------------
  const handleViolation = async (reason: string) => {
    if (recordedViolations.current.has(reason) && !reason.includes("Camera") && !reason.includes("Face")) return
    recordedViolations.current.add(reason)
    setViolations(v => v + 1)
    setLastWarning(reason)
    setAiStatus("warning")
    try {
      const token = localStorage.getItem("accessToken")
      await fetch(`${BASE_URL}/violations/add`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
        body: JSON.stringify({ exam_id: examId, user_id: user.id || "0", type: "AI_DETECTION", severity: 1, details: { reason, timestamp: new Date().toISOString() } })
      })
    } catch (err) { console.error(err) }
    setTimeout(() => setAiStatus("active"), 3000)
  }

  useEffect(() => {
    const handleVisibilityChange = () => { if (document.hidden) handleViolation("Tab switching detected! Focus lost.") }
    const handleWindowBlur = () => { handleViolation("Window focus lost! Please stay on the exam screen.") }
    document.addEventListener("visibilitychange", handleVisibilityChange)
    window.addEventListener("blur", handleWindowBlur)
    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange)
      window.removeEventListener("blur", handleWindowBlur)
    }
  }, [])

  // ------------------ Local Storage ------------------
  useEffect(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem(`exam_progress_${examId}`)
      if (saved) {
        const data = JSON.parse(saved)
        setAnswers(data.answers || {})
        setMarked(new Set(data.marked || []))
        setFlagged(new Set(data.flagged || []))
        setCurrentQuestion(data.currentQuestion || 0)
      }
      const currentUser = localStorage.getItem("currentUser")
      if (currentUser) setUser(JSON.parse(currentUser))
    }
  }, [examId])

  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem(`exam_progress_${examId}`, JSON.stringify({ answers, marked: Array.from(marked), flagged: Array.from(flagged), timeLeft, currentQuestion }))
    }
  }, [answers, marked, flagged, timeLeft, currentQuestion, examId])

  // ------------------ Answer Handling ------------------
  const handleAnswerChange = async (questionIndex: number, answer: string) => {
    setAnswers({ ...answers, [questionIndex]: answer })
    if (attemptId && questions[questionIndex]) {
      try {
        const token = localStorage.getItem("accessToken")
        await fetch(`${BASE_URL}/exam/save-answer`, {
          method: "POST",
          headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
          body: JSON.stringify({ attempt_id: attemptId, question_id: questions[questionIndex].id, answer })
        })
      } catch (err) { console.error(err) }
    }
  }

  const toggleMark = (questionIndex: number) => {
    const newMarked = new Set(marked)
    newMarked.has(questionIndex) ? newMarked.delete(questionIndex) : newMarked.add(questionIndex)
    setMarked(newMarked)
  }

  const toggleFlag = (questionIndex: number) => {
    const newFlagged = new Set(flagged)
    newFlagged.has(questionIndex) ? newFlagged.delete(questionIndex) : newFlagged.add(questionIndex)
    setFlagged(newFlagged)
  }

  const clearResponse = () => {
    const newAnswers = { ...answers }
    delete newAnswers[currentQuestion]
    setAnswers(newAnswers)
  }

  const answeredCount = Object.keys(answers).length
  const remainingCount = questions.length - answeredCount

  // ------------------ Submission ------------------
  const handleSubmit = async () => {
    if (attemptId) {
      try {
        const token = localStorage.getItem("accessToken")
        await fetch(`${BASE_URL}/exam/submit`, {
          method: "POST",
          headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
          body: JSON.stringify({ attempt_id: attemptId })
        })
      } catch (err) { console.error(err) }
    }
    localStorage.removeItem(`exam_progress_${examId}`)
    if (document.fullscreenElement) document.exitFullscreen().catch(() => { })
    const canvas = document.createElement("canvas")
    canvas.width = 800
    canvas.height = 450
    const ctx = canvas.getContext("2d")
    if (ctx) {
      ctx.fillStyle = "#0f0f0f"
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      ctx.fillStyle = "#ffffff"
      ctx.font = "bold 28px Arial"
      ctx.fillText("Codevocado Exam Submission", 40, 60)
      ctx.font = "16px Arial"
      ctx.fillStyle = "#9ca3af"
      ctx.fillText(`Student: ${user.name} (${user.id})`, 40, 100)
      ctx.fillText(`Exam: ${examInfo?.exam_name}`, 40, 130)
      ctx.fillText(`Answered: ${answeredCount}/${questions.length}`, 40, 160)
      ctx.fillText(`Marked for Review: ${marked.size}`, 40, 190)
      const used = (exam?.duration || 0) - timeLeft
      const h = Math.floor(used / 3600), m = Math.floor((used % 3600) / 60), s = used % 60
      ctx.fillText(`Time Used: ${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`, 40, 220)
      ctx.strokeStyle = "#374151"
      ctx.strokeRect(30, 30, canvas.width - 60, canvas.height - 60)
    }
    setImageUrl(canvas.toDataURL("image/png"))
    setShowSubmitModal(false)
  }

  // ------------------ Loading / Safety ------------------
  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-[#0a0a0a] text-white">
      <div className="flex flex-col items-center gap-4">
        <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
        <p>Loading Exam Data...</p>
      </div>
    </div>
  )

  if (!questions || questions.length === 0) return (
    <div className="min-h-screen flex items-center justify-center bg-[#0a0a0a] text-white">
      <div className="text-center">
        <h1 className="text-xl font-bold">No Questions Found</h1>
        <p>Please check the exam ID or contact administrator.</p>
        <Button onClick={() => router.push("/student/dashboard")} className="mt-4">Go Back</Button>
      </div>
    </div>
  )

  const currentQ = questions[currentQuestion]
  // Inside LiveExamPage component, before the return
  const hasViolation = faceStatus.type !== 'ok' || aiStatus === 'warning';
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
                className={`flex items-center gap-2 px-3 py-2 rounded-lg ${faceStatus.type === 'ok' ? "bg-green-400/20" : "bg-red-400/20"
                  }`}
              >
                <Camera className={`w-4 h-4 ${faceStatus.type === 'ok' ? "text-green-400" : "text-red-400"}`} />
                <span className={`text-xs font-medium ${faceStatus.type === 'ok' ? "text-green-400" : "text-red-400"}`}>
                  {faceStatus.message}
                </span>
              </div>

              {hasViolation && (
                <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-red-400/20 animate-pulse">
                  <AlertTriangle className="w-4 h-4 text-red-400" />
                  <span className="text-xs font-medium text-red-400">Violation Detected</span>
                </div>
              )}

              <div className={`flex items-center gap-2 px-3 py-2 rounded-lg ${faceStatus.type !== 'ok' ? 'bg-red-500/20 animate-pulse' : 'bg-primary/20'}`}>
                <Shield className={`w-4 h-4 ${faceStatus.type !== 'ok' ? 'text-red-400' : 'text-primary'}`} />
                <span className={`text-xs font-medium ${faceStatus.type !== 'ok' ? 'text-red-400' : 'text-primary'}`}>AI Monitoring</span>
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

              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  onClick={clearResponse}
                  disabled={!answers[currentQuestion]}
                  className="text-muted-foreground hover:text-red-400 transition-colors"
                >
                  Clear Response
                </Button>
                <Button
                  onClick={() => setCurrentQuestion(Math.min(questions.length - 1, currentQuestion + 1))}
                  disabled={currentQuestion === questions.length - 1}
                  className="neon-glow"
                >
                  Next
                  <ChevronRight className="w-4 h-4 ml-2" />
                </Button>
              </div>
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
                className={`aspect-square rounded-lg font-medium text-sm transition-all ${currentQuestion === i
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
          <div className="mt-auto pt-4">
            <FaceMonitor
              examId={examId}
              userId={user.id}
              onViolation={handleViolation}
              onStatusChange={setFaceStatus}
            />
          </div>
        </div>
      </div>
    </div>
  )
}
