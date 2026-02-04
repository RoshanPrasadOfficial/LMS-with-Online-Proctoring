import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Settings, Bell, Shield, Save } from "lucide-react"

export default function SettingsPage() {
  return (
    <div className="p-8 space-y-6 max-w-5xl">
      {/* Header */}
      <div>
        <h1 className="text-4xl font-bold mb-2">
          <span className="text-gradient">Settings</span>
        </h1>
        <p className="text-muted-foreground">Configure your examination system</p>
      </div>

      {/* General Settings */}
      <Card className="glass-card p-6">
        <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
          <Settings className="w-5 h-5 text-primary" />
          General Settings
        </h2>
        <div className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="institution">Institution Name</Label>
              <Input id="institution" defaultValue="University of Technology" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="contact">Contact Email</Label>
              <Input id="contact" type="email" defaultValue="admin@codevocado.com" />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="timezone">Timezone</Label>
            <select id="timezone" className="w-full px-3 py-2 rounded-lg bg-input border border-border text-foreground">
              <option>UTC-5 (Eastern Time)</option>
              <option>UTC-6 (Central Time)</option>
              <option>UTC-7 (Mountain Time)</option>
              <option>UTC-8 (Pacific Time)</option>
            </select>
          </div>
        </div>
      </Card>

      {/* AI Proctoring Settings */}
      <Card className="glass-card p-6">
        <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
          <Shield className="w-5 h-5 text-primary" />
          AI Proctoring
        </h2>
        <div className="space-y-4">
          {[
            { label: "Enable Face Recognition", desc: "Verify candidate identity" },
            { label: "Multiple Face Detection", desc: "Alert when multiple people detected" },
            { label: "Tab Switch Monitoring", desc: "Track browser activity" },
            { label: "Voice Detection", desc: "Monitor audio for cheating" },
            { label: "Auto-flagging", desc: "Automatically flag violations" },
          ].map((setting, i) => (
            <label key={i} className="flex items-center justify-between p-4 rounded-lg bg-muted/30 cursor-pointer">
              <div>
                <div className="font-medium">{setting.label}</div>
                <div className="text-sm text-muted-foreground">{setting.desc}</div>
              </div>
              <input type="checkbox" defaultChecked className="w-4 h-4" />
            </label>
          ))}
        </div>
      </Card>

      {/* Notification Settings */}
      <Card className="glass-card p-6">
        <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
          <Bell className="w-5 h-5 text-primary" />
          Notifications
        </h2>
        <div className="space-y-4">
          {[
            "Email notifications for new violations",
            "Daily exam summary reports",
            "Candidate registration alerts",
            "System maintenance notifications",
          ].map((notif, i) => (
            <label key={i} className="flex items-center justify-between p-4 rounded-lg bg-muted/30 cursor-pointer">
              <span className="font-medium">{notif}</span>
              <input type="checkbox" defaultChecked className="w-4 h-4" />
            </label>
          ))}
        </div>
      </Card>

      {/* Save Button */}
      <div className="flex justify-end">
        <Button className="neon-glow px-8">
          <Save className="w-4 h-4 mr-2" />
          Save Changes
        </Button>
      </div>
    </div>
  )
}
