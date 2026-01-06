"use client"

import { useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Eye,
  AlertTriangle,
  Camera,
  Mic,
  Monitor,
  Users,
  Search,
  Filter,
  Flag,
  CheckCircle,
  XCircle,
} from "lucide-react"

export default function LiveMonitoringPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedCandidate, setSelectedCandidate] = useState<number | null>(null)

  const candidates = [
    {
      id: 1,
      name: "John Smith",
      examId: "ML-MID-001",
      status: "active",
      violations: 3,
      faceDetected: true,
      multipleFaces: true,
      tabSwitches: 2,
      voiceDetected: true,
      lookingAway: false,
      progress: 45,
      timeElapsed: "35:24",
    },
    {
      id: 2,
      name: "Sarah Johnson",
      examId: "ML-MID-001",
      status: "active",
      violations: 0,
      faceDetected: true,
      multipleFaces: false,
      tabSwitches: 0,
      voiceDetected: false,
      lookingAway: false,
      progress: 60,
      timeElapsed: "42:18",
    },
    {
      id: 3,
      name: "Mike Chen",
      examId: "WEB-FINAL-002",
      status: "active",
      violations: 1,
      faceDetected: true,
      multipleFaces: false,
      tabSwitches: 1,
      voiceDetected: false,
      lookingAway: true,
      progress: 30,
      timeElapsed: "28:45",
    },
    {
      id: 4,
      name: "Emma Davis",
      examId: "DB-QUIZ-003",
      status: "active",
      violations: 5,
      faceDetected: false,
      multipleFaces: false,
      tabSwitches: 3,
      voiceDetected: true,
      lookingAway: true,
      progress: 20,
      timeElapsed: "18:32",
    },
  ]

  const selectedCandidateData = candidates.find((c) => c.id === selectedCandidate)

  return (
    <div className="p-8 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold mb-2">
            Live <span className="text-gradient">Monitoring</span>
          </h1>
          <p className="text-muted-foreground">Real-time AI proctoring and exam supervision</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="px-4 py-2 rounded-lg bg-green-400/20 text-green-400 font-medium flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
            Live
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          {
            label: "Active Candidates",
            value: candidates.filter((c) => c.status === "active").length,
            icon: Users,
            color: "text-blue-400",
          },
          {
            label: "Total Violations",
            value: candidates.reduce((sum, c) => sum + c.violations, 0),
            icon: AlertTriangle,
            color: "text-red-400",
          },
          {
            label: "Flagged",
            value: candidates.filter((c) => c.violations > 2).length,
            icon: Flag,
            color: "text-yellow-400",
          },
          {
            label: "Clean Records",
            value: candidates.filter((c) => c.violations === 0).length,
            icon: CheckCircle,
            color: "text-green-400",
          },
        ].map((stat, i) => (
          <Card key={i} className="glass-card p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-muted/50 flex items-center justify-center">
                <stat.icon className={`w-5 h-5 ${stat.color}`} />
              </div>
              <div>
                <div className="text-2xl font-bold">{stat.value}</div>
                <div className="text-xs text-muted-foreground">{stat.label}</div>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Candidates List */}
        <div className="lg:col-span-2 space-y-4">
          {/* Search & Filter */}
          <Card className="glass-card p-4">
            <div className="flex gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search candidates..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Button variant="outline" className="bg-transparent">
                <Filter className="w-4 h-4 mr-2" />
                Filter
              </Button>
            </div>
          </Card>

          {/* Candidates Grid */}
          <div className="space-y-3">
            {candidates.map((candidate) => (
              <Card
                key={candidate.id}
                className={`glass-card p-6 cursor-pointer transition-all ${
                  selectedCandidate === candidate.id ? "ring-2 ring-primary" : "hover:bg-muted/30"
                }`}
                onClick={() => setSelectedCandidate(candidate.id)}
              >
                <div className="flex items-start gap-4">
                  {/* Avatar */}
                  <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center text-primary font-semibold flex-shrink-0">
                    {candidate.name
                      .split(" ")
                      .map((n) => n[0])
                      .join("")}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h3 className="font-bold">{candidate.name}</h3>
                        <p className="text-sm text-muted-foreground">{candidate.examId}</p>
                      </div>
                      {candidate.violations > 0 && (
                        <div className="px-3 py-1 rounded-full bg-red-400/20 text-red-400 text-xs font-medium flex items-center gap-1">
                          <AlertTriangle className="w-3 h-3" />
                          {candidate.violations}
                        </div>
                      )}
                    </div>

                    {/* Status Indicators */}
                    <div className="flex flex-wrap gap-2 mb-3">
                      <div
                        className={`flex items-center gap-1 px-2 py-1 rounded text-xs ${
                          candidate.faceDetected ? "bg-green-400/20 text-green-400" : "bg-red-400/20 text-red-400"
                        }`}
                      >
                        <Camera className="w-3 h-3" />
                        {candidate.faceDetected ? "Face OK" : "No Face"}
                      </div>

                      {candidate.multipleFaces && (
                        <div className="flex items-center gap-1 px-2 py-1 rounded text-xs bg-red-400/20 text-red-400">
                          <Users className="w-3 h-3" />
                          Multiple
                        </div>
                      )}

                      {candidate.tabSwitches > 0 && (
                        <div className="flex items-center gap-1 px-2 py-1 rounded text-xs bg-yellow-400/20 text-yellow-400">
                          <Monitor className="w-3 h-3" />
                          {candidate.tabSwitches} switches
                        </div>
                      )}

                      {candidate.voiceDetected && (
                        <div className="flex items-center gap-1 px-2 py-1 rounded text-xs bg-red-400/20 text-red-400">
                          <Mic className="w-3 h-3" />
                          Voice
                        </div>
                      )}
                    </div>

                    {/* Progress */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-muted-foreground">Progress</span>
                        <span className="font-medium">{candidate.progress}%</span>
                      </div>
                      <div className="h-2 bg-muted rounded-full overflow-hidden">
                        <div className="h-full bg-primary transition-all" style={{ width: `${candidate.progress}%` }} />
                      </div>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>

        {/* Candidate Details Sidebar */}
        <div className="space-y-4">
          {selectedCandidateData ? (
            <>
              <Card className="glass-card p-6">
                <div className="text-center mb-6">
                  <div className="w-20 h-20 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold text-2xl mx-auto mb-3">
                    {selectedCandidateData.name
                      .split(" ")
                      .map((n) => n[0])
                      .join("")}
                  </div>
                  <h3 className="font-bold text-lg">{selectedCandidateData.name}</h3>
                  <p className="text-sm text-muted-foreground">{selectedCandidateData.examId}</p>
                </div>

                {/* Live Feed Placeholder */}
                <div className="aspect-video rounded-lg bg-muted/50 flex items-center justify-center mb-4">
                  <div className="text-center">
                    <Camera className="w-12 h-12 text-muted-foreground mx-auto mb-2" />
                    <p className="text-sm text-muted-foreground">Live Camera Feed</p>
                  </div>
                </div>

                {/* Stats */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Time Elapsed</span>
                    <span className="font-medium font-mono">{selectedCandidateData.timeElapsed}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Progress</span>
                    <span className="font-medium">{selectedCandidateData.progress}%</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Violations</span>
                    <span className={`font-medium ${selectedCandidateData.violations > 0 ? "text-red-400" : ""}`}>
                      {selectedCandidateData.violations}
                    </span>
                  </div>
                </div>
              </Card>

              <Card className="glass-card p-6">
                <h4 className="font-bold mb-4">AI Detection Status</h4>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Face Detection</span>
                    {selectedCandidateData.faceDetected ? (
                      <CheckCircle className="w-5 h-5 text-green-400" />
                    ) : (
                      <XCircle className="w-5 h-5 text-red-400" />
                    )}
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Multiple Faces</span>
                    {selectedCandidateData.multipleFaces ? (
                      <XCircle className="w-5 h-5 text-red-400" />
                    ) : (
                      <CheckCircle className="w-5 h-5 text-green-400" />
                    )}
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Looking Away</span>
                    {selectedCandidateData.lookingAway ? (
                      <XCircle className="w-5 h-5 text-red-400" />
                    ) : (
                      <CheckCircle className="w-5 h-5 text-green-400" />
                    )}
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Voice Detected</span>
                    {selectedCandidateData.voiceDetected ? (
                      <XCircle className="w-5 h-5 text-red-400" />
                    ) : (
                      <CheckCircle className="w-5 h-5 text-green-400" />
                    )}
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Tab Switches</span>
                    <span
                      className={`text-sm font-medium ${selectedCandidateData.tabSwitches > 0 ? "text-red-400" : ""}`}
                    >
                      {selectedCandidateData.tabSwitches}
                    </span>
                  </div>
                </div>
              </Card>

              <Card className="glass-card p-6">
                <h4 className="font-bold mb-4">Actions</h4>
                <div className="space-y-2">
                  <Button variant="outline" className="w-full justify-start bg-transparent">
                    <Eye className="w-4 h-4 mr-2" />
                    View Full Screen
                  </Button>
                  <Button variant="outline" className="w-full justify-start bg-transparent">
                    <Flag className="w-4 h-4 mr-2" />
                    Flag for Review
                  </Button>
                  <Button variant="outline" className="w-full justify-start text-destructive bg-transparent">
                    <AlertTriangle className="w-4 h-4 mr-2" />
                    Terminate Exam
                  </Button>
                </div>
              </Card>
            </>
          ) : (
            <Card className="glass-card p-12 text-center">
              <Eye className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
              <p className="text-muted-foreground">Select a candidate to view details</p>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
