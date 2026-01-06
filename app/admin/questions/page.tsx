"use client"

import { useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Plus, Search, Upload, Download, Filter, FileText, Code, AlignLeft, Edit, Trash2, Copy } from "lucide-react"

export default function QuestionsPage() {
  const [searchQuery, setSearchQuery] = useState("")

  const questions = [
    {
      id: 1,
      text: "What is the time complexity of binary search?",
      type: "MCQ",
      category: "Algorithms",
      difficulty: "Easy",
      marks: 2,
    },
    {
      id: 2,
      text: "Explain the concept of polymorphism in OOP",
      type: "Subjective",
      category: "OOP",
      difficulty: "Medium",
      marks: 5,
    },
    {
      id: 3,
      text: "Write a function to reverse a linked list",
      type: "Coding",
      category: "Data Structures",
      difficulty: "Hard",
      marks: 10,
    },
    {
      id: 4,
      text: "Which data structure uses LIFO principle?",
      type: "MCQ",
      category: "Data Structures",
      difficulty: "Easy",
      marks: 2,
    },
    {
      id: 5,
      text: "Implement a binary search tree insertion",
      type: "Coding",
      category: "Trees",
      difficulty: "Medium",
      marks: 8,
    },
  ]

  return (
    <div className="p-8 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold mb-2">
            Question <span className="text-gradient">Bank</span>
          </h1>
          <p className="text-muted-foreground">Manage and organize your exam questions</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" className="bg-transparent">
            <Upload className="w-4 h-4 mr-2" />
            Import
          </Button>
          <Button variant="outline" className="bg-transparent">
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
          <Button className="neon-glow">
            <Plus className="w-4 h-4 mr-2" />
            Add Question
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Total Questions", value: "247", icon: FileText, color: "text-blue-400" },
          { label: "MCQ", value: "156", icon: FileText, color: "text-cyan-400" },
          { label: "Subjective", value: "48", icon: AlignLeft, color: "text-purple-400" },
          { label: "Coding", value: "43", icon: Code, color: "text-green-400" },
        ].map((stat, i) => (
          <Card key={i} className="glass-card p-4">
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-lg bg-muted/50 flex items-center justify-center`}>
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

      {/* Filters */}
      <Card className="glass-card p-4">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search questions..."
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

      {/* Questions List */}
      <Card className="glass-card p-6">
        <div className="space-y-4">
          {questions.map((question) => (
            <div
              key={question.id}
              className="flex items-start gap-4 p-4 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors"
            >
              <div
                className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${
                  question.type === "MCQ"
                    ? "bg-blue-400/20"
                    : question.type === "Coding"
                      ? "bg-green-400/20"
                      : "bg-purple-400/20"
                }`}
              >
                {question.type === "MCQ" ? (
                  <FileText
                    className={`w-5 h-5 ${
                      question.type === "MCQ"
                        ? "text-blue-400"
                        : question.type === "Coding"
                          ? "text-green-400"
                          : "text-purple-400"
                    }`}
                  />
                ) : question.type === "Coding" ? (
                  <Code className="w-5 h-5 text-green-400" />
                ) : (
                  <AlignLeft className="w-5 h-5 text-purple-400" />
                )}
              </div>

              <div className="flex-1 min-w-0">
                <div className="font-medium mb-2 text-pretty">{question.text}</div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2 py-1 rounded bg-primary/20 text-primary text-xs font-medium">
                    {question.type}
                  </span>
                  <span className="px-2 py-1 rounded bg-muted text-muted-foreground text-xs">{question.category}</span>
                  <span
                    className={`px-2 py-1 rounded text-xs font-medium ${
                      question.difficulty === "Easy"
                        ? "bg-green-400/20 text-green-400"
                        : question.difficulty === "Medium"
                          ? "bg-yellow-400/20 text-yellow-400"
                          : "bg-red-400/20 text-red-400"
                    }`}
                  >
                    {question.difficulty}
                  </span>
                  <span className="text-xs text-muted-foreground">{question.marks} marks</span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Button size="sm" variant="ghost">
                  <Edit className="w-4 h-4" />
                </Button>
                <Button size="sm" variant="ghost">
                  <Copy className="w-4 h-4" />
                </Button>
                <Button size="sm" variant="ghost">
                  <Trash2 className="w-4 h-4 text-destructive" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}
