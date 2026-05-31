"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import * as React from "react"

import { cn } from "@/lib/utils"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { HugeiconsIcon } from "@hugeicons/react"
import { Logout01Icon, Clock01Icon, UserGroupIcon, CheckmarkCircle01Icon } from "@hugeicons/core-free-icons"

type MetricCard = {
  label: string
  value: string
  hint?: string
}

type WorkerDashboardShellProps = {
  title: string
  description: string
  activeTab: "attendance" | "production"
  metrics: MetricCard[]
  children: React.ReactNode
}

export function WorkerDashboardShell({
  title,
  description,
  activeTab,
  metrics,
  children,
}: WorkerDashboardShellProps) {
  const router = useRouter()
  const [isLoggingOut, setIsLoggingOut] = React.useState(false)

  const handleLogout = React.useCallback(async () => {
    setIsLoggingOut(true)
    try {
      await fetch("/api/auth/logout", { method: "POST" })
      router.push("/login?loggedOut=1")
    } catch {
      setIsLoggingOut(false)
    }
  }, [router])

  const getMetricIcon = (index: number) => {
    const icons = [UserGroupIcon, CheckmarkCircle01Icon, UserGroupIcon, Clock01Icon]
    return icons[index] || UserGroupIcon
  }

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-3 p-3 pb-8 md:gap-4 md:p-4">
      {/* Header with gradient background using primary color */}
      <section className="relative overflow-hidden rounded-xl border border-primary/20 bg-gradient-to-br from-primary/5 via-primary/10 to-primary/5 p-4 md:p-5">
        <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-primary/5 blur-2xl"></div>
        <div className="relative flex items-start justify-between gap-4">
          <div className="flex-1 space-y-1">
            <h1 className="text-xl font-bold text-foreground md:text-2xl">{title}</h1>
            <p className="text-sm text-muted-foreground">{description}</p>
          </div>
          <Button
            onClick={handleLogout}
            disabled={isLoggingOut}
            size="icon"
            variant="outline"
            className="h-9 w-9 border-primary/30 hover:bg-destructive/10 hover:border-destructive/50"
            title="Logout"
          >
            <HugeiconsIcon icon={Logout01Icon} className="h-4 w-4" />
          </Button>
        </div>
      </section>

      {/* Stats Grid with better visual hierarchy */}
      <div className="grid grid-cols-2 gap-2.5 md:grid-cols-4">
        {metrics.map((metric, index) => {
          const IconComponent = getMetricIcon(index)
          return (
            <Card key={metric.label} className="border-primary/10 hover:border-primary/30 transition-all hover:shadow-md">
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between">
                  <CardDescription className="text-xs font-medium uppercase">{metric.label}</CardDescription>
                  <div className="rounded-lg bg-primary/10 p-1.5">
                    <HugeiconsIcon icon={IconComponent} className="h-3 w-3 text-primary" />
                  </div>
                </div>
                <CardTitle className="text-2xl font-bold text-foreground">{metric.value}</CardTitle>
              </CardHeader>
              {metric.hint ? (
                <CardContent className="pt-0">
                  <p className="text-xs text-muted-foreground">{metric.hint}</p>
                </CardContent>
              ) : null}
            </Card>
          )
        })}
      </div>

      {/* Navigation tabs */}
      <Card className="overflow-hidden border-primary/10">
        <CardHeader className="bg-accent/30 px-4 py-3 md:px-5 md:py-4">
          <div className="flex items-center gap-2">
            <Button
              asChild
              variant={activeTab === "attendance" ? "default" : "ghost"}
              size="sm"
              className="h-8"
            >
              <Link href="/worker-mobile/attendance" prefetch={false}>
                Attendance
              </Link>
            </Button>
            <Separator orientation="vertical" className="h-4" />
            <Button
              asChild
              variant={activeTab === "production" ? "default" : "ghost"}
              size="sm"
              className="h-8"
            >
              <Link href="/worker-mobile/production" prefetch={false}>
                Daily Products
              </Link>
            </Button>
          </div>
        </CardHeader>
        <CardContent className={cn("p-4 md:p-5")}>{children}</CardContent>
      </Card>
    </main>
  )
}