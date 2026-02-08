"use client"

import * as XLSX from 'xlsx';
import { useRef } from "react";
import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Plus, Search, Upload, Download, FileText, Code, AlignLeft, Edit, Trash2, Save, X } from "lucide-react"// Define the Interface to match your MySQL Model
interface Question {
  id: number;
  statement: string; // Mapping 'text' from your demo to 'statement' in DB
  type: 'mcq' | 'subjective' | 'coding';
  category?: string; // These come from 'tags' in your DB
  difficulty: string;
  marks: number;
}

export default function QuestionsPage() {
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Define the upload handler logic
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (evt) => {
      try {
        const bstr = evt.target?.result;
        const wb = XLSX.read(bstr, { type: 'binary' });
        const ws = wb.Sheets[wb.SheetNames[0]];
        const data = XLSX.utils.sheet_to_json(ws);
        
        const formattedQuestions = data.map((q: any) => ({
          statement: q.Question || q.statement,
          type: (q.Type || q.type || 'mcq').toLowerCase(),
          marks: parseInt(q.Marks || q.marks || 1),
          difficulty: (q.Difficulty || q.difficulty || 'medium').toLowerCase(),
          choices: q.Choices ? q.Choices.split(',').map((c: string) => c.trim()) : [],
          correct_answer: q.CorrectAnswer || q.correct_answer || ""
        }));

        const token = localStorage.getItem('accessToken');
        const res = await fetch('http://127.0.0.1:5000/api/questions/import', {
          method: 'POST',
          headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}` 
          },
          body: JSON.stringify({ questions: formattedQuestions })
        });

        if (res.ok) {
          alert("Import successful!");
          window.location.reload();
        }
      } catch (err) {
        console.error("Parse error:", err);
        alert("Failed to parse file. Check console for details.");
      }
    };
    reader.readAsBinaryString(file);
  };
  const downloadTemplate = () => {
  const headers = "Question,Type,Marks,Difficulty,Choices,CorrectAnswer\n";
  const sampleData = "What is React?,mcq,1,easy,\"A Library,A Framework,A Language\",A Library";
  const blob = new Blob([headers + sampleData], { type: 'text/csv' });
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.setAttribute('hidden', '');
  a.setAttribute('href', url);
  a.setAttribute('download', 'question_template.csv');
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
};
  const [searchQuery, setSearchQuery] = useState("")
  const [questions, setQuestions] = useState<Question[]>([])
  const [loading, setLoading] = useState(true)
// Toggle for the "Add New" section
  const [showAddForm, setShowAddForm] = useState(false)
 
 // New Question State (Matching your CreateExam style)
  const [newQuestion, setNewQuestion] = useState({
    statement: "",
    type: "mcq",
    difficulty: "medium",
    marks: "2",
    tags: ""
  })
  
 
  // 1. Fetch data from backend on load
  useEffect(() => {
    const fetchAllQuestions = async () => {
      try {
        const token = localStorage.getItem('accessToken')
        const response = await fetch("http://127.0.0.1:5000/api/questions", {
          headers: { 'Authorization': `Bearer ${token}` }
        })
        const data = await response.json()
        setQuestions(Array.isArray(data) ? data : [])
      } catch (error) {
        console.error("Error fetching bank:", error)
      } finally {
        setLoading(false)
      }
    }
    fetchAllQuestions()
  }, [])
const handleSaveQuestion = async () => {
  if (!newQuestion.statement) return alert("Statement is required");

  try {
    const token = localStorage.getItem('accessToken');
    const response = await fetch("http://127.0.0.1:5000/api/questions", {
      method: "POST",
      headers: { 
        "Content-Type": "application/json",
        'Authorization': `Bearer ${token}` 
      },
      // Ensure the keys here match your database column names
      body: JSON.stringify({
          statement: newQuestion.statement,
          type: newQuestion.type,
          difficulty: newQuestion.difficulty,
          marks: parseFloat(newQuestion.marks),
          tags: [newQuestion.tags], // Sending as array for JSON column
          exam_id: null // Allowed now thanks to the model fix
        })
      })
      if (response.ok) {
        const saved = await response.json()
        setQuestions([saved, ...questions])
        setShowAddForm(false)
        setNewQuestion({ 
    statement: "", 
    type: "mcq", 
    tags: "", 
    difficulty: "medium", 
    marks: "2" 
  })      }
    } catch (error) { console.error(error) }
  }
  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this question?")) return

    try {
      const token = localStorage.getItem('accessToken')
      const response = await fetch(`http://127.0.0.1:5000/api/questions/${id}`, {
        method: "DELETE",
        headers: { 'Authorization': `Bearer ${token}` }
      })

      if (response.ok) {
        // Remove from local state immediately
        setQuestions(questions.filter(q => q.id !== id))
      } else {
        alert("Failed to delete. Check permissions.")
      }
    } catch (error) {
      console.error("Delete error:", error)
    }
  }
  // 2. Filter logic for the search bar
  const filteredQuestions = questions.filter(q => 
    q.statement?.toLowerCase().includes(searchQuery.toLowerCase())
  )

  // 3. Dynamic Stats calculation
  const stats = [
    { label: "Total Questions", value: questions.length, icon: FileText, color: "text-blue-400" },
    { label: "MCQ", value: questions.filter(q => q.type === 'mcq').length, icon: FileText, color: "text-cyan-400" },
    { label: "Subjective", value: questions.filter(q => q.type === 'subjective').length, icon: AlignLeft, color: "text-purple-400" },
    { label: "Coding", value: questions.filter(q => q.type === 'coding').length, icon: Code, color: "text-green-400" },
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



          {/* HIDDEN FILE INPUT */}
  <input 
    type="file" 
    ref={fileInputRef} 
    onChange={handleFileUpload} 
    className="hidden" 
    accept=".csv, .xlsx, .xls"
  />

  {/* IMPORT BUTTON - UI remains the same */}
  <Button 
    variant="outline" 
    className="bg-transparent border-primary/50 text-primary hover:bg-primary/10"
    onClick={() => fileInputRef.current?.click()}
  >
    <Upload className="w-4 h-4 mr-2" /> 
    Import from Files
  </Button>

          <Button 
            className="neon-glow" 
            onClick={() => setShowAddForm(!showAddForm)}
          >
            {showAddForm ? <X className="w-4 h-4 mr-2" /> : <Plus className="w-4 h-4 mr-2" />}
            {showAddForm ? "Cancel" : "Add Question"}
          </Button>
        </div>
      </div>
      {/* Conditional Add Question Form (Matching your Create Exam style) */}
      {showAddForm && (
        <Card className="glass-card p-6 border-primary/20 animate-in fade-in slide-in-from-top-4">
          <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
            <Plus className="w-5 h-5 text-primary" />
            Create New Question
          </h2>
          <div className="grid gap-6">
            <div className="space-y-2">
              <Label>Question Statement</Label>
              <Input 
                placeholder="What is the result of 2 + 2?" 
                value={newQuestion.statement}
                onChange={(e) => setNewQuestion({...newQuestion, statement: e.target.value})}
              />
            </div>
            <div className="grid md:grid-cols-4 gap-4">
              <div className="space-y-2">
                <Label>Type</Label>
                <select 
                  className="w-full px-3 py-2 rounded-lg bg-input border border-border text-foreground"
                  value={newQuestion.type}
                  onChange={(e) => setNewQuestion({...newQuestion, type: e.target.value})}
                >
                  <option value="mcq">MCQ</option>
                  <option value="subjective">Subjective</option>
                  <option value="coding">Coding</option>
                </select>
              </div>
              <div className="space-y-2">
                <Label>Category / Tag</Label>
                <Input 
                  value={newQuestion.tags} 
                  onChange={e => setNewQuestion({...newQuestion, tags: e.target.value})} 
                  placeholder="e.g. Science, Math"
                />
              </div>
              <div className="space-y-2">
                <Label>Difficulty</Label>
                <select 
                  className="w-full px-3 py-2 rounded-lg bg-input border border-border text-foreground"
                  value={newQuestion.difficulty}
                  onChange={(e) => setNewQuestion({...newQuestion, difficulty: e.target.value})}
                >
                  <option value="easy">Easy</option>
                  <option value="medium">Medium</option>
                  <option value="hard">Hard</option>
                </select>
              </div>
              <div className="space-y-2">
                <Label>Marks</Label>
                <Input 
                  type="number" 
                  value={newQuestion.marks}
                  onChange={(e) => setNewQuestion({...newQuestion, marks: e.target.value})}
                />
              </div>
            </div>
            <div className="flex justify-end">
              <Button className="neon-glow px-8" onClick={handleSaveQuestion}>
                <Save className="w-4 h-4 mr-2" />
                Save to Bank
              </Button>
            </div>
          </div>
        </Card>
      )}

      {/* Dynamic Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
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

      {/* Search Filter */}
      <Card className="glass-card p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search questions by statement..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
      </Card>

      {/* Dynamic Questions List */}
      <Card className="glass-card p-6">
        <div className="space-y-4">
          {loading ? (
            <p className="text-center text-muted-foreground">Loading Question Bank...</p>
          ) : filteredQuestions.length === 0 ? (
            <p className="text-center text-muted-foreground py-10">No questions found.</p>
          ) : (
            filteredQuestions.map((question) => (
              <div
                key={question.id}
                className="flex items-start gap-4 p-4 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors"
              >
                <div className={`shrink-0 w-10 h-10 rounded-lg flex items-center justify-center ${
                  question.type === "mcq" ? "bg-blue-400/20" : 
                  question.type === "coding" ? "bg-green-400/20" : "bg-purple-400/20"
                }`}>
                  {question.type === "mcq" ? <FileText className="w-5 h-5 text-blue-400" /> : 
                   question.type === "coding" ? <Code className="w-5 h-5 text-green-400" /> : 
                   <AlignLeft className="w-5 h-5 text-purple-400" />}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="font-medium mb-2 text-pretty">{question.statement}</div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2 py-1 rounded bg-primary/20 text-primary text-xs font-bold uppercase">
                      {question.type}
                    </span>
                    <span className={`px-2 py-1 rounded text-xs font-medium capitalize ${
                      question.difficulty === "easy" ? "bg-green-400/20 text-green-400" :
                      question.difficulty === "medium" ? "bg-yellow-400/20 text-yellow-400" :
                      "bg-red-400/20 text-red-400"
                    }`}>
                      {question.difficulty}
                    </span>
                    <span className="text-xs text-muted-foreground">{question.marks} marks</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Button size="sm" variant="ghost"><Edit className="w-4 h-4" /></Button>
                  <Button 
                    size="sm" 
                    variant="ghost" 
                    onClick={() => handleDelete(question.id)} // Add this onClick handler
                  >
                  <Trash2 className="w-4 h-4 text-destructive" />
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>
      </Card>
    </div>
  )
}
