import { NextResponse } from "next/server"

import { SESSION_COOKIE, createSession, verifyCredentials } from "@/lib/auth"

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as
    | { username?: string; password?: string }
    | null

  const username = body?.username?.trim()
  const password = body?.password
  const userAgent = request.headers.get("user-agent") ?? ""
  const isMobileAppRequest = userAgent.includes("SeisanMobileApp/")

  if (!username || !password) {
    return NextResponse.json({ error: "Username and password are required" }, { status: 400 })
  }

  const user = await verifyCredentials(username, password)
  if (!user) {
    return NextResponse.json({ error: "Invalid credentials" }, { status: 401 })
  }

  if (user.role === "staff" && !isMobileAppRequest) {
    return NextResponse.json(
      { error: "Worker accounts must use the mobile app" },
      { status: 403 }
    )
  }

  const { token, expiresAt } = await createSession(user.id)

  const response = NextResponse.json({ ok: true, user })
  response.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  })

  return response
}
