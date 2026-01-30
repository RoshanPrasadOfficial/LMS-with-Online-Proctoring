"use client"

import { useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { ArrowLeft, Save, Eye, Calendar, Users, FileText, Settings2 } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation" // Add this

export default function CreateExamPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [examData, setExamData] = useState({
    title: "",
    description: "",
    date: "",
    duration: "",
    maxCandidates: "",
    passingScore: "",
    type: "mcq",
  })
  const handleSave = async () => {
    if (!examData.title || !examData.duration) {
      alert("Please fill in the Exam Title and Duration");
      return;
    }
    
    setLoading(true)
    try {
        // 1. Get the token from storage
    const token = localStorage.getItem('accessToken');

      const response = await fetch('http://localhost:5000/api/exams', { // Adjust URL to your backend port
        method: 'POST',
        headers: { 
        'Content-Type': 'application/json',
        // 2. Add the Bearer Token here
        'Authorization': `Bearer ${token}` 
      },

       body: JSON.stringify({
        // Match the field names expected by your examController
        exam_name: examData.title,
        instructions: examData.description,
        duration: parseInt(examData.duration),
        start_time: examData.date,
        status: 'draft',
        
      })
      });

      if (response.ok) {
        alert("Exam Created Successfully!");
        // Redirect to list page
        router.push('/admin/exams');

        router.refresh(); // Forces the list page to fetch fresh data
      } else if (response.status === 403) {
     alert("Forbidden: Your token does not have Admin permissions.");
  }
    } catch (error) {
      console.error("Save error:", error);
    } finally {
      setLoading(false)
    }
  }
  return (
    <div className="p-8 space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link href="/admin/exams">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="w-5 h-5" />
          </Button>
        </Link>
        <div className="flex-1">
          <h1 className="text-4xl font-bold mb-2">
            Create New <span className="text-gradient">Exam</span>
          </h1>
          <p className="text-muted-foreground">Set up a new examination with AI proctoring</p>
        </div>
        <Button variant="outline" className="bg-transparent">
          <Eye className="w-4 h-4 mr-2" />
          Preview
        </Button>
        <Button 
        className="neon-glow" 
        onClick={handleSave} 
        disabled={loading}
      >
        <Save className="w-4 h-4 mr-2" />
        {loading ? "Saving..." : "Save Exam"}
      </Button>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Main Form */}
        <div className="lg:col-span-2 space-y-6">
          {/* Basic Information */}
          <Card className="glass-card p-6">
            <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
              <FileText className="w-5 h-5 text-primary" />
              Basic Information
            </h2>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Exam Title</Label>
                <Input
                  id="title"
                  placeholder="e.g., Data Structures Final Exam"
                  value={examData.title}
                  onChange={(e) => setExamData({ ...examData, title: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  placeholder="Provide exam instructions and details..."
                  rows={4}
                  value={examData.description}
                  onChange={(e) => setExamData({ ...examData, description: e.target.value })}
                />
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="type">Exam Type</Label>
                  <select
                    id="type"
                    value={examData.type}
                    onChange={(e) => setExamData({ ...examData, type: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-input border border-border text-foreground"
                  >
                    <option value="mcq">Multiple Choice (MCQ)</option>
                    <option value="subjective">Subjective</option>
                    <option value="coding">Coding</option>
                    <option value="mixed">Mixed</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="passingScore">Passing Score (%)</Label>
                  <Input
                    id="passingScore"
                    type="number"
                    placeholder="e.g., 70"
                    value={examData.passingScore}
                    onChange={(e) => setExamData({ ...examData, passingScore: e.target.value })}
                  />
                </div>
              </div>
            </div>
          </Card>

          {/* Scheduling */}
          <Card className="glass-card p-6">
            <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-secondary" />
              Scheduling
            </h2>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="date">Exam Date & Time</Label>
                <Input
                  id="date"
                  type="datetime-local"
                  value={examData.date}
                  onChange={(e) => setExamData({ ...examData, date: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="duration">Duration (minutes)</Label>
                <Input
                  id="duration"
                  type="number"
                  placeholder="e.g., 120"
                  value={examData.duration}
                  onChange={(e) => setExamData({ ...examData, duration: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="maxCandidates">Max Candidates</Label>
                <Input
                  id="maxCandidates"
                  type="number"
                  placeholder="e.g., 200"
                  value={examData.maxCandidates}
                  onChange={(e) => setExamData({ ...examData, maxCandidates: e.target.value })}
                />
              </div>
            </div>
          </Card>

          {/* AI Proctoring Settings */}
          <Card className="glass-card p-6">
            <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
              <Settings2 className="w-5 h-5 text-accent" />
              AI Proctoring Settings
            </h2>
            <div className="space-y-4">
              {[
                { label: "Face Recognition", desc: "Verify candidate identity using facial recognition" },
                { label: "Multiple Face Detection", desc: "Alert when multiple people are detected" },
                { label: "Tab Switch Monitoring", desc: "Track when candidate switches browser tabs" },
                { label: "Voice Detection", desc: "Monitor for voice activity during exam" },
                { label: "Screen Recording", desc: "Record candidate's screen during exam" },
                { label: "Auto-flagging", desc: "Automatically flag suspicious behavior" },
              ].map((setting, i) => (
                <label
                  key={i}
                  className="flex items-start gap-3 p-4 rounded-lg bg-muted/30 hover:bg-muted/50 cursor-pointer transition-colors"
                >
                  <input type="checkbox" defaultChecked className="mt-1" />
                  <div className="flex-1">
                    <div className="font-medium mb-1">{setting.label}</div>
                    <div className="text-sm text-muted-foreground">{setting.desc}</div>
                  </div>
                </label>
              ))}
            </div>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Quick Stats */}
          <Card className="glass-card p-6">
            <h3 className="font-bold mb-4">Exam Summary</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Questions</span>
                <span className="font-medium">0</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Total Marks</span>
                <span className="font-medium">0</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Duration</span>
                <span className="font-medium">{examData.duration || "0"} min</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Max Candidates</span>
                <span className="font-medium">{examData.maxCandidates || "0"}</span>
              </div>
            </div>
          </Card>

          {/* Next Steps */}
          <Card className="glass-card p-6">
            <h3 className="font-bold mb-4">Next Steps</h3>
            <div className="space-y-3">
              <Link href="/admin/questions">
                <Button variant="outline" className="w-full justify-start bg-transparent">
                  <FileText className="w-4 h-4 mr-2" />
                  Add Questions
                </Button>
              </Link>
              <Button variant="outline" className="w-full justify-start bg-transparent">
                <Users className="w-4 h-4 mr-2" />
                Assign Candidates
              </Button>
              <Button variant="outline" className="w-full justify-start bg-transparent">
                <Eye className="w-4 h-4 mr-2" />
                Preview Exam
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}
