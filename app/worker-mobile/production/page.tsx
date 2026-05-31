"use client"

import * as React from "react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { Card } from "@/components/ui/card"
import { HugeiconsIcon } from "@hugeicons/react"
import { Add01Icon, CheckmarkCircle01Icon } from "@hugeicons/core-free-icons"

import { WorkerDashboardShell } from "@/app/worker-mobile/_components/worker-dashboard-shell"

type CurrentUser = {
  id: string
  displayName: string
  role: string
}

export default function WorkerProductionPage() {
  const [currentUser, setCurrentUser] = React.useState<CurrentUser | null>(null)
  const [totalWorkers, setTotalWorkers] = React.useState(0)
  const [loadingUser, setLoadingUser] = React.useState(true)
  const [loadError, setLoadError] = React.useState<string | null>(null)
  const [units, setUnits] = React.useState("0")
  const [saving, setSaving] = React.useState(false)
  const [lastSubmit, setLastSubmit] = React.useState<string | null>(null)

  const loadWorkerContext = React.useCallback(async () => {
    setLoadingUser(true)
    setLoadError(null)

    try {
      const sessionRes = await fetch("/api/auth/session", { cache: "no-store" })
      if (!sessionRes.ok) {
        setLoadError("Your session could not be loaded.")
        return
      }

      const sessionData = (await sessionRes.json()) as { user: { displayName: string; role: string } }

      const workersRes = await fetch("/api/worker/workers", { cache: "no-store" })
      if (!workersRes.ok) {
        setLoadError("Worker data is unavailable for this account.")
        return
      }

      const workersData = (await workersRes.json()) as { workers: Array<{ id: string; name: string; active: boolean }> }
      const workers = workersData.workers ?? []

      const normalizedDisplayName = sessionData.user.displayName.trim().toLowerCase()
      const currentWorker = workers.find((w) => w.name.trim().toLowerCase() === normalizedDisplayName)
      if (!currentWorker) {
        setLoadError("No worker record matches your account name. Please contact admin.")
        return
      }

      setCurrentUser({
        id: currentWorker.id,
        displayName: sessionData.user.displayName,
        role: sessionData.user.role,
      })
      setTotalWorkers(workers.length)
    } catch (error) {
      console.error("Failed to load user info:", error)
      setLoadError("Could not load worker information. Please try again.")
    } finally {
      setLoadingUser(false)
    }
  }, [])

  React.useEffect(() => {
    void loadWorkerContext()
  }, [loadWorkerContext])

  const parsedUnits = Number(units)
  const unitsPreview = Number.isFinite(parsedUnits) && parsedUnits >= 0 ? parsedUnits : 0

  const handleSubmit = async () => {
    const parsed = Number(units)
    if (!Number.isFinite(parsed) || parsed < 0) {
      toast.error("Enter valid units")
      return
    }

    if (!currentUser) {
      toast.error("Worker information not loaded")
      return
    }

    setSaving(true)
    try {
      const response = await fetch("/api/worker/production", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ workerId: currentUser.id, units: parsed }),
      })

      if (!response.ok) {
        const body = (await response.json().catch(() => null)) as { error?: string } | null
        toast.error(body?.error ?? "Could not submit production")
        return
      }

      setLastSubmit(`${currentUser.displayName}: ${parsed} units`)
      setUnits("0")
      toast.success("Production submitted successfully")
    } finally {
      setSaving(false)
    }
  }

  if (loadingUser) {
    return (
      <WorkerDashboardShell
        title="Daily Products"
        description="Loading your profile..."
        activeTab="production"
        metrics={[
          { label: "Workers", value: "-" },
          { label: "You", value: "-" },
          { label: "Units", value: "-" },
          { label: "Status", value: "-" },
        ]}
      >
        <div className="flex items-center justify-center py-8">
          <p className="text-sm text-muted-foreground">Loading worker information...</p>
        </div>
      </WorkerDashboardShell>
    )
  }

  if (!currentUser) {
    return (
      <WorkerDashboardShell
        title="Daily Products"
        description="Unable to load your worker profile"
        activeTab="production"
        metrics={[
          { label: "Workers", value: "-" },
          { label: "You", value: "-" },
          { label: "Units", value: "-" },
          { label: "Status", value: "Blocked" },
        ]}
      >
        <div className="space-y-3 rounded-lg border border-destructive/30 bg-destructive/5 p-4">
          <p className="text-sm font-medium text-foreground">{loadError ?? "Worker profile not found."}</p>
          <Button type="button" size="sm" onClick={() => void loadWorkerContext()}>
            Retry
          </Button>
        </div>
      </WorkerDashboardShell>
    )
  }

  return (
    <WorkerDashboardShell
      title="Daily Products"
      description="Submit your daily output from the mobile workstation."
      activeTab="production"
      metrics={[
        { label: "Workers", value: `${totalWorkers}` },
        { label: "You", value: currentUser.displayName },
        { label: "Units", value: `${unitsPreview}` },
        { label: "Status", value: saving ? "Saving..." : "Ready" },
      ]}
    >
      <div className="space-y-5">
        {/* Current User Info */}
        <div className="rounded-lg border border-primary/20 bg-primary/5 p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/20">
              <HugeiconsIcon icon={Add01Icon} className="h-5 w-5 text-primary" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-semibold text-foreground">{currentUser.displayName}</p>
              <p className="text-xs text-muted-foreground">Logged in as {currentUser.role}</p>
            </div>
          </div>
        </div>

        <Separator />

        {/* Units Input Section */}
        <div className="space-y-3">
          <Label htmlFor="units" className="text-sm font-semibold">
            Daily Units Output
          </Label>
          <div className="flex gap-2">
            <Input
              id="units"
              type="number"
              min="0"
              step="1"
              value={units}
              onChange={(event) => setUnits(event.target.value)}
              placeholder="0"
              className="h-10 flex-1"
            />
            <Button
              onClick={handleSubmit}
              disabled={saving || !currentUser || unitsPreview === 0}
              className="h-10 gap-2 px-4"
              size="sm"
            >
              <HugeiconsIcon icon={Add01Icon} className="h-4 w-4" />
              <span className="hidden sm:inline">Submit</span>
            </Button>
          </div>
        </div>

        {/* Success Status Card */}
        {lastSubmit && (
          <Card className="border-primary/20 bg-primary/5 p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/20">
                <HugeiconsIcon icon={CheckmarkCircle01Icon} className="h-4 w-4 text-primary" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-semibold text-primary">Submission Recorded</p>
                <p className="text-xs text-muted-foreground">{lastSubmit}</p>
              </div>
            </div>
          </Card>
        )}

        {/* Info Section */}
        <div className="rounded-lg border border-primary/10 bg-accent/30 p-3">
          <p className="text-xs text-muted-foreground">
            <span className="font-semibold text-foreground">Tip:</span> Enter only your own daily units before submitting.
          </p>
        </div>
      </div>
    </WorkerDashboardShell>
  )
}
