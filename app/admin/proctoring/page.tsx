import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Brain, Camera, Mic, Monitor, Eye, Shield, Settings, TrendingUp } from "lucide-react"

export default function ProctoringPage() {
  const aiModels = [
    {
      name: "Face Recognition",
      icon: Camera,
      status: "active",
      accuracy: 98.5,
      description: "Continuous facial recognition and identity verification",
      color: "text-blue-400",
      bgColor: "bg-blue-400/10",
    },
    {
      name: "Multiple Face Detection",
      icon: Eye,
      status: "active",
      accuracy: 97.2,
      description: "Detects presence of multiple people in frame",
      color: "text-cyan-400",
      bgColor: "bg-cyan-400/10",
    },
    {
      name: "Gaze Tracking",
      icon: Eye,
      status: "active",
      accuracy: 95.8,
      description: "Monitors eye movement and attention direction",
      color: "text-purple-400",
      bgColor: "bg-purple-400/10",
    },
    {
      name: "Voice Detection",
      icon: Mic,
      status: "active",
      accuracy: 96.3,
      description: "Audio analysis for unauthorized communication",
      color: "text-green-400",
      bgColor: "bg-green-400/10",
    },
    {
      name: "Tab Switch Detection",
      icon: Monitor,
      status: "active",
      accuracy: 100,
      description: "Tracks browser and application switching",
      color: "text-yellow-400",
      bgColor: "bg-yellow-400/10",
    },
    {
      name: "Behavior Analysis",
      icon: Brain,
      status: "active",
      accuracy: 94.1,
      description: "AI-powered suspicious behavior pattern detection",
      color: "text-pink-400",
      bgColor: "bg-pink-400/10",
    },
  ]

  const stats = [
    { label: "Total Scans", value: "1.2M", change: "+12%", trend: "up" },
    { label: "Violations Detected", value: "8.4K", change: "+5%", trend: "up" },
    { label: "False Positives", value: "2.1%", change: "-8%", trend: "down" },
    { label: "Avg Accuracy", value: "96.8%", change: "+1.2%", trend: "up" },
  ]

  return (
    <div className="p-8 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold mb-2">
            AI <span className="text-gradient">Proctoring</span>
          </h1>
          <p className="text-muted-foreground">Configure and monitor AI proctoring systems</p>
        </div>
        <Button className="neon-glow">
          <Settings className="w-4 h-4 mr-2" />
          Configure
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <Card key={i} className="glass-card p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted-foreground">{stat.label}</span>
              <span className={`text-xs font-medium ${stat.trend === "up" ? "text-green-400" : "text-red-400"}`}>
                {stat.change}
              </span>
            </div>
            <div className="text-3xl font-bold">{stat.value}</div>
          </Card>
        ))}
      </div>

      {/* AI Models */}
      <div>
        <h2 className="text-2xl font-bold mb-6">AI Detection Models</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {aiModels.map((model, i) => (
            <Card key={i} className="glass-card p-6 hover:scale-105 transition-transform duration-300">
              <div className="flex items-start justify-between mb-4">
                <div className={`w-12 h-12 rounded-xl ${model.bgColor} flex items-center justify-center`}>
                  <model.icon className={`w-6 h-6 ${model.color}`} />
                </div>
                <div className="px-3 py-1 rounded-full bg-green-400/20 text-green-400 text-xs font-medium">
                  {model.status}
                </div>
              </div>

              <h3 className="text-lg font-bold mb-2">{model.name}</h3>
              <p className="text-sm text-muted-foreground mb-4">{model.description}</p>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Accuracy</span>
                  <span className="font-medium">{model.accuracy}%</span>
                </div>
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-primary to-secondary transition-all"
                    style={{ width: `${model.accuracy}%` }}
                  />
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Real-time Analytics */}
      <Card className="glass-card p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold">Real-time Detection Performance</h2>
          <Button variant="ghost" size="sm">
            <TrendingUp className="w-4 h-4 mr-2" />
            View Analytics
          </Button>
        </div>

        <div className="aspect-video rounded-lg bg-muted/30 flex items-center justify-center">
          <div className="text-center">
            <TrendingUp className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <p className="text-lg font-medium text-muted-foreground">Performance Chart Placeholder</p>
            <p className="text-sm text-muted-foreground mt-2">Real-time AI detection metrics and trends</p>
          </div>
        </div>
      </Card>

      {/* System Health */}
      <Card className="glass-card p-6">
        <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
          <Shield className="w-5 h-5 text-primary" />
          System Health
        </h2>
        <div className="grid md:grid-cols-3 gap-6">
          <div className="text-center">
            <div className="text-4xl font-bold text-green-400 mb-2">99.9%</div>
            <div className="text-sm text-muted-foreground">Uptime</div>
          </div>
          <div className="text-center">
            <div className="text-4xl font-bold text-blue-400 mb-2">45ms</div>
            <div className="text-sm text-muted-foreground">Avg Response Time</div>
          </div>
          <div className="text-center">
            <div className="text-4xl font-bold text-purple-400 mb-2">156</div>
            <div className="text-sm text-muted-foreground">Active Sessions</div>
          </div>
        </div>
      </Card>
    </div>
  )
}
