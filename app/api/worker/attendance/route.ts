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
    | { workerId?: string; token?: string; date?: string }
    | null

  const workerId = body?.workerId?.trim()
  const token = body?.token?.trim() ?? "MOBILE-TOKEN"
  const date = body?.date?.trim() || new Date().toISOString().slice(0, 10)

  if (!workerId) {
    return NextResponse.json({ error: "Worker id is required" }, { status: 400 })
  }

  await pool.query(
    `
      INSERT INTO business_attendance (worker_id, date, scanned_at, token, status)
      VALUES ($1, $2, NOW(), $3, 'present')
      ON CONFLICT (worker_id, date)
      DO UPDATE SET scanned_at = NOW(), token = EXCLUDED.token, status = 'present'
    `,
    [workerId, date, token]
  )

  return NextResponse.json({ ok: true })
}
