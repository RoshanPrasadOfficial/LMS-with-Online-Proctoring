"use client"

import { useEffect, useState } from "react"
import { Card } from "@/components/ui/card"
import { Shield, User, Clock, Globe, ArrowLeft } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"

interface LoginRecord {
    id: number
    email: string
    role: string
    login_time: string
    status: string
    ip_address: string
    user_agent: string
}

export default function LoginHistoryPage() {
    const [history, setHistory] = useState<LoginRecord[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState("")

    useEffect(() => {
        const fetchHistory = async () => {
            try {
                const response = await fetch("http://127.0.0.1:5000/api/auth/login-history")
                if (!response.ok) throw new Error("Failed to fetch login history from backend")
                const data = await response.json()
                setHistory(data)
            } catch (err: any) {
                console.error(err)
                setError(err.message || "Could not connect to backend server")
            } finally {
                setLoading(false)
            }
        }

        fetchHistory()
    }, [])

    return (
        <div className="p-4 sm:p-8 space-y-8 max-w-7xl mx-auto">
            <div className="flex items-center gap-4">
                <Link href="/admin/dashboard">
                    <Button variant="ghost" size="icon">
                        <ArrowLeft className="w-5 h-5" />
                    </Button>
                </Link>
                <div>
                    <h1 className="text-2xl sm:text-3xl font-bold mb-1">Login History</h1>
                    <p className="text-sm text-muted-foreground">Detailed activity logs for students and admins.</p>
                </div>
            </div>

            <Card className="glass-card overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-border/50 bg-muted/20">
                                <th className="p-4 font-semibold text-sm">User / Email</th>
                                <th className="p-4 font-semibold text-sm">Role</th>
                                <th className="p-4 font-semibold text-sm">Login Time</th>
                                <th className="p-4 font-semibold text-sm">IP Address</th>
                                <th className="p-4 font-semibold text-sm text-right">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border/50">
                            {loading ? (
                                <tr>
                                    <td colSpan={5} className="p-12 text-center text-muted-foreground">
                                        <div className="flex flex-col items-center gap-2">
                                            <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                                            Loading activity logs...
                                        </div>
                                    </td>
                                </tr>
                            ) : error ? (
                                <tr>
                                    <td colSpan={5} className="p-12 text-center text-destructive">
                                        {error}
                                    </td>
                                </tr>
                            ) : history.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="p-12 text-center text-muted-foreground italic">
                                        No login activity recorded yet.
                                    </td>
                                </tr>
                            ) : (
                                history.map((record) => (
                                    <tr key={record.id} className="hover:bg-muted/30 transition-colors group">
                                        <td className="p-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                                                    <User className="w-4 h-4 text-primary" />
                                                </div>
                                                <span className="font-medium text-sm sm:text-base">{record.email}</span>
                                            </div>
                                        </td>
                                        <td className="p-4">
                                            <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${record.role.toLowerCase() === 'admin'
                                                    ? 'bg-primary/20 text-primary border border-primary/30'
                                                    : 'bg-muted text-muted-foreground border border-border'
                                                }`}>
                                                {record.role.toLowerCase() === 'admin' && <Shield className="w-3 h-3" />}
                                                {record.role}
                                            </span>
                                        </td>
                                        <td className="p-4">
                                            <div className="flex flex-col">
                                                <span className="text-sm font-medium">{new Date(record.login_time).toLocaleDateString()}</span>
                                                <span className="text-xs text-muted-foreground">{new Date(record.login_time).toLocaleTimeString()}</span>
                                            </div>
                                        </td>
                                        <td className="p-4">
                                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                                <Globe className="w-4 h-4" />
                                                {record.ip_address || "N/A"}
                                            </div>
                                        </td>
                                        <td className="p-4 text-right">
                                            <span className="px-2 py-0.5 rounded bg-green-500/10 text-green-500 text-xs font-semibold border border-green-500/20">
                                                {record.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-8">
                <Card className="glass-card p-6 border-l-4 border-l-primary">
                    <h3 className="font-bold mb-2 flex items-center gap-2">
                        <Shield className="w-5 h-5 text-primary" />
                        Admin Access
                    </h3>
                    <p className="text-sm text-muted-foreground">
                        Total administrative logins recorded: {history.filter(h => h.role.toLowerCase() === 'admin').length}
                    </p>
                </Card>
                <Card className="glass-card p-6 border-l-4 border-l-cyan-400">
                    <h3 className="font-bold mb-2 flex items-center gap-2">
                        <User className="w-5 h-5 text-cyan-400" />
                        Student Access
                    </h3>
                    <p className="text-sm text-muted-foreground">
                        Total student logins recorded: {history.filter(h => h.role.toLowerCase() !== 'admin').length}
                    </p>
                </Card>
            </div>
        </div>
    )
}
