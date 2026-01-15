"use client";
import { useEffect, useState } from "react";
import { jwtDecode } from "jwt-decode";
import { useRouter } from "next/navigation";

import type React from "react"
import Link from "next/link"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { LogOut, User } from "lucide-react"

interface UserPayload {
  id: number;
  email: string;
  name: string; // This is the 'name' we added to the backend payload
  role: string;
}

export default function StudentLayout({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserPayload | null>(null);
  const router = useRouter();
  useEffect(() => {
    const token = localStorage.getItem("accessToken");
    
    if (!token) {
      // If no token exists, send them back to login
      router.push("/auth/login");
      return;
    }

    try {
      const decoded = jwtDecode<UserPayload>(token);
      setUser(decoded);
    } catch (error) {
      console.error("Failed to decode token:", error);
      localStorage.removeItem("accessToken");
      router.push("/auth/login");
    }
  }, [router]);
  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="glass border-b border-border/50 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link href="/student/dashboard" className="flex items-center gap-3">
              <Image src="/logo.png" alt="Codevocado" width={36} height={36} className="rounded-lg" />
              <div>
                <div className="font-bold text-lg">Codevocado</div>
                <div className="text-xs text-muted-foreground">Student Portal</div>
              </div>
            </Link>

            <div className="flex items-center gap-4">
              <div className="hidden sm:flex items-center gap-3 px-3 py-2 rounded-lg bg-muted/50">
                <User className="w-4 h-4 text-muted-foreground" />
                <div className="text-sm">
                  <div className="font-medium">{user?.name || "Loading..."}</div>
                  <div className="text-xs text-muted-foreground">ID: {user?.id ? `ST${user.id.toString().padStart(6, '0')}` : "ST000000"}</div>
                </div>
              </div>
              <Link href="/auth/login">
                <Button variant="ghost" size="sm">
                  <LogOut className="w-4 h-4 mr-2" />
                  Logout
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">{children}</main>
    </div>
  )
}
