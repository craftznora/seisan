"use client"

import * as React from "react"
import { useRouter } from "next/navigation"

type AppRole = "admin" | "manager" | "staff"

type Props = {
  allowedRoles: AppRole[]
  fallbackPath: string
  children: React.ReactNode
}

export function RoleGuardClient({ allowedRoles, fallbackPath, children }: Props) {
  const router = useRouter()
  const [allowed, setAllowed] = React.useState<boolean | null>(null)

  React.useEffect(() => {
    let active = true

    void (async () => {
      const response = await fetch("/api/auth/session", { cache: "no-store" })
      if (!response.ok) {
        if (!active) return
        router.replace("/login")
        return
      }

      const body = (await response.json().catch(() => null)) as
        | { user?: { role?: AppRole } }
        | null

      const role = body?.user?.role
      const isAllowed = Boolean(role && allowedRoles.includes(role))

      if (!active) return

      if (!isAllowed) {
        router.replace(fallbackPath)
        return
      }

      setAllowed(true)
    })()

    return () => {
      active = false
    }
  }, [allowedRoles, fallbackPath, router])

  if (!allowed) {
    return null
  }

  return <>{children}</>
}
