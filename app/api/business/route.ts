import { NextRequest, NextResponse } from "next/server"

import { getUserFromRequest, initializeAuth } from "@/lib/auth"
import { readBusinessState, writeBusinessState } from "@/lib/business-store"

export async function GET(request: NextRequest) {
  const user = await getUserFromRequest(request)
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  await initializeAuth()
  const state = await readBusinessState()
  return NextResponse.json({ state })
}

export async function PUT(request: NextRequest) {
  const user = await getUserFromRequest(request)
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  if (user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden: admin only" }, { status: 403 })
  }

  const body = (await request.json().catch(() => null)) as { state?: unknown } | null
  if (!body || typeof body.state === "undefined") {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 })
  }

  await initializeAuth()

  await writeBusinessState(body.state as never)

  return NextResponse.json({ ok: true })
}
