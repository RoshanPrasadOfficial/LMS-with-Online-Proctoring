"use client"

import { useState, useEffect } from "react"
// 1. Ensure this import is correct (next/navigation, NOT next/router)
import { useRouter } from "next/navigation"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Plus,
  Search,
  FileText,
  Calendar,
  Users,
  Clock,
  MoreVertical,
  Edit,
  Trash2,
  Copy,
  Eye,
  Filter,
} from "lucide-react"
import Link from "next/link"
import { CheckCircle } from "lucide-react";
// 1. Define the structure of your Exam object
// Updated Interface to match Database and Controller fields
interface Exam {
  id: number;
  exam_name?: string; // Used by database
  title?: string;     // Used by fallback logic
  status: "active" | "completed" | "scheduled" | "draft" | "published";
  start_time?: string; // The field from your SQL database
  date?: string;       // Fallback
  duration: string | number;
  candidates?: number;
  questions?: number;
  type?: string;
  rules?: {            // The JSON field from your SQL database
    type?: string;
    [key: string]: any; 
  };
}

export default function ExamsPage() {
  const router = useRouter() // 2. Initialize the router here
  const [searchQuery, setSearchQuery] = useState("")
  
  // 2. Tell the state it will hold an array of Exams
  const [exams, setExams] = useState<Exam[]>([]) 
  
  useEffect(() => {
    const fetchExams = async () => {
      try {
        // MATCH THE KEY FROM YOUR BROWSER STORAGE EXACTLY
        const token = localStorage.getItem('accessToken'); 
        
        if (!token) {
          console.error("No token found in local storage");
          return;
        }

        const response = await fetch('http://127.0.0.1:5000/api/exams', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        
        if (response.status === 401) {
          console.error("Unauthorized - Token might be expired or Role is incorrect");
          return;
        }

        const data = await response.json();
        // data will now be an array from your listExams controller
        setExams(data);
      } catch (error) {
        console.error("Fetch error:", error);
      }
    };
    fetchExams();
  }, []); // Remove router from dependency if not using it for redirection yet
const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this exam?")) return;
    
    try {
      const token = localStorage.getItem('accessToken');
      const response = await fetch(`http://127.0.0.1:5000/api/exams/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        setExams(exams.filter(exam => exam.id !== id));
      } else {
        alert("Failed to delete exam");
      }
    } catch (error) {
      console.error("Delete error:", error);
    }
  };

  const handleDuplicate = async (exam: Exam) => {
    try {
      const examLink = `${window.location.origin}/take-exam/${exam.id}`;
      const token = localStorage.getItem('accessToken');
      const response = await fetch('http://127.0.0.1:5000/api/exams', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` 
        },
        body: JSON.stringify({
          exam_name: `${exam.exam_name || exam.title} (Copy)`,
          duration: exam.duration,
          status: 'draft',
          // Add other fields you want to copy
        })
      });
      navigator.clipboard.writeText(examLink)
        .then(() => {
        alert("Exam link copied to clipboard!");
        })
        .catch((err) => {
        console.error("Failed to copy link: ", err);
        });

      if (response.ok) {
        // Handle successful duplication
      } else {
        alert("Failed to duplicate exam");
      }
    } catch (error) {
      console.error("Duplicate error:", error);
    }
  };

 const handleTogglePublish = async (exam: Exam) => {
  // If already published, you might use the general updateExam (PUT) to set it back to draft
  // But to publish, we use your specific POST route
  const isPublishing = exam.status !== "published";
  const url = `http://127.0.0.1:5000/api/exams/${exam.id}${isPublishing ? '/publish' : ''}`;
  const method = isPublishing ? 'POST' : 'PUT';

  try {
    const token = localStorage.getItem('accessToken');
    const response = await fetch(url, {
      method: method,
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}` 
      },
      // If unpublishing, send status: 'draft' in the body for the PUT request
      body: isPublishing ? null : JSON.stringify({ status: 'draft' })
    });

    if (response.ok) {
      setExams(exams.map(e => 
        e.id === exam.id ? { ...e, status: isPublishing ? 'published' : 'draft' } : e
      ));
    } else {
      const errorData = await response.json();
      alert(`Error: ${errorData.error || "Failed to update status"}`);
    }
  } catch (error) {
    console.error("Update error:", error);
  }
};
const filteredExams = (exams || []).filter(exam => {
  const name = exam.exam_name || exam.title || "";
  return name.toLowerCase().includes(searchQuery.toLowerCase());
});
  return (
    <div className="p-8 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold mb-2">
            Exam <span className="text-gradient">Management</span>
          </h1>
          <p className="text-muted-foreground">Create, manage, and monitor your examinations</p>
        </div>
        <Link href="/admin/exams/create">
          <Button title="Create New Exam" className="neon-glow">
            <Plus className="w-4 h-4 mr-2" />
            Create Exam
          </Button>
        </Link>
      </div>

      {/* Filters */}
      <Card className="glass-card p-4">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search exams..."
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

      {/* Exams Grid */}
      <div className="grid lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredExams.map((exam) => (
          <Card key={exam.id} className="glass-card p-6 hover:scale-105 transition-transform duration-300">
            <div className="flex items-start justify-between mb-4">
              <div
                className={`px-3 py-1 rounded-full text-xs font-medium ${
                  exam.status === "active"
                    ? "bg-green-400/20 text-green-400"
                    : exam.status === "completed"
                      ? "bg-blue-400/20 text-blue-400"
                      : "bg-yellow-400/20 text-yellow-400"
                }`}
              >
                {exam.status.charAt(0).toUpperCase() + exam.status.slice(1)}
              </div>
              <button className="text-muted-foreground hover:text-foreground">
                <MoreVertical className="w-5 h-5" />
              </button>
            </div>

            {/* Use the correct DB field name */}
            <h3 className="text-xl font-bold mb-4 text-balance">{exam.exam_name || exam.title || "Untitled Exam"}</h3>

            <div className="space-y-3">
              <div className="flex items-center gap-3 text-sm">
                <Calendar className="w-4 h-4 text-primary" />
                <span className="text-muted-foreground">
                  {/* Format the SQL date if it exists */}
                  {exam.start_time ? new Date(exam.start_time).toLocaleDateString() : exam.date}</span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <Clock className="w-4 h-4 text-secondary" />
                <span className="text-muted-foreground">{exam.duration} min</span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <Users className="w-4 h-4 text-accent" />
                <span className="text-muted-foreground">{exam.candidates || 0} candidates</span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <FileText className="w-4 h-4 text-chart-4" />
                <span className="text-muted-foreground">
                  {exam.questions || 0} questions • {typeof exam.rules === 'object' ? exam.rules?.type : exam.type}
                </span>
              </div>
            </div>

            <div className="flex gap-2 mt-6">
              <Link href={`/admin/exams/${exam.id}/questions`}>
                <Button size="sm" variant="outline" className="flex-1 bg-transparent">
                  <Eye className="w-4 h-4 mr-1" />
                     View
                </Button>
              </Link>
              {/* EDIT BUTTON */}
              <Button 
                size="sm" 
                variant="outline" 
                className="bg-transparent"
                onClick={() => router.push(`/admin/exams/${exam.id}/questions`)}
              >
                <Edit className="w-4 h-4" />
              </Button>

              {/* NEW PUBLISH BUTTON */}
  <Button 
    size="sm" 
    variant={exam.status === "published" ? "default" : "outline"} 
    className={exam.status === "published" ? "bg-green-600" : "bg-transparent text-blue-400"}
    onClick={() => handleTogglePublish(exam)}
    title={exam.status === "published" ? "Unpublish" : "Publish"}
  >
    <CheckCircle className="w-4 h-4 mr-1" />
    {exam.status === "published" ? "Published" : "Publish"}
  </Button>

              {/* DELETE BUTTON */}
              <Button 
                size="sm" 
                variant="outline" 
                className="bg-transparent text-red-500 hover:bg-red-500/10"
                onClick={() => handleDelete(exam.id)}
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}
