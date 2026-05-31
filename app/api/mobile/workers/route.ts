import { NextRequest, NextResponse } from "next/server"

import { initializeAuth } from "@/lib/auth"
import { pool } from "@/lib/db"
import { getUserFromBearer } from "@/lib/mobile-auth"

export async function GET(request: NextRequest) {
  const user = await getUserFromBearer(request)
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  if (user.role !== "staff") {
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
