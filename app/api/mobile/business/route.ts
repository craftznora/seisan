import { NextRequest, NextResponse } from "next/server"

import { initializeAuth } from "@/lib/auth"
import { readBusinessState, writeBusinessState } from "@/lib/business-store"
import { getUserFromBearer } from "@/lib/mobile-auth"

export async function GET(request: NextRequest) {
  const user = await getUserFromBearer(request)
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  await initializeAuth()
  const state = await readBusinessState()

  if (!state) {
    return NextResponse.json({ error: "No business state found" }, { status: 404 })
  }

  return NextResponse.json({ state })
}

export async function PUT(request: NextRequest) {
  const user = await getUserFromBearer(request)
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  if (user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden: admin only" }, { status: 403 })
  }

  const body = (await request.json().catch(() => null)) as { state?: unknown } | null
  if (!body?.state) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 })
  }

  await initializeAuth()
  await writeBusinessState(body.state as never)

  return NextResponse.json({ ok: true })
}
