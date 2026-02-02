"use client"

import { useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card } from "@/components/ui/card"
import { Eye, EyeOff, Lock, Mail } from "lucide-react"

export default function LoginPage() {
  const router = useRouter()

  const [showPassword, setShowPassword] = useState(false)
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [role, setRole] = useState<"admin" | "student">("student")
  const [error, setError] = useState("")

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError("")

    try {
      const res = await fetch("http://localhost:5000/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      })

      const data = await res.json()

      if (res.ok) {
        // Save backend tokens
        localStorage.setItem("accessToken", data.accessToken)
        localStorage.setItem("refreshToken", data.refreshToken)
        // ✅ ADD THIS
  localStorage.setItem(
    "currentUser",
    JSON.stringify({
      email,
      role,
      name: role === "admin" ? "Admin" : "Student",
    })
  )

        // Redirect based on role
        if (role === "admin") router.push("/admin/dashboard")
        else router.push("/student/dashboard")
        return
      } else {
        setError(data.error || "Login failed")
        return
      }

      // Save tokens & user
      localStorage.setItem("accessToken", data.accessToken)
      localStorage.setItem("refreshToken", data.refreshToken)
      if (data.user) {
        localStorage.setItem("currentUser", JSON.stringify(data.user))
      }

      // Redirect based on backend role
      const backendRole = (data.user?.role || "").toString().toLowerCase()
      if (backendRole === "admin" || backendRole === "examiner") {
        router.push("/admin/dashboard")
      } else {
        router.push("/student/dashboard")
      }
    } catch (err) {
      console.error("Backend connection failed:", err)
    }

    // Fallback: Check localStorage users
    const storedUsers = localStorage.getItem("users")
    const users = storedUsers ? JSON.parse(storedUsers) : []

    const user = users.find(
      (u: any) => u.email === email && u.password === password && u.role === role
    )

    if (user) {
      const userObj = {
          name: user.name,
          email: user.email,
          role: user.role,
          studentId: user.studentId,
        };
      localStorage.setItem(
  "currentUser",
  JSON.stringify({
    email: email,
    role: role,
    name: "Student"
  })
);

      // ADD THIS LINE: This stops the dashboard from redirecting you
      localStorage.setItem("accessToken", "mock-token-" + btoa(JSON.stringify(userObj)));

      if (role === "admin") router.push("/admin/dashboard");
      else router.push("/student/dashboard");
    } else {
      setError("Login failed")
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-accent/10" />

      <div className="w-full max-w-md relative z-10">
        <Link href="/" className="flex items-center justify-center gap-2 mb-8">
          <Image src="/logo.png" alt="Codevocado" width={48} height={48} />
          <span className="font-bold text-2xl">Codevocado</span>
        </Link>

        <Card className="glass-card p-8">
          <div className="text-center mb-6">
            <h1 className="text-2xl font-bold">
              {role === "admin" ? "Admin Login" : "Welcome Back"}
            </h1>
            <p className="text-muted-foreground">
              {role === "admin"
                ? "Access administrative dashboard"
                : "Sign in to your account"}
            </p>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded bg-destructive/20 text-destructive text-sm">
              {error}
            </div>
          )}

          {/* Role Toggle */}
          <div className="flex gap-2 mb-6">
            <button
              type="button"
              onClick={() => setRole("student")}
              className={`flex-1 py-2.5 sm:py-3 px-3 sm:px-4 rounded-lg font-medium text-sm sm:text-base transition-all ${
                role === "student"
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground hover:bg-muted/80"
              }`}
            >
              Student
            </button>
            <button
              type="button"
              onClick={() => setRole("admin")}
              className={`flex-1 py-2.5 sm:py-3 px-3 sm:px-4 rounded-lg font-medium text-sm sm:text-base transition-all ${
                role === "admin"
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground hover:bg-muted/80"
              }`}
            >
              Admin
            </button>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <Label>Email</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-10"
                  required
                />
              </div>
            </div>

            <div>
              <Label>Password</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-10 pr-10"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <Button type="submit" className="w-full">
              {role === "admin" ? "Login as Admin" : "Sign In"}
            </Button>
          </form>

          <p className="text-center text-sm mt-4">
            Don’t have an account?{" "}
            <Link href="/auth/register" className="text-primary">
              Sign up
            </Link>
          </p>
        </Card>
      </div>
    </div>
  )
}
