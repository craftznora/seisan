"use client"

import * as React from "react"
import { toast } from "sonner"
import jsQR from "jsqr"

import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { Card } from "@/components/ui/card"
import { HugeiconsIcon } from "@hugeicons/react"
import { QrCodeIcon, StopIcon, CheckmarkCircle01Icon } from "@hugeicons/core-free-icons"

import { WorkerDashboardShell } from "@/app/worker-mobile/_components/worker-dashboard-shell"

type CurrentUser = {
  id: string
  displayName: string
  role: string
}

type Statistics = {
  totalWorkers: number
  activeWorkers: number
}

export default function WorkerAttendancePage() {
  const [currentUser, setCurrentUser] = React.useState<CurrentUser | null>(null)
  const [stats, setStats] = React.useState<Statistics>({ totalWorkers: 0, activeWorkers: 0 })
  const [loadingUser, setLoadingUser] = React.useState(true)
  const [loadError, setLoadError] = React.useState<string | null>(null)
  const [scanning, setScanning] = React.useState(false)
  const [scanError, setScanError] = React.useState<string | null>(null)
  const [cameraSupported, setCameraSupported] = React.useState(true)
  const [lastScan, setLastScan] = React.useState("")

  const videoRef = React.useRef<HTMLVideoElement | null>(null)
  const streamRef = React.useRef<MediaStream | null>(null)
  const scanningRef = React.useRef(false)
  const detectorRef = React.useRef<{ detect: (input: HTMLVideoElement) => Promise<Array<{ rawValue?: string }>> } | null>(null)
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null)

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

      setStats({
        totalWorkers: workers.length,
        activeWorkers: workers.filter((w) => w.active).length,
      })
    } catch (error) {
      console.error("Failed to load user info:", error)
      setLoadError("Could not load worker information. Please try again.")
    } finally {
      setLoadingUser(false)
    }
  }, [])

  // Fetch current user and stats on mount
  React.useEffect(() => {
    void loadWorkerContext()
  }, [loadWorkerContext])

  React.useEffect(() => {
    setCameraSupported(!!navigator.mediaDevices?.getUserMedia)

    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop())
      }
    }
  }, [])

  const submitAttendanceToken = React.useCallback(
    async (token: string) => {
      if (!currentUser) {
        toast.error("Worker information not loaded")
        return false
      }

      const response = await fetch("/api/worker/attendance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ workerId: currentUser.id, token }),
      })

      if (!response.ok) {
        const body = (await response.json().catch(() => null)) as { error?: string } | null
        toast.error(body?.error ?? "Could not mark attendance")
        return false
      }

      setLastScan(new Date().toLocaleTimeString())
      toast.success("Attendance marked successfully")
      return true
    },
    [currentUser]
  )

  const startScan = React.useCallback(async () => {
    setScanError(null)

    if (!currentUser) {
      toast.error("Worker information not loaded")
      return
    }

    if (!cameraSupported) {
      const message = "Live camera unavailable. Use HTTPS or localhost in the mobile app URL."
      setScanError(message)
      toast.error(message)
      return
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: "environment" } },
        audio: false,
      })

      streamRef.current = stream
      const video = videoRef.current
      if (video) {
        video.srcObject = stream
        await video.play()
      }

      scanningRef.current = true
      setScanning(true)

      const decodeFromVideoFrame = async (video: HTMLVideoElement) => {
        if ("BarcodeDetector" in window) {
          if (!detectorRef.current) {
            const Detector = (window as unknown as {
              BarcodeDetector: new (args: { formats: string[] }) => {
                detect: (input: HTMLVideoElement) => Promise<Array<{ rawValue?: string }>>
              }
            }).BarcodeDetector
            detectorRef.current = new Detector({ formats: ["qr_code"] })
          }

          const codes = await detectorRef.current.detect(video)
          return codes[0]?.rawValue ?? null
        }

        // Fallback for browsers/WebViews without BarcodeDetector.
        if (video.videoWidth === 0 || video.videoHeight === 0) {
          return null
        }

        const canvas = canvasRef.current ?? document.createElement("canvas")
        canvasRef.current = canvas
        canvas.width = video.videoWidth
        canvas.height = video.videoHeight
        const context = canvas.getContext("2d", { willReadFrequently: true })
        if (!context) return null

        context.drawImage(video, 0, 0, canvas.width, canvas.height)
        const imageData = context.getImageData(0, 0, canvas.width, canvas.height)
        const result = jsQR(imageData.data, imageData.width, imageData.height, {
          inversionAttempts: "dontInvert",
        })

        return result?.data ?? null
      }

      const runLoop = async () => {
        const video = videoRef.current
        if (!video || !scanningRef.current) return

        try {
          const code = await decodeFromVideoFrame(video)

          if (code) {
            scanningRef.current = false
            setScanning(false)
            if (streamRef.current) {
              streamRef.current.getTracks().forEach((track) => track.stop())
            }

            await submitAttendanceToken(code)
            return
          }
        } catch {
          // Keep scanning loop alive.
        }

        requestAnimationFrame(() => {
          void runLoop()
        })
      }

      void runLoop()
    } catch {
      const message = "Camera permission denied or unavailable"
      setScanError(message)
      toast.error(message)
    }
  }, [cameraSupported, currentUser, submitAttendanceToken])

  const stopScan = React.useCallback(() => {
    scanningRef.current = false
    setScanning(false)
    setScanError(null)
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop())
    }
  }, [])

  if (loadingUser) {
    return (
      <WorkerDashboardShell
        title="Attendance Scanner"
        description="Loading your profile..."
        activeTab="attendance"
        metrics={[
          { label: "Total", value: "-" },
          { label: "Active", value: "-" },
          { label: "Your Account", value: "-" },
          { label: "Last Scan", value: "-" },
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
        title="Attendance Scanner"
        description="Unable to load your worker profile"
        activeTab="attendance"
        metrics={[
          { label: "Total", value: "-" },
          { label: "Active", value: "-" },
          { label: "Your Account", value: "-" },
          { label: "Last Scan", value: "-" },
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
      title="Attendance Scanner"
      description="Scan the desktop QR code to mark your attendance in real time."
      activeTab="attendance"
      metrics={[
        { label: "Total", value: `${stats.totalWorkers}` },
        { label: "Active", value: `${stats.activeWorkers}` },
        { label: "Your Account", value: currentUser.displayName },
        { label: "Last Scan", value: lastScan || "-" },
      ]}
    >
      <div className="space-y-5">
        {/* Current User Info */}
        <div className="rounded-lg border border-primary/20 bg-primary/5 p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/20">
              <HugeiconsIcon icon={QrCodeIcon} className="h-5 w-5 text-primary" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-semibold text-foreground">{currentUser.displayName}</p>
              <p className="text-xs text-muted-foreground">Logged in as {currentUser.role}</p>
            </div>
          </div>
        </div>

        <Separator />

        {/* Camera Preview Area - Always Visible */}
        <div className="space-y-2">
          <p className="text-xs font-medium text-primary">
            {scanning ? "Live Camera" : "Scanner Preview"}
          </p>
          <div className="relative overflow-hidden rounded-xl border-2 border-primary/30 bg-card aspect-video flex items-center justify-center">
            {scanning ? (
              <video
                ref={videoRef}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="flex flex-col items-center justify-center gap-3 h-full w-full bg-muted/30">
                <div className="rounded-lg bg-primary/10 p-4">
                  <HugeiconsIcon icon={QrCodeIcon} className="h-8 w-8 text-primary" />
                </div>
                <div className="text-center">
                  <p className="text-sm font-semibold text-foreground">Ready to Scan</p>
                  <p className="text-xs text-muted-foreground">Click "Start Scanning" to begin</p>
                </div>
              </div>
            )}
          </div>
          <p className="text-xs text-muted-foreground text-center">
            {scanning ? "Point camera at QR code" : "Position your device"}
          </p>
        </div>

        {/* Scan Control Buttons */}
        <div className="flex gap-2">
          {!scanning ? (
            <Button
              onClick={startScan}
              disabled={!currentUser || !cameraSupported}
              className="flex-1 h-11 gap-2"
              size="sm"
            >
              <HugeiconsIcon icon={QrCodeIcon} className="h-4 w-4" />
              Start Scanning
            </Button>
          ) : (
            <Button
              onClick={stopScan}
              variant="destructive"
              className="flex-1 h-11 gap-2"
              size="sm"
            >
              <HugeiconsIcon icon={StopIcon} className="h-4 w-4" />
              Stop
            </Button>
          )}
        </div>

        {scanError && (
          <Card className="border-destructive/30 bg-destructive/5 p-3">
            <p className="text-xs text-foreground">{scanError}</p>
          </Card>
        )}

        {/* Success Status Card */}
        {lastScan && (
          <Card className="border-primary/20 bg-primary/5 p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/20">
                <HugeiconsIcon icon={CheckmarkCircle01Icon} className="h-4 w-4 text-primary" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-semibold text-primary">Last Scan Recorded</p>
                <p className="text-xs text-muted-foreground">{lastScan}</p>
              </div>
            </div>
          </Card>
        )}
      </div>
    </WorkerDashboardShell>
  )
}
