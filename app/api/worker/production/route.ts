import { NextRequest, NextResponse } from "next/server"

import { getUserFromRequest, initializeAuth } from "@/lib/auth"
import { pool } from "@/lib/db"

export async function POST(request: NextRequest) {
  const user = await getUserFromRequest(request)
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const userAgent = request.headers.get("user-agent") ?? ""
  const isMobileAppRequest = userAgent.includes("SeisanMobileApp/")

  if (user.role !== "staff" || !isMobileAppRequest) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  await initializeAuth()

  const body = (await request.json().catch(() => null)) as
    | { workerId?: string; units?: number; date?: string }
    | null

  const workerId = body?.workerId?.trim()
  const units = Number(body?.units ?? 0)
  const date = body?.date?.trim() || new Date().toISOString().slice(0, 10)

  if (!workerId || !Number.isFinite(units) || units < 0) {
    return NextResponse.json({ error: "Invalid production payload" }, { status: 400 })
  }

  await pool.query(
    `
      INSERT INTO business_production (worker_id, date, units)
      VALUES ($1, $2, $3)
      ON CONFLICT (worker_id, date)
      DO UPDATE SET units = EXCLUDED.units
    `,
    [workerId, date, units]
  )

  return NextResponse.json({ ok: true })
}
