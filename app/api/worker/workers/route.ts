import { NextRequest, NextResponse } from "next/server"

import { getUserFromRequest, initializeAuth } from "@/lib/auth"
import { pool } from "@/lib/db"

export async function GET(request: NextRequest) {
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

  const workers = await pool.query<{
    id: string
    name: string
    role: string
    active: boolean
  }>("SELECT id, name, role, active FROM business_workers WHERE active = true ORDER BY name ASC")

  return NextResponse.json({ workers: workers.rows })
}
