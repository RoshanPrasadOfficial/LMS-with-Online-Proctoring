"use client"

import React, { useState, useEffect, use } from "react"
import { useRouter } from "next/navigation"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Camera, Mic, Monitor, Shield, AlertTriangle, CheckCircle, ArrowLeft } from "lucide-react"
import Link from "next/link"

export default function ExamInstructionsPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params) // Resolve params
  const examId = resolvedParams.id
  const router = useRouter()
  const BASE_URL = "http://127.0.0.1:5000/api"

  const [exam, setExam] = useState<any>(null)
  const [examData, setExamData] = useState<any>(null)
  const [questions, setQuestions] = useState<any[]>([])
  const [cameraPermission, setCameraPermission] = useState(false)
  const [micPermission, setMicPermission] = useState(false)
  const [agreedToTerms, setAgreedToTerms] = useState(false)

  const allPermissionsGranted = cameraPermission && micPermission && agreedToTerms

  // Fetch exam info
  useEffect(() => {
    const fetchExam = async () => {
      try {
        const token = localStorage.getItem("accessToken")
        const headers: Record<string, string> = {}
        if (token) headers["Authorization"] = `Bearer ${token}`
        const res = await fetch(`${BASE_URL}/exams/${examId}`, { headers })
        if (res.ok) {
          const data = await res.json()
          setExam(data)
          setExamData(data) // keep both exam and examData if needed
        }
      } catch (err) {
        console.error("Failed to fetch exam", err)
      }
    }
    if (examId) fetchExam()
  }, [examId])

  const handleStartExam = () => {
    if (allPermissionsGranted) {
      router.push(`/student/exam/${examId}/live`)
    }
  }

  const requestCameraPermission = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true })
      stream.getTracks().forEach(track => track.stop())
      setCameraPermission(true)
    } catch (err) {
      alert("Camera permission denied")
    }
  }

  const requestMicPermission = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      stream.getTracks().forEach(track => track.stop())
      setMicPermission(true)
    } catch (err) {
      alert("Microphone permission denied")
    }
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link href="/student/dashboard">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="w-5 h-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-4xl font-bold mb-2">
            Exam <span className="text-gradient">Instructions</span>
          </h1>
          <p className="text-muted-foreground">{examData?.exam_name || "Loading..."}</p>
        </div>
      </div>

      {/* System Check */}
      <Card className="glass-card p-6">
        <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
          <Shield className="w-5 h-5 text-primary" />
          System Check & Permissions
        </h2>

        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 rounded-lg bg-muted/30">
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${cameraPermission ? "bg-green-400/20" : "bg-muted/50"}`}>
                <Camera className={`w-5 h-5 ${cameraPermission ? "text-green-400" : "text-muted-foreground"}`} />
              </div>
              <div>
                <div className="font-medium">Camera Access</div>
                <div className="text-sm text-muted-foreground">Required for face verification</div>
              </div>
            </div>
            {cameraPermission ? (
              <CheckCircle className="w-5 h-5 text-green-400" />
            ) : (
              <Button onClick={requestCameraPermission} size="sm">Enable</Button>
            )}
          </div>

          <div className="flex items-center justify-between p-4 rounded-lg bg-muted/30">
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${micPermission ? "bg-green-400/20" : "bg-muted/50"}`}>
                <Mic className={`w-5 h-5 ${micPermission ? "text-green-400" : "text-muted-foreground"}`} />
              </div>
              <div>
                <div className="font-medium">Microphone Access</div>
                <div className="text-sm text-muted-foreground">Required for voice detection</div>
              </div>
            </div>
            {micPermission ? (
              <CheckCircle className="w-5 h-5 text-green-400" />
            ) : (
              <Button onClick={requestMicPermission} size="sm">Enable</Button>
            )}
          </div>

          <div className="flex items-center justify-between p-4 rounded-lg bg-muted/30">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-muted/50 flex items-center justify-center">
                <Monitor className="w-5 h-5 text-muted-foreground" />
              </div>
              <div>
                <div className="font-medium">Full Screen Mode</div>
                <div className="text-sm text-muted-foreground">Exam will run in full screen</div>
              </div>
            </div>
            <CheckCircle className="w-5 h-5 text-green-400" />
          </div>
        </div>
      </Card>
      {/* Instructions */}
      <Card className="glass-card p-6">
        <h2 className="text-xl font-bold mb-6">Exam Rules & Guidelines</h2>
        <div className="space-y-4">
          <div className="flex items-start gap-3">
            <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0 mt-0.5">
              <div className="w-2 h-2 rounded-full bg-primary" />
            </div>
            <div>
              {/* DYNAMIC DURATION */}
              <div className="font-medium mb-1">
                Duration: {examData?.duration ? (() => {
                  const h = Math.floor(examData.duration / 3600);
                  const m = Math.floor((examData.duration % 3600) / 60);
                  return `${h > 0 ? `${h}hr ` : ""}${m}mins`;
                })() : "--"}
              </div>
              <div className="text-sm text-muted-foreground">The exam will auto-submit when time expires</div>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0 mt-0.5">
              <div className="w-2 h-2 rounded-full bg-primary" />
            </div>
            <div>
              <div className="font-medium mb-1">Questions: 40 (MCQ + Subjective)</div>
              <div className="text-sm text-muted-foreground">Total marks: 100</div>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0 mt-0.5">
              <div className="w-2 h-2 rounded-full bg-primary" />
            </div>
            <div>
              <div className="font-medium mb-1">AI Proctoring Enabled</div>
              <div className="text-sm text-muted-foreground">
                Your face, voice, and screen activity will be monitored
              </div>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="w-6 h-6 rounded-full bg-red-400/20 flex items-center justify-center flex-shrink-0 mt-0.5">
              <AlertTriangle className="w-3 h-3 text-red-400" />
            </div>
            <div>
              <div className="font-medium mb-1 text-red-400">No Tab Switching</div>
              <div className="text-sm text-muted-foreground">Switching tabs will be flagged as a violation</div>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="w-6 h-6 rounded-full bg-red-400/20 flex items-center justify-center flex-shrink-0 mt-0.5">
              <AlertTriangle className="w-3 h-3 text-red-400" />
            </div>
            <div>
              <div className="font-medium mb-1 text-red-400">Single Person Only</div>
              <div className="text-sm text-muted-foreground">
                Multiple faces detected will result in automatic flagging
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* Agreement */}
      <Card className="glass-card p-6">
        <label className="flex items-start gap-3 cursor-pointer">
          <input type="checkbox" checked={agreedToTerms} onChange={(e) => setAgreedToTerms(e.target.checked)} className="mt-1" />
          <div className="text-sm">
            I have read and understood all the exam instructions. I agree to follow all rules and understand that any violation will result in disciplinary action. I consent to AI proctoring during this examination.
          </div>
        </label>
      </Card>

      {/* Start Button */}
      <div className="flex justify-end gap-4">
        <Link href="/student/dashboard">
          <Button variant="outline" size="lg" className="bg-transparent">Cancel</Button>
        </Link>
        <Button onClick={handleStartExam} disabled={!allPermissionsGranted} size="lg" className="neon-glow px-8">
          {allPermissionsGranted ? "Start Exam" : "Complete Requirements"}
        </Button>
      </div>
    </div>
  )
}
