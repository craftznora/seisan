import { NextRequest, NextResponse } from "next/server"

import { clearSession } from "@/lib/auth"

export async function POST(request: NextRequest) {
  const auth = request.headers.get("authorization") ?? ""
  const [scheme, token] = auth.split(" ")

  if (scheme?.toLowerCase() === "bearer" && token) {
    await clearSession(token)
  }

  return NextResponse.json({ ok: true })
}
