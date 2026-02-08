"use client"

import { useState, useEffect, useRef } from "react" // Added useRef
import * as XLSX from 'xlsx'; // Added XLSX
import { useParams } from "next/navigation"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Plus, Database, FileText, Code, AlignLeft, Edit, Trash2, Copy, X, Upload, CheckCircle } from "lucide-react"
// Define the Question interface properly
interface Question {
  id?: number; // Optional because new questions won't have an ID yet
  exam_id: string | string[];
  type: 'mcq' | 'subjective' | 'coding' | string;
  statement: string;
  choices: any;
  correct_answer: any;
  marks: number;
  difficulty: 'easy' | 'medium' | 'hard' | string;
}

export default function ExamQuestionPanel() {
  const { id } = useParams()
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true)
  const [showAddModal, setShowAddModal] = useState(false);
  // New States for Bank functionality
  const [showBankModal, setShowBankModal] = useState(false);
  const [bankQuestions, setBankQuestions] = useState<Question[]>([]);
  const [selectedBankIds, setSelectedBankIds] = useState<number[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  // Added id to the newQuestion state to track if we are editing
  const [newQuestion, setNewQuestion] = useState<Partial<Question>>({
    type: 'mcq',
    statement: '',
    marks: 1,
    difficulty: 'medium',
    choices: ['', ''],
    correct_answer: 0
  });

  const fetchQuestions = async () => {
    try {
      const token = localStorage.getItem('accessToken')
      const res = await fetch(`http://127.0.0.1:5000/api/exams/${id}/questions`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      const data = await res.json()
      setQuestions(Array.isArray(data) ? data : [])
    } catch (err) {
      console.error("Failed to fetch questions", err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (id) fetchQuestions()
  }, [id])

  // --- HANDLERS ---

  const handleDeleteQuestion = async (qId: number) => {
    if (!confirm("Delete this question?")) return;
    try {
      const token = localStorage.getItem('accessToken');
      await fetch(`http://127.0.0.1:5000/api/questions/${qId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      setQuestions(prev => prev.filter(q => q.id !== qId));
    } catch (err) {
      console.error("Delete failed", err);
    }
  };

  const handleCopyQuestion = async (q: Question) => {
    try {
      const token = localStorage.getItem('accessToken');
      const { id: _, ...rest } = q; // Remove ID to create a new record
      const res = await fetch(`http://127.0.0.1:5000/api/exams/${id}/questions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ ...rest, statement: `${rest.statement} (Copy)` })
      });
      if (res.ok) fetchQuestions();
    } catch (err) {
      console.error("Copy failed", err);
    }
  };

  const handleEditClick = (q: Question) => {
    setNewQuestion({ ...q });
    setShowAddModal(true);
  };

  const handleSaveQuestion = async () => {
    try {
      const token = localStorage.getItem('accessToken');
      const isUpdate = !!newQuestion.id;
      const url = isUpdate
        ? `http://127.0.0.1:5000/api/questions/${newQuestion.id}`
        : `http://127.0.0.1:5000/api/exams/${id}/questions`;

      const response = await fetch(url, {
        method: isUpdate ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ ...newQuestion, exam_id: id })
      });

      if (response.ok) {
        setShowAddModal(false);
        fetchQuestions();
      } else {
        alert("Failed to save question");
      }
    } catch (error) {
      console.error("Network error:", error);
    }
  };

  const addChoice = () => {
    const currentChoices = Array.isArray(newQuestion.choices) ? newQuestion.choices : [];
    setNewQuestion({ ...newQuestion, choices: [...currentChoices, ''] });
  };

  const updateChoice = (index: number, value: string) => {
    const newChoices = [...(newQuestion.choices as string[])];
    newChoices[index] = value;
    setNewQuestion({ ...newQuestion, choices: newChoices });
  };
  // Handle Excel Import
  const handleExcelImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (evt) => {
      try {
        const bstr = evt.target?.result;
        const wb = XLSX.read(bstr, { type: 'binary' });
        const ws = wb.Sheets[wb.SheetNames[0]];
        const data = XLSX.utils.sheet_to_json(ws);

        const formatted = data.map((q: any) => ({
          statement: q.Question || q.statement,
          type: (q.Type || q.type || 'mcq').toLowerCase(),
          marks: parseInt(q.Marks || q.marks || 1),
          difficulty: (q.Difficulty || q.difficulty || 'medium').toLowerCase(),
          choices: q.Choices ? q.Choices.split(',').map((c: string) => c.trim()) : [],
          correct_answer: q.CorrectAnswer || q.correct_answer || "",
          exam_id: id // Link to current exam
        }));

        const token = localStorage.getItem('accessToken');
        const res = await fetch('http://127.0.0.1:5000/api/questions/import', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
          body: JSON.stringify({ questions: formatted })
        });

        if (res.ok) {
          alert("Import successful!");
          fetchQuestions();
        }
      } catch (err) {
        alert("Failed to parse Excel file.");
      }
    };
    reader.readAsBinaryString(file);
  };

  // Fetch questions from the Global Bank (where exam_id is null)
  const openBankModal = async () => {
    setShowBankModal(true);
    try {
      const token = localStorage.getItem('accessToken');
      const res = await fetch(`http://127.0.0.1:5000/api/questions`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      // Only show questions NOT already in an exam (or filter as needed)
      setBankQuestions(data.filter((q: any) => !q.exam_id));
    } catch (err) {
      console.error(err);
    }
  };

  // Save selected questions from Bank to this Exam
  const handleAddFromBank = async () => {
    try {
      const token = localStorage.getItem('accessToken');
      await Promise.all(selectedBankIds.map(qId =>
        fetch(`http://127.0.0.1:5000/api/questions/${qId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
          body: JSON.stringify({ exam_id: id })
        })
      ));
      setShowBankModal(false);
      setSelectedBankIds([]);
      fetchQuestions();
    } catch (err) {
      alert("Error adding questions from bank");
    }
  };

  return (
    <div className="p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold mb-2">Exam <span className="text-gradient">#{id} Questions</span></h1>
          <p className="text-muted-foreground">Manage questions for this exam</p>
        </div>
        <div className="flex gap-3">

          {/* Hidden Input */}
          <input type="file" ref={fileInputRef} onChange={handleExcelImport} className="hidden" accept=".xlsx, .xls, .csv" />

          <Button variant="outline" className="bg-transparent border-primary/50 text-primary" onClick={() => fileInputRef.current?.click()}>
            <Upload className="w-4 h-4 mr-2" /> Import Excel
          </Button>

          <Button variant="outline" className="bg-transparent border-accent/50 text-accent hover:bg-accent/10" onClick={openBankModal}>
            <Database className="w-4 h-4 mr-2" /> Add from Bank
          </Button>

          <Button className="neon-glow" onClick={() => {
            setNewQuestion({ type: 'mcq', statement: '', marks: 1, difficulty: 'medium', choices: ['', ''], correct_answer: 0 });
            setShowAddModal(true);
          }}>
            <Plus className="w-4 h-4 mr-2" /> Add New
          </Button>
        </div>
      </div>
      {showBankModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <Card className="glass-card w-full max-w-3xl p-6 max-h-[80vh] flex flex-col">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold">Select from Question Bank</h2>
              <Button variant="ghost" size="icon" onClick={() => setShowBankModal(false)}><X className="w-5 h-5" /></Button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-2 mb-6">
              {bankQuestions.map(q => (
                <div
                  key={q.id}
                  onClick={() => {
                    if (selectedBankIds.includes(q.id!)) {
                      setSelectedBankIds(selectedBankIds.filter(i => i !== q.id));
                    } else {
                      setSelectedBankIds([...selectedBankIds, q.id!]);
                    }
                  }}
                  className={`p-4 rounded-lg border cursor-pointer transition-all ${selectedBankIds.includes(q.id!) ? 'border-primary bg-primary/10' : 'bg-muted/20 border-transparent'}`}
                >
                  <div className="flex justify-between items-center">
                    <span className="font-medium">{q.statement}</span>
                    {selectedBankIds.includes(q.id!) && <CheckCircle className="w-5 h-5 text-primary" />}
                  </div>
                </div>
              ))}
            </div>

            <div className="flex gap-3">
              <Button variant="outline" className="flex-1" onClick={() => setShowBankModal(false)}>Cancel</Button>
              <Button className="flex-1 neon-glow" onClick={handleAddFromBank} disabled={selectedBankIds.length === 0}>
                Add Selected ({selectedBankIds.length})
              </Button>
            </div>
          </Card>
        </div>
      )}
      <Card className="glass-card p-6">
        <div className="space-y-4">
          {loading ? <p>Loading...</p> : questions.map((q) => (
            <div key={q.id} className="flex items-start gap-4 p-4 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors">
              <div className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0 bg-primary/10">
                {q.type === 'mcq' ? <FileText className="w-5 h-5 text-blue-400" /> : <Code className="w-5 h-5 text-green-400" />}
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-medium mb-2">{q.statement}</div>
                <div className="flex gap-2">
                  <span className="px-2 py-1 rounded bg-primary/20 text-primary text-xs font-bold uppercase">{q.type}</span>
                  <span className="text-xs text-muted-foreground">{q.marks} Marks</span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button size="sm" variant="ghost" onClick={() => handleEditClick(q)}><Edit className="w-4 h-4" /></Button>
                <Button size="sm" variant="ghost" onClick={() => handleCopyQuestion(q)}><Copy className="w-4 h-4" /></Button>
                <Button size="sm" variant="ghost" onClick={() => q.id && handleDeleteQuestion(q.id)}><Trash2 className="w-4 h-4 text-destructive" /></Button>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <Card className="glass-card w-full max-w-2xl p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold">{newQuestion.id ? 'Edit' : 'Add'} Question</h2>
              <Button variant="ghost" size="icon" onClick={() => setShowAddModal(false)}><X className="w-5 h-5" /></Button>
            </div>
            <div className="space-y-4">
              <textarea
                className="w-full bg-muted/50 border rounded-md p-3 min-h-24 focus:ring-2 focus:ring-primary outline-none"
                placeholder="Question Statement"
                value={newQuestion.statement}
                onChange={(e) => setNewQuestion({ ...newQuestion, statement: e.target.value })}
              />
              <div className="grid grid-cols-2 gap-4">
                <select className="bg-muted/50 border rounded-md p-2" value={newQuestion.type} onChange={(e) => setNewQuestion({ ...newQuestion, type: e.target.value })}>
                  <option value="mcq">MCQ</option>
                  <option value="subjective">Subjective</option>
                  <option value="coding">Coding</option>
                </select>
                <Input type="number" value={newQuestion.marks} onChange={(e) => setNewQuestion({ ...newQuestion, marks: parseInt(e.target.value) })} />
              </div>

              {newQuestion.type === 'mcq' && Array.isArray(newQuestion.choices) && (
                <div className="space-y-2">
                  {newQuestion.choices.map((choice, idx) => (
                    <div key={idx} className="flex gap-2 items-center">
                      <input type="radio" checked={newQuestion.correct_answer === idx} onChange={() => setNewQuestion({ ...newQuestion, correct_answer: idx })} />
                      <Input value={choice} onChange={(e) => updateChoice(idx, e.target.value)} />
                    </div>
                  ))}
                  <Button variant="outline" size="sm" onClick={addChoice} className="w-full border-dashed">Add Option</Button>
                </div>
              )}

              <div className="flex gap-3 pt-4">
                <Button variant="outline" className="flex-1" onClick={() => setShowAddModal(false)}>Cancel</Button>
                <Button className="flex-1 neon-glow" onClick={handleSaveQuestion}>Save Question</Button>
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  )
}